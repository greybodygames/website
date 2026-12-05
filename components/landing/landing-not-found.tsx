import Image from 'next/image';
import Link from 'next/link';
import type { ComponentProps } from 'react';
import { LandingFooter } from '@/components/landing/landing-footer';
import { NotFoundPage } from '@/components/not-found-page';
import { getSiteProfile, type SiteId } from '@/lib/profiles';
import '@/styles/landing.css';

export function LandingNotFound({
  site,
  links,
}: {
  site: SiteId;
  links: ComponentProps<typeof NotFoundPage>['links'];
}) {
  const { name: siteName } = getSiteProfile(site);

  return (
    <div className="landing-not-found landing-poster">
      <header className="landing-not-found-header">
        <nav aria-label="Main navigation">
          <Link href="/">
            <Image src="/greybody_games_logo.svg" width={32} height={32} alt="" />
            {siteName}
          </Link>
        </nav>
      </header>
      <main className="flex flex-1 flex-col">
        <NotFoundPage site={site} siteName={siteName} links={links} />
      </main>
      <div className="landing-not-found-footer">
        <LandingFooter />
      </div>
    </div>
  );
}
