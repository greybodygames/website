import type { ReactNode } from 'react';
import { PlanetarySystem } from '@/components/planetary-system/planetary-system';
import { ProjectSiteLinks } from '@/components/site-brand-link/site-brand-link';
import styles from './home-hero.module.css';

export function HomeHero({
  basePath,
  className,
  children,
}: {
  basePath: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={['relative isolate grid', styles.hero, className].filter(Boolean).join(' ')} data-home-hero>
      <ProjectSiteLinks basePath={basePath} className={styles.links} />
      <div className={styles.copy + ' @container self-start'}>{children}</div>
      <PlanetarySystem basePath={basePath} className={styles.orbit} />
    </div>
  );
}
