import { llms, loader } from 'fumadocs-core/source';
import { pageSchema } from 'fumadocs-core/source/schema';
import { defineCollections } from 'fumadocs-mdx/macro';
import { z } from 'zod';
import { blogBasePath, blogTitle, getPageMarkdownUrl } from '@/lib/blog.shared';

const postSchema = pageSchema.extend({
  date: z.iso.date().optional(),
  featured: z.boolean().optional(),
  tags: z
    .array(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/))
    .default([])
    .transform((tags) => {
      return [...new Set(tags)];
    }),
  author: z.string().trim().min(1).optional(),
  cover: z
    .object({
      src: z.string(),
      alt: z.string(),
    })
    .optional(),
});

const posts = defineCollections({
  type: 'doc',
  dir: 'content/blog',
  files: ['*.md', '*.mdx'],
  schema: postSchema,
  postprocess: { includeProcessedMarkdown: true },
});

export const blog = loader({
  baseUrl: '',
  source: posts.toFumadocsSource(),
});

export type BlogPost = ReturnType<typeof blog.getPages>[number];

function createPostCatalog(sourcePosts: BlogPost[]) {
  const sortedPosts = [...sourcePosts].sort((first, second) => {
    return (second.data.date ?? '').localeCompare(first.data.date ?? '') || first.url.localeCompare(second.url);
  });
  const positions = new Map<string, number>();
  const postsByTag = new Map<string, BlogPost[]>();

  for (const [position, post] of sortedPosts.entries()) {
    positions.set(post.url, position);
    for (const tag of post.data.tags) {
      const taggedPosts = postsByTag.get(tag);
      if (taggedPosts) {
        taggedPosts.push(post);
      } else {
        postsByTag.set(tag, [post]);
      }
    }
  }

  const tags = [...postsByTag]
    .sort(([first], [second]) => {
      return first.localeCompare(second);
    })
    .map(([slug, taggedPosts]) => {
      return { slug, count: taggedPosts.length };
    });

  return {
    slugs: sourcePosts.map((post) => {
      return post.slugs;
    }),
    sortedPosts,
    positions,
    postsByTag,
    tags,
  };
}

// The catalog belongs to this MDX loader instance and is rebuilt when its module reloads.
const catalog = createPostCatalog(blog.getPages());

export function getBlogPostSlugs(): readonly string[][] {
  // Next's static export requires at least one parameter set per dynamic route.
  return catalog.slugs.length ? catalog.slugs : [['_no-posts']];
}

export function getBlogPosts(): readonly BlogPost[] {
  return catalog.sortedPosts;
}

export function getBlogTags(): readonly Readonly<{ slug: string; count: number }>[] {
  return catalog.tags;
}

export function getBlogPostsForTag(slug: string): readonly BlogPost[] {
  return catalog.postsByTag.get(slug) ?? [];
}

export function getBlogPostNeighbors(url: string) {
  const position = catalog.positions.get(url);
  return {
    earlier: position === undefined ? undefined : catalog.sortedPosts[position + 1],
    later: position === undefined ? undefined : catalog.sortedPosts[position - 1],
  };
}

export const blogLlms = llms(blog, {
  renderName: (node) => {
    return node.type === 'page' ? String(node.name) : blogTitle;
  },
  renderUrl: (node) => {
    const post = blog.getNodePage(node);
    return `${blogBasePath}${post ? getPageMarkdownUrl(post).url : node.url}`;
  },
  renderPage: async (post) => {
    return `# ${post.data.title} (${blogBasePath}${post.url})

${await post.data.getText('processed')}`;
  },
});
