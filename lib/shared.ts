import { createGetUrl } from 'fumadocs-core/source';
import { getSiteProfile } from '@/lib/profiles';

export const { name: appName, gitConfig, search } = getSiteProfile();
export const blogRoute = '';
export const docsRoute = '';
export const { basePath: blogBasePath } = getSiteProfile('greybodygames-blog');
const { basePath: docsBasePath, name: docsTitle, url: docsOrigin } = getSiteProfile('andromeda-docs');
export { docsBasePath, docsTitle };
export const docsUrl = new URL(docsBasePath, docsOrigin).href;

const markdownUrls = {
  docs: createGetUrl('/llms.mdx/docs'),
  blog: createGetUrl('/llms.mdx/blog'),
};

export function getPageMarkdownUrl(
  page: { slugs: string[]; locale?: string },
  section: keyof typeof markdownUrls = 'docs',
) {
  const segments = [...page.slugs, 'content.md'];

  return { segments, url: markdownUrls[section](segments, page.locale) };
}

const imageUrls = {
  docs: createGetUrl(`${docsBasePath}/og/docs`),
  blog: createGetUrl(`${blogBasePath}/og/blog`),
};

export function getPageImageUrl(page: { slugs: string[]; locale?: string }, section: keyof typeof imageUrls = 'docs') {
  const segments = [...page.slugs, 'image.png'];

  return { segments, url: imageUrls[section](segments, page.locale) };
}
