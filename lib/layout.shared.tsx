import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { getSiteProfile } from '@/lib/profiles';

export function baseOptions(): BaseLayoutProps {
  const { name, gitConfig, search } = getSiteProfile();
  return {
    nav: {
      // JSX supported
      title: name,
    },
    githubUrl: gitConfig && `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
    searchToggle: { enabled: search },
  };
}
