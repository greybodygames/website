import { llms, loader } from 'fumadocs-core/source';
import { docsBasePath, docsRoute } from '@/lib/shared';
import { defineDocs } from 'fumadocs-mdx/macro';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: pageSchema,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader({
  baseUrl: docsRoute,
  source: docs.toFumadocsSource(),
  plugins: [],
});

export const docsLlms = llms(source, {
  renderUrl: (node) => `${docsBasePath}${node.url}`,
  renderPage: async (page) => `# ${page.data.title} (${docsBasePath}${page.url})

${await page.data.getText('processed')}`,
});
