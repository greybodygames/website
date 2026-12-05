import { SiteFooter } from '@/components/site-footer/site-footer';
import styles from './landing-footer.module.css';

export function LandingFooter() {
  return (
    <SiteFooter className={styles.footer}>
      <p className={styles.statement}>
        <span className={styles.marker} data-copyright-anchor>
          ©
        </span>{' '}
        2026, GreyBody Games / Sayak Mukhopadhyay
      </p>
    </SiteFooter>
  );
}
