import Link from 'next/link';
import { LandingFooter } from '@/components/landing/landing-footer/landing-footer';
import motionStyles from '@/styles/link-motion.module.css';
import styles from './landing-poster-content.module.css';

type Annotation = {
  heading: string;
  title?: string;
  description: string;
};

export function LandingPosterContent({ work, about }: { work: Annotation & { href: string }; about: Annotation }) {
  return (
    <div className={styles.content}>
      <aside className={`${styles.annotation} ${styles.work}`} aria-labelledby="work-label">
        <span className={styles.index} data-connector-anchor="work">
          01
        </span>
        <div className={styles.panel}>
          <p className={styles.heading} id="work-label">
            {work.heading}
          </p>
          <Link className={styles.details} href={work.href}>
            {work.title && <span className={`${styles.title} ${motionStyles.slantedLabel}`}>{work.title}</span>}
            <span className={styles.description}>{work.description}</span>
          </Link>
        </div>
      </aside>

      <aside className={`${styles.annotation} ${styles.about}`} aria-labelledby="about-title">
        <div className={styles.panel}>
          <p className={styles.heading} id="about-title">
            {about.heading}
          </p>
          <div className={styles.details}>
            {about.title && <span className={`${styles.title} ${styles.staticTitle}`}>{about.title}</span>}
            <span className={styles.description}>{about.description}</span>
          </div>
        </div>
        <span className={styles.index} data-connector-anchor="about">
          02
        </span>
      </aside>

      <LandingFooter />
    </div>
  );
}
