'use client';

import { HomeLayout, type HomeLayoutProps } from 'fumadocs-ui/layouts/home';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { HomeShell } from '@/components/home-shell/home-shell';
import { Starfield } from '@/components/starfield/starfield';

export function BlogPageFrame({ children, footer, nav, ...props }: HomeLayoutProps & { footer: ReactNode }) {
  const isHome = usePathname() === '/';

  return (
    <HomeShell active={isHome}>
      {isHome && (
        <div className="pointer-events-none absolute inset-0 -z-1 overflow-clip" aria-hidden="true">
          <div className="sticky top-0 h-dvh overflow-clip">
            <Starfield />
          </div>
        </div>
      )}
      <HomeLayout {...props} nav={isHome ? { ...nav, transparentMode: 'top' } : nav}>
        {children}
      </HomeLayout>
      {footer}
    </HomeShell>
  );
}
