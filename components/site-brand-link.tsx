import Image from 'next/image';
import Link from 'next/link';
import { getSiteProfile } from '@/lib/profiles';
import '@/styles/site-brand-link.css';

type SiteBrandLinkProps = {
  site: 'greybodygames' | 'andromeda';
  href: string;
  basePath?: string;
};

export function SiteBrandLink({ site, href, basePath = '' }: SiteBrandLinkProps) {
  const isGreyBodyGames = site === 'greybodygames';

  return (
    <Link
      className={`site-button-frame site-brand-link${isGreyBodyGames ? ' greybodygames-link' : ''}`}
      href={href}
      aria-label={isGreyBodyGames ? 'GreyBody Games website' : 'Andromeda website'}
    >
      {isGreyBodyGames ? (
        <span className="greybodygames-wordmark" aria-hidden="true">
          <span className="greybodygames-wordmark-line">
            <span>GREYB</span>
            <span className="greybodygames-logo-letter">
              <Image src={`${basePath}/greybody_games_logo.svg`} width={64} height={64} alt="" loading="eager" />
            </span>
            <span>DY</span>
          </span>
          <span className="greybodygames-wordmark-games">Games</span>
        </span>
      ) : (
        <span className="site-brand-link__andromeda-wordmark" aria-hidden="true">
          Andromeda
        </span>
      )}
      <span className="site-arrow site-arrow--framed site-brand-link__arrow" aria-hidden="true">
        ↗
      </span>
    </Link>
  );
}

export function ProjectSiteLinks({ basePath, className }: { basePath: string; className?: string }) {
  const greyBodyGamesUrl = new URL('/', getSiteProfile('greybodygames').url).href;
  const andromedaUrl = new URL('/', getSiteProfile('andromeda').url).href;

  return (
    <nav className={className ? `site-brand-links ${className}` : 'site-brand-links'} aria-label="Project websites">
      <SiteBrandLink site="greybodygames" href={greyBodyGamesUrl} basePath={basePath} />
      <SiteBrandLink site="andromeda" href={andromedaUrl} />
    </nav>
  );
}
