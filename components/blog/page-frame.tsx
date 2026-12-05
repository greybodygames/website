'use client';

import { HomeLayout, type HomeLayoutProps } from 'fumadocs-ui/layouts/home';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Starfield } from '@/components/home-visual';

export function BlogPageFrame({ children, footer, nav, ...props }: HomeLayoutProps & { footer: ReactNode }) {
  const isHome = usePathname() === '/';

  return (
    <div className={isHome ? 'home-shell hero-background' : 'contents'}>
      {isHome && (
        <div className="blog-backdrop-track" aria-hidden="true">
          <div className="blog-backdrop">
            <Starfield />
          </div>
        </div>
      )}
      <HomeLayout {...props} nav={isHome ? { ...nav, transparentMode: 'top' } : nav}>
        {children}
      </HomeLayout>
      {footer}
    </div>
  );
}
