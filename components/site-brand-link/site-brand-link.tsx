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
      className={['gap-6 uppercase', styles.link, className].filter(Boolean).join(' ')}
      href={href}
      aria-label={isGreyBodyGames ? 'GreyBody Games website' : 'Andromeda website'}
    >
      <span>
        {isGreyBodyGames ? (
          <span className={styles.greybodygamesWordmark + ' grid min-w-0 leading-none'} aria-hidden="true">
            <span className={styles.wordmarkLine + ' grid items-center'}>
              <span>GREYB</span>
              <span className="grid aspect-square place-items-center">
                <Image
                  className={styles.logoLetter + ' h-auto rounded-full'}
                  src={basePath + '/greybody_games_logo.svg'}
                  width={64}
                  height={64}
                  alt=""
                  loading="eager"
                />
              </span>
              <span>DY</span>
            </span>
            <span className={styles.gamesLabel + ' text-center font-bold'}>Games</span>
          </span>
        ) : (
          <span className={styles.andromedaWordmark + ' leading-none font-bold whitespace-nowrap'} aria-hidden="true">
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
    <nav
      className={['grid w-fit max-w-full', styles.links, className].filter(Boolean).join(' ')}
      aria-label="Project websites"
    >
      <SiteBrandLink site="greybodygames" href={greyBodyGamesUrl} basePath={basePath} />
      <SiteBrandLink site="andromeda" href={andromedaUrl} />
    </nav>
  );
}
