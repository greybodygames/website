'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { mountOrbit } from '@/lib/orbit';
import styles from './planetary-system.module.css';

type PlanetarySystemProps = { basePath: string; className: string };

export function PlanetarySystem({ basePath, className }: PlanetarySystemProps) {
  const orbitRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = orbitRef.current;
    if (canvas) {
      return mountOrbit(canvas);
    }
  }, []);

  return (
    <div
      className={`absolute aspect-square text-fd-foreground ${styles.system} ${className}`}
      data-home-orbit
      aria-hidden="true"
    >
      <canvas ref={orbitRef} className="block size-full" />
      <Image
        className="absolute top-1/2 left-1/2 h-auto rounded-full"
        src={`${basePath}/greybody_games_logo.svg`}
        alt=""
        width={512}
        height={512}
        loading="eager"
        unoptimized
      />
    </div>
  );
}
