'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { mountOrbit } from '@/components/landing/orbit';
import { mountStarfield } from '@/components/landing/starfield';
import { mountTechnicalConnectors } from '@/components/landing/technical-connectors';
import '@/components/landing/landing.css';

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

    const stopOrbit = orbit && mountOrbit(orbit, reducedMotion);
    const stopStarfield = starfield && mountStarfield(starfield, wordmark, reducedMotion);
    const stopConnectors = connectors && mountTechnicalConnectors(poster, connectors, variant, reducedMotion);

    return () => {
      stopOrbit?.();
      stopStarfield?.();
      stopConnectors?.();
    };
  }, [variant]);

  return (
    <main className={'poster poster-shell landing-poster landing-' + variant} id="top" ref={ref}>
      <div className="poster-noise" aria-hidden="true" />
      <div className="poster-grid" aria-hidden="true" />
      <canvas className="starfield-canvas" data-starfield-canvas aria-hidden="true" />
      <canvas className="technical-connectors" data-technical-connectors aria-hidden="true" />
      {children}
    </main>
  );
}
