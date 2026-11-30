import { createMDX } from 'fumadocs-mdx/next';

const profile = process.env.SITE_PROFILE;
if (profile !== 'greybodygames' && profile !== 'andromeda') {
  throw new Error('Use the npm site scripts to stage the greybodygames or andromeda profile.');
}

const withMDX = createMDX();

export default function config() {
  const exporting = process.env.SITE_EXPORT === '1';

  return withMDX({
    output: exporting ? 'export' : undefined,
    distDir: exporting ? `out/${profile}` : '.next',
    experimental: {
      turbopackFileSystemCacheForBuild: false,
      turbopackFileSystemCacheForDev: false,
    },
    pageExtensions: [`${profile}.tsx`, `${profile}.ts`, 'tsx', 'ts'],
    trailingSlash: true,
    images: { unoptimized: true },
    reactStrictMode: true,
  });
}
