import { DocsSearchProvider } from '@/components/search';
import { source } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions } from '@/lib/layout.shared';
import { docsRoute, docsTitle, gitConfig } from '@/lib/shared';
import type { ReactNode } from 'react';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsSearchProvider>
      <DocsLayout
        tree={source.getPageTree()}
        {...baseOptions(docsTitle, docsRoute)}
        githubUrl={`https://github.com/${gitConfig.user}/${gitConfig.repo}`}
        searchToggle={{ enabled: true }}
      >
        {children}
      </DocsLayout>
    </DocsSearchProvider>
  );
}
