import { docs } from '@/lib/docs';
import { AndromedaDocsLayout } from '@/components/andromeda-docs/access-aware-layout';
import { baseOptions } from '@/lib/layout.shared';
import { docsUrl } from '@/lib/docs.shared';
import type { ReactNode } from 'react';
import 'katex/dist/katex.css';
import '@sayakm/fumadocs-shared/styles.css';
import '@/styles/fumadocs-overrides.css';
import styles from './layout.andromeda-docs.module.css';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <AndromedaDocsLayout
      tree={docs.getPageTree()}
      options={{ ...baseOptions(), containerProps: { className: styles.layout } }}
      docsUrl={docsUrl}
    >
      {children}
    </AndromedaDocsLayout>
  );
}
