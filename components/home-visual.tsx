// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

'use client';

import { useEffect, useRef } from 'react';
import { PlanetarySystem } from '@/components/planetary-system';
import { createSeededRandom, prepareCanvas } from '@/lib/canvas';

type Star = { x: number; y: number; radius: number; alpha: number; depth: number };

const random = createSeededRandom(0x9e3779b9);
const stars: Star[] = Array.from({ length: 210 }, () => {
  const depth = 0.28 + random() * 0.9;
  const brightness = random();
  return {
    x: random(),
    y: random(),
    radius: 0.45 + random() * random() * 1.45,
    alpha: 0.18 + brightness * brightness * 0.62,
    depth,
  };
});

const wrap = (position: number, size: number) => {
  return ((position % size) + size) % size;
};

export function Starfield() {
  const fieldRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const field = fieldRef.current;
    if (!field) {
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let parallaxX = 0;
    let parallaxY = 0;

    const drawStars = () => {
      const { width, height } = field.getBoundingClientRect();
      const context = prepareCanvas(field, width, height);
      if (!context) {
        return;
      }
      context.fillStyle = getComputedStyle(field).color;
      for (const star of stars) {
        context.globalAlpha = star.alpha;
        context.beginPath();
        context.arc(
          wrap(star.x * width + parallaxX * star.depth, width),
          wrap(star.y * height + parallaxY * star.depth, height),
          star.radius,
          0,
          Math.PI * 2,
        );
        context.fill();
      }
      context.restore();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (reducedMotion.matches || event.pointerType === 'touch') {
        return;
      }
      parallaxX = ((event.clientX / window.innerWidth) * 2 - 1) * -28;
      parallaxY = ((event.clientY / window.innerHeight) * 2 - 1) * -18;
      drawStars();
    };

    const resizeObserver = new ResizeObserver(drawStars);
    resizeObserver.observe(field);
    const themeObserver = new MutationObserver(drawStars);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    drawStars();

    return () => {
      resizeObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={fieldRef}
      className="pointer-events-none absolute inset-0 block size-full text-fd-foreground opacity-65"
      aria-hidden="true"
    />
  );
}

type HomeVisualProps = { basePath: string; className: string; planetClassName: string };

export function HomeVisual({ basePath, className, planetClassName }: HomeVisualProps) {
  return (
    <div className={className} aria-hidden="true">
      <Starfield />
      <PlanetarySystem basePath={basePath} className={planetClassName} />
    </div>
  );
}
