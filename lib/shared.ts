import { createGetUrl } from 'fumadocs-core/source';

export function createPageAssetUrl(baseUrl: string, filename: string) {
  const getUrl = createGetUrl(baseUrl);

  return (page: { slugs: string[]; locale?: string }) => {
    const segments = [...page.slugs, filename];
    return { segments, url: getUrl(segments, page.locale) };
  };
}
