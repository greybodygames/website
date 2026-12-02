import { llms, loader } from 'fumadocs-core/source';
import { docsBasePath, docsRoute } from '@/lib/shared';
import { docs as docsCollection } from '@/.source/server';

// See https://fumadocs.dev/docs/headless/source-api for more info
export const docs = loader({
  baseUrl: docsRoute,
  source: docsCollection.toFumadocsSource(),
  plugins: [],
});

export const docsLlms = llms(docs, {
  renderUrl: (node) => {
    return `${docsBasePath}${node.url}`;
  },
  renderPage: async (page) => {
    return `# ${page.data.title} (${docsBasePath}${page.url})

${await page.data.getText('processed')}`;
  },
});
