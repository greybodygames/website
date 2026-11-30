import { createGetUrl } from 'fumadocs-core/source';

export const blogRoute = process.env.SITE_BASE_PATH === '/blog' ? '/' : '/blog';
export const docsBasePath = process.env.SITE_BASE_PATH === '/docs' ? '/docs' : '';
export const docsRoute = docsBasePath ? '/' : '/docs';
export const docsTitle = 'Andromeda Docs';

// fill this with your actual GitHub info, for example:
export const gitConfig = {
  user: 'fuma-nama',
  repo: 'fumadocs',
  branch: 'main',
};

const getContentUrl = createGetUrl('/llms.mdx/docs');

export function getPageMarkdownUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'content.md'];

  return { segments, url: getContentUrl(segments, page.locale) };
}

const getImageUrl = createGetUrl(`${docsBasePath}/og/docs`);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.png'];

  return { segments, url: getImageUrl(segments, page.locale) };
}
