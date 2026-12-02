'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { mountOrbit } from '@/lib/orbit';
import '@/styles/planetary-system.css';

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
    <div className={`planetary-system ${className}`} aria-hidden="true">
      <canvas ref={orbitRef} />
      <Image src={`${basePath}/greybody_games_logo.svg`} alt="" width={512} height={512} loading="eager" unoptimized />
    </div>
  );
}
