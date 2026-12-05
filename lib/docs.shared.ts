import { getSiteProfile } from '@/lib/profiles';
import { createPageAssetUrl } from '@/lib/shared';

const { basePath: docsBasePath, name: docsTitle, url } = getSiteProfile('andromeda-docs');
export { docsBasePath, docsTitle };

export const docsUrl = new URL(docsBasePath, url).href;
export const docsEntryPoints = [
  { index: '01', label: 'Design overview', href: '/project/design-overview' },
  { index: '02', label: 'Vertical slice', href: '/project/vertical-slice' },
  { index: '03', label: 'Engineering overview', href: '/project/engineering-overview' },
];

export const getPageMarkdownUrl = createPageAssetUrl('/llms.mdx/docs', 'content.md');
export const getPageImageUrl = createPageAssetUrl(`${docsBasePath}/og/docs`, 'image.png');
