import Image from 'next/image';
import Link from 'next/link';
import type { ComponentProps } from 'react';
import { LandingFooter } from '@/components/landing/landing-footer/landing-footer';
import { NotFoundPage } from '@/components/not-found-page/not-found-page';
import { getSiteProfile, type SiteId } from '@/lib/profiles';
import styles from './landing-not-found.module.css';

export function LandingNotFound({
  site,
  links,
}: {
  site: SiteId;
  links: ComponentProps<typeof NotFoundPage>['links'];
}) {
  const { name: siteName } = getSiteProfile(site);

  return (
    <div className={`${styles.page} relative flex flex-1 flex-col`} data-landing-poster>
      <header className={`${styles.header} mx-auto`}>
        <nav aria-label="Main navigation">
          <Link className="inline-flex min-h-14 items-center gap-2.5 py-2 font-bold" href="/">
            <Image src="/greybody_games_logo.svg" width={32} height={32} alt="" />
            {siteName}
          </Link>
        </nav>
      </header>
      <main className="flex flex-1 flex-col lg:px-(--landing-gutter)">
        <NotFoundPage site={site} siteName={siteName} links={links} />
      </main>
      <div className="px-(--landing-gutter) max-lg:pb-4">
        <LandingFooter />
      </div>
    </div>
  );
}
