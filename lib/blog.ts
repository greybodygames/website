import { llms, loader } from 'fumadocs-core/source';
import { pageSchema } from 'fumadocs-core/source/schema';
import { defineCollections } from 'fumadocs-mdx/macro';
import { appName, blogBasePath, blogRoute, getPageMarkdownUrl } from '@/lib/shared';

const posts = defineCollections({
  type: 'doc',
  dir: 'content/blog',
  files: ['*.mdx'],
  schema: pageSchema,
  postprocess: { includeProcessedMarkdown: true },
});

export const blog = loader({
  baseUrl: blogRoute,
  source: posts.toFumadocsSource(),
});

export const blogLlms = llms(blog, {
  renderName: (node) => {
    return node.type === 'page' ? String(node.name) : appName;
  },
  renderUrl: (node) => {
    const post = blog.getNodePage(node);
    return `${blogBasePath}${post ? getPageMarkdownUrl(post, 'blog').url : node.url}`;
  },
  renderPage: async (post) => {
    return `# ${post.data.title} (${blogBasePath}${post.url})

${await post.data.getText('processed')}`;
  },
});
