import { HomeLayout } from 'fumadocs-ui/layouts/home';
import type { ReactNode } from 'react';
import { SiteNavigation } from '@/components/site-navigation';
import { baseOptions } from '@/lib/layout.shared';
import { getSiteProfile } from '@/lib/profiles';
import '@/styles/greybodygames-blog/layout.css';

const studio = getSiteProfile('greybodygames');
const andromeda = getSiteProfile('andromeda');

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#blog-content" className="blog-skip-link">
        Skip to content
      </a>
      <HomeLayout
        {...baseOptions()}
        className="blog-layout"
        links={[
          { text: 'All posts', url: '/#posts', active: 'none' },
          { text: 'Tags', url: '/tags', active: 'nested-url' },
        ]}
      >
        <div id="blog-content" tabIndex={-1} className="blog-content">
          {children}
        </div>
      </HomeLayout>
      <footer className="blog-footer">
        <div className="blog-container">
          <SiteNavigation
            label="Blog footer"
            links={[
              { href: studio.url, label: 'GreyBody Games' },
              { href: andromeda.url, label: 'Andromeda' },
              { href: '#nd-home-layout', label: 'Back to top', arrow: '↑' },
            ]}
          />
        </div>
      </footer>
    </>
  );
}
