import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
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
          <a href={studio.url}>GreyBody Games</a>
          <a href={andromeda.url}>
            Andromeda <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <a href="#nd-home-layout" className="blog-back-to-top">
            Back to top <ArrowUp size={14} aria-hidden="true" />
          </a>
        </div>
      </footer>
    </>
  );
}
