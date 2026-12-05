import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/site-footer';
import { baseOptions } from '@/lib/layout.shared';
import { BlogPageFrame } from './page-frame';
import '@/styles/greybodygames-blog/layout.css';

export function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#blog-content" className="site-button-frame blog-skip-link">
        Skip to content
      </a>
      <BlogPageFrame
        {...baseOptions()}
        className="blog-layout"
        footer={<SiteFooter className="blog-footer" />}
        links={[{ text: 'Tags', url: '/tags', active: 'nested-url' }]}
      >
        <div id="blog-content" tabIndex={-1} className="blog-content">
          {children}
        </div>
      </BlogPageFrame>
    </>
  );
}
