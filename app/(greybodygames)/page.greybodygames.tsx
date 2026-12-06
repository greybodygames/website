import type { Viewport } from 'next';
import Image from 'next/image';
import { LandingIdentity } from '@/components/landing/landing-identity/landing-identity';
import { LandingPosterContent } from '@/components/landing/landing-poster-content/landing-poster-content';
import { LandingShell } from '@/components/landing/landing-shell/landing-shell';
import { RecordWorkingPage } from '@/components/record-working-page';
import { getSiteProfile } from '@/lib/profiles';
import styles from './page.greybodygames.module.css';

export const viewport: Viewport = { themeColor: '#050505' };

export default function GreyBodyGamesPage() {
  const andromedaUrl = new URL('/', getSiteProfile('andromeda').url).href;

  return (
    <LandingShell variant="greybodygames">
      <RecordWorkingPage site="greybodygames" pathname="/" />
      <LandingIdentity
        className={styles.identity}
        title="GreyBody Games"
        orbit={
          <div
            className={`${styles.logo} absolute grid aspect-square place-items-center`}
            data-logo-anchor
            aria-hidden="true"
          >
            <Image
              className="h-auto w-full rounded-full"
              src="/greybody_games_logo.svg"
              width={512}
              height={512}
              alt=""
              loading="eager"
            />
          </div>
        }
      >
        <span className="sr-only">GreyBody Games</span>
        <span className={`${styles.plane} relative grid place-items-center`} data-wordmark-plane aria-hidden="true">
          <span className={`${styles.orbit} pointer-events-none absolute aspect-square`} aria-hidden="true">
            <canvas className="pointer-events-none absolute inset-0 block size-full text-white" data-orbit-canvas />
          </span>
          <span className={`${styles.line} relative grid items-center whitespace-nowrap uppercase`}>
            <span>GREYB</span>
            <span className="block text-center opacity-0" data-wordmark-o>
              O
            </span>
            <span>DY</span>
          </span>
          <span className={`${styles.games} relative block text-center leading-none font-bold uppercase`}>GAMES</span>
        </span>
      </LandingIdentity>
      <LandingPosterContent
        work={{
          heading: 'Current work',
          href: andromedaUrl,
          title: 'Andromeda',
          description: 'Space Salvage Management Sim',
        }}
        about={{
          heading: 'About',
          description:
            'I’m Sayak, a solo game developer working under the name GreyBody Games, currently focused on Andromeda (Working Title), a single-player game in early development.',
        }}
      />
    </LandingShell>
  );
}
