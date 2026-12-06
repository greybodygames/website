'use client';

import { ArrowLeft, ArrowRight, House } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';
import { forgetWorkingPage, previousWorkingPageKey, subscribeToPageHistory } from '@/lib/page-history';
import type { SiteId } from '@/lib/profiles';
import motion from '@/styles/link-motion.module.css';
import typography from '@/styles/typography.module.css';
import styles from './not-found-page.module.css';

type NotFoundPageProps = {
  site: SiteId;
  siteName: string;
  links: { href: string; label: string }[];
};

export function NotFoundPage({ site, siteName, links }: NotFoundPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const backKey = useSyncExternalStore(
    subscribeToPageHistory,
    () => {
      return previousWorkingPageKey(site);
    },
    () => {
      return null;
    },
  );

  useEffect(() => {
    forgetWorkingPage();
  }, [pathname]);

  async function goBack() {
    const navigation = window.navigation;
    const currentKey = navigation?.currentEntry?.key;
    const previousKey = previousWorkingPageKey(site);
    if (previousKey && previousKey === backKey) {
      try {
        const { committed, finished } = navigation.traverseTo(previousKey);
        await Promise.all([committed, finished]);
        return;
      } catch {
        if (navigation.currentEntry?.key !== currentKey) {
          return;
        }
      }
    }
    router.replace('/');
  }

  const exploreLinks = backKey ? [{ href: '/', label: 'Home' }, ...links] : links;
  const actionClassName =
    'mt-4 inline-flex min-h-(--site-control-min-height) cursor-pointer items-center gap-2.5 bg-fd-primary px-4 py-2.5 font-bold text-fd-primary-foreground md:mt-5';

  return (
    <section
      className={
        styles.page +
        ' mx-auto flex flex-1 flex-col items-stretch gap-5 py-3.5 max-md:justify-center md:flex-row md:items-center'
      }
      aria-labelledby="not-found-title"
      data-not-found
    >
      <div className="min-w-0 flex-none md:flex-1">
        <p className={typography.eyebrow + ' text-fd-muted-foreground'}>404</p>
        <h1 id="not-found-title" className={styles.title + ' mt-2 mb-3 font-bold'}>
          Page not found
        </h1>
        <p className="text-fd-muted-foreground">The page may have moved, or the link is out of date.</p>
        {backKey ? (
          <button type="button" className={actionClassName} onClick={goBack}>
            <ArrowLeft className={motion.arrow} aria-hidden="true" />
            Go back
          </button>
        ) : (
          <Link href="/" className={actionClassName}>
            <House className="size-4 flex-none" aria-hidden="true" />
            Go to {siteName} home
          </Link>
        )}
      </div>
      {exploreLinks.length > 0 && (
        <section className={styles.recovery + ' min-w-0 flex-none'} aria-labelledby="not-found-recovery-title">
          <h2 id="not-found-recovery-title" className="mb-2 text-lg/normal font-bold">
            Explore
          </h2>
          <ul className="border-t border-fd-border">
            {exploreLinks.map(({ href, label }) => {
              return (
                <li key={href}>
                  <Link
                    href={href}
                    className="flex min-h-(--site-control-min-height) items-center justify-between gap-4 border-b border-fd-border py-2 wrap-anywhere"
                  >
                    {label}
                    <ArrowRight className={motion.arrow} aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </section>
  );
}
