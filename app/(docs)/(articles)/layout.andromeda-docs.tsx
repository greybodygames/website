import { docs } from '@/lib/docs';
import { AndromedaDocsLayout } from '@/components/andromeda-docs/access-aware-layout';
import { baseOptions } from '@/lib/layout.shared';
import { docsUrl } from '@/lib/docs.shared';
import type { ReactNode } from 'react';
import 'katex/dist/katex.css';
import '@sayakm/fumadocs-shared/styles.css';
import '@/styles/andromeda-docs/layout.css';
import '@/styles/andromeda-docs/api-graph.css';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <AndromedaDocsLayout tree={docs.getPageTree()} options={baseOptions()} docsUrl={docsUrl}>
      {children}
    </AndromedaDocsLayout>
  );
}
