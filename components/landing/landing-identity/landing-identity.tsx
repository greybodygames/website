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
    <section
      className={`${styles.stage} ${className} relative lg:absolute lg:top-1/2 lg:left-1/2`}
      data-landing-identity
      aria-labelledby="site-title"
    >
      {orbit}
      <h1 id="site-title" className={`${styles.wordmark} absolute inset-0 grid place-items-center`} aria-label={title}>
        {children}
      </h1>
    </section>
  );
}
