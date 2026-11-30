import { createMDX } from 'fumadocs-mdx/next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

const targets = {
  greybodygames: '',
  'greybodygames-blog': '/blog',
  andromeda: '',
  'andromeda-docs': '/docs',
};

const withMDX = createMDX();
const common = {
  agentRules: false,
  images: { unoptimized: true },
  // Next imports only the active route types through next-env.d.ts.
  experimental: { strictRouteTypes: true },
};

export default function config(phase) {
  if (phase === PHASE_DEVELOPMENT_SERVER || process.env.npm_lifecycle_event === 'types:check') {
    return withMDX(common);
  }

  const target = process.env.SITE_TARGET ?? 'greybodygames';
  if (!Object.hasOwn(targets, target)) {
    throw new Error(`Unknown SITE_TARGET ${target}. Choose ${Object.keys(targets).join(', ')}.`);
  }
  const basePath = targets[target];

  return withMDX({
    ...common,
    output: 'export',
    // Keep the mount in the export's filesystem so plain serve can host it.
    distDir: `out/${target}${basePath}`,
    basePath,
    env: { SITE_BASE_PATH: basePath },
    pageExtensions: ['export.tsx', `${target}.tsx`],
    experimental: { ...common.experimental, turbopackFileSystemCacheForBuild: false },
  });
}
