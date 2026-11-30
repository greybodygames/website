import { loader } from 'fumadocs-core/source';
import { pageSchema } from 'fumadocs-core/source/schema';
import { defineCollections } from 'fumadocs-mdx/macro';
import { blogRoute } from './shared';

const posts = defineCollections({
  type: 'doc',
  dir: 'content/blog',
  files: ['*.mdx'],
  schema: pageSchema,
});

export const blog = loader({
  baseUrl: blogRoute,
  source: posts.toFumadocsSource(),
});
