import Image from 'next/image';
import { FramedArrowLink } from '@/components/framed-arrow-link/framed-arrow-link';
import { getSiteProfile } from '@/lib/profiles';
import styles from './site-brand-link.module.css';

type SiteBrandLinkProps = {
  site: 'greybodygames' | 'andromeda';
  href: string;
  basePath?: string;
  className?: string;
};

export function SiteBrandLink({ site, href, basePath = '', className }: SiteBrandLinkProps) {
  const isGreyBodyGames = site === 'greybodygames';

  return (
    <FramedArrowLink
      className={className ? styles.link + ' ' + className : styles.link}
      href={href}
      aria-label={isGreyBodyGames ? 'GreyBody Games website' : 'Andromeda website'}
    >
      <span>
        {isGreyBodyGames ? (
          <span className={styles.greybodygamesWordmark} aria-hidden="true">
            <span className={styles.wordmarkLine}>
              <span>GREYB</span>
              <span className={styles.logoLetter}>
                <Image src={basePath + '/greybody_games_logo.svg'} width={64} height={64} alt="" loading="eager" />
              </span>
              <span>DY</span>
            </span>
            <span className={styles.gamesLabel}>Games</span>
          </span>
        ) : (
          <span className={styles.andromedaWordmark} aria-hidden="true">
            Andromeda
          </span>
        )}
      </span>
    </FramedArrowLink>
  );
}

export function ProjectSiteLinks({ basePath, className }: { basePath: string; className?: string }) {
  const greyBodyGamesUrl = new URL('/', getSiteProfile('greybodygames').url).href;
  const andromedaUrl = new URL('/', getSiteProfile('andromeda').url).href;

  return (
    <nav className={className ? styles.links + ' ' + className : styles.links} aria-label="Project websites">
      <SiteBrandLink site="greybodygames" href={greyBodyGamesUrl} basePath={basePath} />
      <SiteBrandLink site="andromeda" href={andromedaUrl} />
    </nav>
  );
}
