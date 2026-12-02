import { getSiteProfile } from '@/lib/profiles';
import { createPageAssetUrl } from '@/lib/shared';

const { basePath: blogBasePath, name: blogTitle, url } = getSiteProfile('greybodygames-blog');
export { blogBasePath, blogTitle };

export const getPageMarkdownUrl = createPageAssetUrl('/llms.mdx/blog', 'content.md');
export const getPageImageUrl = createPageAssetUrl(`${blogBasePath}/og/blog`, 'image.png');

const publishedDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatBlogDate(date: string) {
  return publishedDate.format(new Date(date));
}

export function formatBlogTag(tag: string) {
  return tag
    .split('-')
    .map((word) => {
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

export function blogTagHref(tag: string) {
  return `/tags/${tag}` as const;
}

export function blogAssetUrl(src: string) {
  return src.startsWith('/') && !src.startsWith(`${blogBasePath}/`) ? `${blogBasePath}${src}` : src;
}

export function canonicalBlogUrl(path = '/') {
  return new URL(path === '/' ? blogBasePath : `${blogBasePath}${path}`, url).href;
}
