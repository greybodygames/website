import type { ReactNode } from 'react';
import { AndromedaDocsHomeLayout } from '@/components/andromeda-docs/access-aware-layout';
import { baseOptions } from '@/lib/layout.shared';
import { docsUrl } from '@/lib/docs.shared';
import '@/styles/andromeda-docs/layout.css';
import '@/styles/andromeda-docs/home.css';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <AndromedaDocsHomeLayout options={baseOptions()} docsUrl={docsUrl}>
      {children}
    </AndromedaDocsHomeLayout>
  );
}
