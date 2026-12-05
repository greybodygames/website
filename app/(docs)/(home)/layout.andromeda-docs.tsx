import type { ReactNode } from 'react';
import { AndromedaDocsHomeLayout } from '@/components/andromeda-docs/access-aware-layout';
import { Starfield } from '@/components/home-visual';
import { SiteFooter } from '@/components/site-footer';
import { SiteNavigation } from '@/components/site-navigation';
import { docsEntryPoints, docsUrl } from '@/lib/docs.shared';
import { baseOptions } from '@/lib/layout.shared';
import '@/styles/andromeda-docs/layout.css';
import '@/styles/andromeda-docs/home.css';

export default function Layout({ children }: { children: ReactNode }) {
  const options = baseOptions();

  return (
    <div className="andromeda-docs-home-shell home-shell hero-background">
      <div className="andromeda-docs-home__visual" aria-hidden="true">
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
            label="Explore the project"
            links={docsEntryPoints}
            className="andromeda-docs-home__project-links"
            decorativeIndexes
            showHeading
          />
        }
      />
    </div>
  );
}
