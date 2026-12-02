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

export function getBlogPostSlugs() {
  const slugs = blog.getPages().map((post) => {
    return post.slugs;
  });
  // Next's static export requires at least one parameter set per dynamic route.
  return slugs.length ? slugs : [['_no-posts']];
}

export function getBlogPosts() {
  return [...blog.getPages()].sort((first, second) => {
    return (second.data.date ?? '').localeCompare(first.data.date ?? '') || first.url.localeCompare(second.url);
  });
}

export function getBlogTags() {
  const counts = new Map<string, number>();

  for (const { data } of blog.getPages()) {
    for (const tag of data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return [...counts]
    .sort(([first], [second]) => {
      return first.localeCompare(second);
    })
    .map(([slug, count]) => {
      return { slug, count };
    });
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
