import type { Metadata, Viewport } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { LandingFooter } from '@/components/landing/landing-footer';
import { LandingShell } from '@/components/landing/landing-shell';

export const metadata: Metadata = {
  title: 'GreyBody Games',
  description: "GreyBody Games is Sayak Mukhopadhyay's solo game development imprint, currently building Andromeda.",
  icons: { icon: '/greybody_games_logo.svg' },
};

export const viewport: Viewport = { themeColor: '#050505' };

export default function GreyBodyGamesPage() {
  const andromedaUrl = process.env.NODE_ENV === 'development' ? '/andromeda' : 'https://andromeda.greybodygames.com/';

  return (
    <LandingShell variant="greybodygames">
      <section className="identity-stage" aria-labelledby="site-title">
        <div data-logo-anchor aria-hidden="true">
          <Image src="/greybody_games_logo.svg" width={512} height={512} alt="" loading="eager" />
        </div>

        <h1 id="site-title" className="wordmark" aria-label="GreyBody Games">
          <span className="sr-only">GreyBody Games</span>
          <span className="wordmark-plane" data-wordmark-plane aria-hidden="true">
            <span className="wordmark-orbits" aria-hidden="true">
              <canvas data-orbit-canvas />
            </span>
            <span className="wordmark-line">
              <span>GREYB</span>
              <span data-wordmark-o>O</span>
              <span>DY</span>
            </span>
            <span className="games-word">GAMES</span>
          </span>
        </h1>
      </section>

      <div className="poster-content">
        <aside className="annotation self-end max-[980px]:self-start" aria-labelledby="work-label">
          <span className="annotation-index" data-connector-anchor="work">
            01
          </span>
          <div className="min-w-0">
            <p
              className="annotation-heading after:w-[min(20vw,17rem)] after:bg-[linear-gradient(90deg,rgba(255,255,255,0.48),rgba(255,255,255,0.08))] max-[980px]:after:w-full"
              id="work-label"
            >
              Current work
            </p>
            <Link
              className="group flex flex-col items-start gap-[0.42rem] hover:text-white focus-visible:text-white focus-visible:outline-none"
              href={andromedaUrl}
            >
              <span className="annotation-title interactive-title">Andromeda</span>
              <span className="annotation-copy block text-justify">Space Salvage Management Sim</span>
            </Link>
          </div>
        </aside>

        <aside
          className="annotation mt-auto self-start max-[980px]:mt-0 max-[980px]:ml-auto max-[620px]:ml-0"
          aria-labelledby="about-title"
        >
          <div className="min-w-0">
            <p
              className="annotation-heading text-right after:ml-auto after:w-full after:bg-[linear-gradient(90deg,rgba(255,255,255,0.08),rgba(255,255,255,0.48))]"
              id="about-title"
            >
              About
            </p>
            <div className="flex flex-col items-end gap-[0.42rem]">
              <span className="annotation-copy block text-justify max-[620px]:[text-align-last:right]">
                I’m Sayak, a solo game developer working under the name GreyBody Games, currently focused on Andromeda
                (Working Title), a single-player game in early development.
              </span>
            </div>
          </div>
          <span className="annotation-index" data-connector-anchor="about">
            02
          </span>
        </aside>

        <LandingFooter />
      </div>
    </LandingShell>
  );
}
