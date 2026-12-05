import { SiteFooter } from '@/components/site-footer';

export function LandingFooter() {
  return (
    <SiteFooter>
      <p className="copyright-statement">
        <span className="copyright-marker" data-copyright-anchor>
          ©
        </span>{' '}
        2026, GreyBody Games / Sayak Mukhopadhyay
      </p>
    </SiteFooter>
  );
}
