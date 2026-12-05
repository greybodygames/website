import type { Metadata } from 'next';
import { AndromedaDocsHomeLayout } from '@/components/andromeda-docs/access-aware-layout';
import { NotFoundPage } from '@/components/not-found-page/not-found-page';
import { SiteFooter } from '@/components/site-footer/site-footer';
import { docsEntryPoints, docsTitle, docsUrl } from '@/lib/docs.shared';
import { baseOptions } from '@/lib/layout.shared';
import { getSiteProfile } from '@/lib/profiles';
import '@/styles/fumadocs-overrides.css';

export const metadata: Metadata = { title: 'Page not found' };

const andromeda = getSiteProfile('andromeda');
const greyBodyGames = getSiteProfile('greybodygames');

export default function NotFound() {
  return (
    <>
      <AndromedaDocsHomeLayout options={baseOptions()} docsUrl={docsUrl}>
        <NotFoundPage
          site="andromeda-docs"
          siteName={docsTitle}
          links={[
            ...docsEntryPoints,
            { href: andromeda.url, label: andromeda.name },
            { href: greyBodyGames.url, label: greyBodyGames.name },
          ]}
        />
      </AndromedaDocsHomeLayout>
      <SiteFooter />
    </>
  );
}
