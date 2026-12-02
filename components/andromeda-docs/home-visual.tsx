// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';

type Star = { x: number; y: number; radius: number; alpha: number; depth: number };
type OrbitArc = { inset: number; start: number; length: number; speed: number; alpha: number; dash?: number[] };
type OrbitPoint = { inset: number; angle: number; speed: number; size: number; alpha: number };

function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let result = Math.imul(value ^ (value >>> 15), 1 | value);
    result = (result + Math.imul(result ^ (result >>> 7), 61 | result)) ^ result;
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

const random = seededRandom(0x9e3779b9);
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

const rings = [
  { inset: 0, alpha: 0.16, dash: [] as number[] },
  { inset: 8, alpha: 0.2, dash: [7, 8] },
  { inset: 15, alpha: 0.28, dash: [] as number[] },
  { inset: 22, alpha: 0.34, dash: [] as number[] },
  { inset: 29, alpha: 0.42, dash: [] as number[] },
];

const arcs: OrbitArc[] = [
  { inset: 4, start: 252, length: 168, speed: -5.5, alpha: 0.56 },
  { inset: 12, start: 292, length: 156, speed: -7.25, alpha: 0.62 },
  { inset: 19, start: 34, length: 136, speed: -4.25, alpha: 0.44 },
  { inset: 26, start: 118, length: 146, speed: -8.5, alpha: 0.5, dash: [5, 6] },
];

const points: OrbitPoint[] = [
  { inset: 0, angle: 312, speed: 9.5, size: 7, alpha: 0.74 },
  { inset: 8, angle: 132, speed: 12.5, size: 7, alpha: 0.86 },
  { inset: 15, angle: 246, speed: 7.75, size: 8, alpha: 0.78 },
  { inset: 22, angle: 34, speed: 14, size: 6, alpha: 0.7 },
  { inset: 29, angle: 78, speed: 10.75, size: 7, alpha: 0.76 },
];

function prepareCanvas(canvas: HTMLCanvasElement) {
  const rect = canvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.round(rect.width * ratio);
  const height = Math.round(rect.height * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const context = canvas.getContext('2d');
  if (!context || rect.width <= 0 || rect.height <= 0) {
    return null;
  }
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, rect.width, rect.height);
  return { context, width: rect.width, height: rect.height };
}

const radians = (degrees: number) => {
  return (degrees * Math.PI) / 180;
};
const radiusAt = (size: number, inset: number) => {
  return (size * (1 - inset / 50)) / 2;
};
const wrap = (position: number, size: number) => {
  return ((position % size) + size) % size;
};

export function HomeVisual({ basePath }: { basePath: string }) {
  const fieldRef = useRef<HTMLCanvasElement>(null);
  const orbitRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const field = fieldRef.current;
    const orbit = orbitRef.current;
    if (!field || !orbit) {
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let parallaxX = 0;
    let parallaxY = 0;
    let frame = 0;
    let startedAt = 0;

    const ink = () => {
      return getComputedStyle(field).color;
    };

    const drawStars = () => {
      const prepared = prepareCanvas(field);
      if (!prepared) {
        return;
      }
      const { context, width, height } = prepared;
      context.fillStyle = ink();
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
      context.globalAlpha = 1;
    };

    const drawOrbit = (elapsed = 0) => {
      const prepared = prepareCanvas(orbit);
      if (!prepared) {
        return;
      }
      const { context, width, height } = prepared;
      const size = Math.min(width, height);
      const color = ink();
      context.save();
      context.translate(width / 2, height / 2);
      context.strokeStyle = color;
      context.fillStyle = color;
      context.lineCap = 'round';

      for (const ring of rings) {
        context.globalAlpha = ring.alpha;
        context.lineWidth = 1;
        context.setLineDash(ring.dash);
        context.beginPath();
        context.arc(0, 0, radiusAt(size, ring.inset), 0, Math.PI * 2);
        context.stroke();
      }

      for (const arc of arcs) {
        const offset = reducedMotion.matches ? 0 : elapsed * arc.speed;
        context.globalAlpha = arc.alpha;
        context.lineWidth = 1.1;
        context.setLineDash(arc.dash ?? []);
        context.beginPath();
        context.arc(
          0,
          0,
          radiusAt(size, arc.inset),
          radians(arc.start + offset),
          radians(arc.start + arc.length + offset),
        );
        context.stroke();
      }

      context.setLineDash([]);
      for (const point of points) {
        const offset = reducedMotion.matches ? 0 : elapsed * point.speed;
        const angle = radians(point.angle + offset - 90);
        const radius = radiusAt(size, point.inset);
        context.globalAlpha = point.alpha;
        context.beginPath();
        context.arc(Math.cos(angle) * radius, Math.sin(angle) * radius, point.size / 2, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    };

    const animate = (timestamp: number) => {
      drawOrbit((timestamp - startedAt) / 1000);
      if (!reducedMotion.matches && !document.hidden) {
        frame = requestAnimationFrame(animate);
      }
    };

    const updateAnimation = () => {
      cancelAnimationFrame(frame);
      drawStars();
      if (reducedMotion.matches || document.hidden) {
        drawOrbit();
      } else {
        startedAt = performance.now();
        frame = requestAnimationFrame(animate);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (reducedMotion.matches || event.pointerType === 'touch') {
        return;
      }
      parallaxX = ((event.clientX / window.innerWidth) * 2 - 1) * -28;
      parallaxY = ((event.clientY / window.innerHeight) * 2 - 1) * -18;
      drawStars();
    };

    const resizeObserver = new ResizeObserver(updateAnimation);
    resizeObserver.observe(field);
    resizeObserver.observe(orbit);
    const themeObserver = new MutationObserver(updateAnimation);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', updateAnimation);
    reducedMotion.addEventListener('change', updateAnimation);
    updateAnimation();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', updateAnimation);
      reducedMotion.removeEventListener('change', updateAnimation);
    };
  }, []);

  return (
    <div className="andromeda-docs-home__visual" aria-hidden="true">
      <canvas ref={fieldRef} className="andromeda-docs-home__starfield" />
      <div className="andromeda-docs-home__planetary-system">
        <canvas ref={orbitRef} className="andromeda-docs-home__orbits" />
        <Image
          src={`${basePath}/greybody_games_logo.svg`}
          alt=""
          width={512}
          height={512}
          unoptimized
          className="andromeda-docs-home__brand-planet"
        />
      </div>
    </div>
  );
}
