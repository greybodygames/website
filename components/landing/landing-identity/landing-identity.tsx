import type { ReactNode } from 'react';
import styles from './landing-identity.module.css';

export function LandingIdentity({
  title,
  orbit,
  className,
  children,
}: {
  title: string;
  orbit?: ReactNode;
  className: string;
  children: ReactNode;
}) {
  return (
    <section className={`${styles.stage} ${className}`} data-landing-identity aria-labelledby="site-title">
      {orbit}
      <h1 id="site-title" className={styles.wordmark} aria-label={title}>
        {children}
      </h1>
    </section>
  );
}
