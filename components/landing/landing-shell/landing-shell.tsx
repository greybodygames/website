'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import backdropStyles from '@/components/home-shell/home-shell.module.css';
import { mountStarfield } from '@/components/landing/starfield';
import { mountTechnicalConnectors } from '@/components/landing/technical-connectors';
import { mountOrbit } from '@/lib/orbit';
import styles from './landing-shell.module.css';

export function LandingShell({ variant, children }: { variant: 'greybodygames' | 'andromeda'; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const poster = ref.current;
    if (!poster) {
      return;
    }

    const orbit = poster.querySelector<HTMLCanvasElement>('[data-orbit-canvas]');
    const starfield = poster.querySelector<HTMLCanvasElement>('[data-starfield-canvas]');
    const connectors = poster.querySelector<HTMLCanvasElement>('[data-technical-connectors]');
    const wordmark = poster.querySelector('[data-wordmark-o]')?.closest<HTMLElement>('[data-wordmark-plane]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const stopOrbit = orbit && mountOrbit(orbit);
    const stopStarfield = starfield && mountStarfield(starfield, wordmark, reducedMotion);
    const stopConnectors = connectors && mountTechnicalConnectors(poster, connectors, variant, reducedMotion);

    return () => {
      stopOrbit?.();
      stopStarfield?.();
      stopConnectors?.();
    };
  }, [variant]);

  return (
    <main
      className={`${styles.poster} ${styles.shell} ${backdropStyles.backdrop} ${backdropStyles.fixedDark} relative isolate block w-full max-sm:min-h-screen max-lg:pt-8 max-lg:pb-4 lg:min-h-svh lg:overflow-hidden`}
      data-landing-poster
      id="top"
      ref={ref}
    >
      <canvas
        className={`${styles.starfield} pointer-events-none absolute block max-lg:inset-0 max-lg:w-full`}
        data-starfield-canvas
        aria-hidden="true"
      />
      <canvas
        className={`${styles.connectors} pointer-events-none absolute inset-0 block size-full`}
        data-technical-connectors
        aria-hidden="true"
      />
      {children}
    </main>
  );
}
