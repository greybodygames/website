import type { ReactNode } from 'react';
import { PlanetarySystem } from '@/components/planetary-system';
import { ProjectSiteLinks } from '@/components/site-brand-link';
import '@/styles/home-hero.css';

export function HomeHero({
  basePath,
  className,
  children,
}: {
  basePath: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className ? `home-hero ${className}` : 'home-hero'}>
      <ProjectSiteLinks basePath={basePath} className="home-hero__links" />
      <div className="home-hero__copy">{children}</div>
      <PlanetarySystem basePath={basePath} className="home-hero__orbit" />
    </div>
  );
}
