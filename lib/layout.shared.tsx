import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';

export function baseOptions(title: string, url: string): BaseLayoutProps {
  return {
    nav: { title, url },
    searchToggle: { enabled: false },
  };
}
