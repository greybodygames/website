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
    <div className={`${styles.content} pointer-events-none relative flex w-full flex-col lg:absolute lg:inset-0`}>
      <aside
        className={`${styles.annotation} ${styles.work} pointer-events-auto flex w-full gap-4 self-start max-lg:border-t lg:self-end`}
        aria-labelledby="work-label"
      >
        <span
          className={`${styles.index} flex items-center justify-center self-start rounded-full border leading-none font-bold`}
          data-connector-anchor="work"
        >
          01
        </span>
        <div className="min-w-0">
          <p className={`${styles.heading} leading-none font-bold uppercase`} id="work-label">
            {work.heading}
          </p>
          <Link className={`${styles.details} flex flex-col items-start`} href={work.href}>
            {work.title && (
              <span className={`${styles.title} ${motionStyles.obliqueLabel} font-bold uppercase`}>{work.title}</span>
            )}
            <span className={`${styles.description} block text-justify wrap-break-word uppercase`}>
              {work.description}
            </span>
          </Link>
        </div>
      </aside>

      <aside
        className={`${styles.annotation} ${styles.about} pointer-events-auto flex w-full gap-4 self-start max-lg:border-t sm:max-lg:ms-auto lg:mt-auto`}
        aria-labelledby="about-title"
      >
        <div className="min-w-0">
          <p className={`${styles.heading} text-right leading-none font-bold uppercase`} id="about-title">
            {about.heading}
          </p>
          <div className={`${styles.details} flex flex-col items-end`}>
            {about.title && (
              <span className={`${styles.title} ${styles.staticTitle} text-right font-bold uppercase`}>
                {about.title}
              </span>
            )}
            <span className={`${styles.description} block text-justify wrap-break-word uppercase`}>
              {about.description}
            </span>
          </div>
        </div>
        <span
          className={`${styles.index} flex items-center justify-center self-start rounded-full border leading-none font-bold`}
          data-connector-anchor="about"
        >
          02
        </span>
      </aside>

      <LandingFooter />
    </div>
  );
}
