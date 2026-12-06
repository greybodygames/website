import type { ReactNode } from 'react';
import { AndromedaDocsHomeLayout } from '@/components/andromeda-docs/access-aware-layout';
import { HomeShell } from '@/components/home-shell/home-shell';
import { SiteFooter } from '@/components/site-footer/site-footer';
import { SiteNavigation } from '@/components/site-navigation/site-navigation';
import { Starfield } from '@/components/starfield/starfield';
import { docsEntryPoints, docsUrl } from '@/lib/docs.shared';
import { baseOptions } from '@/lib/layout.shared';
import '@/styles/fumadocs-overrides.css';
import styles from './layout.andromeda-docs.module.css';

export default function Layout({ children }: { children: ReactNode }) {
  const options = baseOptions();

  return (
    <HomeShell>
      <div className="pointer-events-none absolute inset-0 -z-1" aria-hidden="true">
        <Starfield />
      </div>
      <AndromedaDocsHomeLayout
        options={{ ...options, nav: { ...options.nav, transparentMode: 'top' } }}
        docsUrl={docsUrl}
      >
        {children}
      </AndromedaDocsHomeLayout>
      <SiteFooter
        beforeLinks={
          <SiteNavigation
            appearance="project"
            label="Explore the project"
            links={docsEntryPoints}
            className={styles.projectLinks}
            decorativeIndexes
            showHeading
          />
        }
      />
    </HomeShell>
  );
}
