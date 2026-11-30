import { createMDX } from 'fumadocs-mdx/next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';
import { getSiteProfile, siteId } from './lib/profiles.ts';

/** @param {string} phase */
export default function config(phase) {
  const target = siteId();
  const { basePath } = getSiteProfile();
  const dev = phase === PHASE_DEVELOPMENT_SERVER;
  const withMDX = createMDX(dev ? { outDir: `.source/${target}` } : undefined);
  const common = {
    agentRules: false,
    images: { unoptimized: true },
    basePath,
    pageExtensions: [`${target}.tsx`, `${target}.ts`, 'tsx'],
    experimental: { strictRouteTypes: true },
  };

  if (dev) return withMDX({ ...common, distDir: `.next-local/${target}` });
  if (process.env.npm_lifecycle_event === 'types:check') return withMDX(common);

  return withMDX({
    ...common,
    output: 'export',
    // Keep the mount in the export's filesystem so plain serve can host it.
    distDir: `out/${target}${basePath}`,
    experimental: { ...common.experimental, turbopackFileSystemCacheForBuild: false },
  });
}
