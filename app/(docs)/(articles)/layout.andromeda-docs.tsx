import { source } from '@/lib/source';
import { AndromedaDocsLayout } from '@/components/andromeda-docs/access-aware-layout';
import { baseOptions } from '@/lib/layout.shared';
import { docsUrl } from '@/lib/shared';
import type { ReactNode } from 'react';
import '@/app/andromeda-docs.css';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <AndromedaDocsLayout tree={source.getPageTree()} options={baseOptions()} docsUrl={docsUrl}>
      {children}
    </AndromedaDocsLayout>
  );
}
