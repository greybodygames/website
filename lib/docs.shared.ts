import { getSiteProfile } from '@/lib/profiles';
import { createPageAssetUrl } from '@/lib/shared';

const { basePath: docsBasePath, name: docsTitle, url } = getSiteProfile('andromeda-docs');
export { docsBasePath, docsTitle };

export const docsUrl = new URL(docsBasePath, url).href;
export const getPageMarkdownUrl = createPageAssetUrl('/llms.mdx/docs', 'content.md');
export const getPageImageUrl = createPageAssetUrl(`${docsBasePath}/og/docs`, 'image.png');
