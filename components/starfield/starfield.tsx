// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

'use client';

import { useEffect, useRef } from 'react';
import { paintStarfield } from '@/lib/starfield';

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
      paintStarfield(field, parallaxX, parallaxY);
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
      data-starfield-canvas
      aria-hidden="true"
    />
  );
}
