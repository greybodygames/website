import { SiteFooter } from '@/components/site-footer/site-footer';
import styles from './landing-footer.module.css';

export function LandingFooter() {
  return (
    <SiteFooter className={styles.footer}>
      <p
        className={`${styles.statement} pointer-events-auto relative font-bold uppercase lg:absolute lg:whitespace-nowrap`}
      >
        <span
          className={`${styles.marker} inline-flex aspect-square items-center justify-center rounded-full border tracking-normal`}
          data-copyright-anchor
        >
          ©
        </span>{' '}
        2026, GreyBody Games / Sayak Mukhopadhyay
      </p>
    </SiteFooter>
  );
}
