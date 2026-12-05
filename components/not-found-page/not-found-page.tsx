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

  return (
    <section className={styles.page} aria-labelledby="not-found-title" data-not-found>
      <div className={styles.message}>
        <p className={typography.eyebrow}>404</p>
        <h1 id="not-found-title">Page not found</h1>
        <p>The page may have moved, or the link is out of date.</p>
        {backKey ? (
          <button type="button" className={styles.action} onClick={goBack}>
            <ArrowLeft className={motion.arrow} aria-hidden="true" />
            Go back
          </button>
        ) : (
          <Link href="/" className={styles.action}>
            <House className={styles.homeIcon} aria-hidden="true" />
            Go to {siteName} home
          </Link>
        )}
      </div>
      {exploreLinks.length > 0 && (
        <section className={styles.recovery} aria-labelledby="not-found-recovery-title">
          <h2 id="not-found-recovery-title">Explore</h2>
          <ul>
            {exploreLinks.map(({ href, label }) => {
              return (
                <li key={href}>
                  <Link href={href}>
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
