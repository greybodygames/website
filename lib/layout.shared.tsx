import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, gitConfig, search } from '@/lib/shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      // JSX supported
      title: appName,
    },
    githubUrl: gitConfig && `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
    searchToggle: { enabled: search },
  };
}
