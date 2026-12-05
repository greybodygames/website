interface SiteProfile {
  name: string;
  description: string;
  url: string;
  basePath: string;
  search: boolean;
  gitConfig?: { user: string; repo: string; branch: string };
}

const greyBodyGamesUrl = 'https://greybodygames.com';
const andromedaUrl = 'https://andromeda.greybodygames.com';

const profiles = {
  greybodygames: {
    name: 'GreyBody Games',
    description: "GreyBody Games is Sayak Mukhopadhyay's solo game development imprint, currently building Andromeda.",
    url: greyBodyGamesUrl,
    basePath: '',
    search: false,
  },
  'greybodygames-blog': {
    name: 'GreyBody Games Blog',
    description: 'Game development updates from GreyBody Games.',
    url: greyBodyGamesUrl,
    basePath: '/blog',
    search: true,
  },
  andromeda: {
    name: 'Andromeda',
    description:
      'Andromeda is an early work-in-progress, working-title space salvage management sim by GreyBody Games.',
    url: andromedaUrl,
    basePath: '',
    search: false,
  },
  'andromeda-docs': {
    name: 'Andromeda Docs',
    description: 'Documentation for Andromeda, a space salvage management sim by GreyBody Games.',
    url: andromedaUrl,
    basePath: '/docs',
    search: true,
    gitConfig: {
      user: 'greybodygames',
      repo: 'andromeda',
      branch: 'main',
    },
  },
} satisfies Record<string, SiteProfile>;

export type SiteId = keyof typeof profiles;

export function siteId(): SiteId {
  const target = process.env.SITE_TARGET;
  if (target && Object.hasOwn(profiles, target)) {
    return target as SiteId;
  }
  throw new Error('Set SITE_TARGET to one of: ' + Object.keys(profiles).join(', '));
}

export function getSiteProfile(target = siteId()): SiteProfile {
  return profiles[target];
}

export function andromedaDocsDirectory(mode: 'dev' | 'build') {
  return mode === 'dev' ? 'content/andromeda-docs' : '.source/build-andromeda-docs';
}
