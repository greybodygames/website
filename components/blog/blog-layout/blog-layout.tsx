import type { ReactNode } from 'react';
import { FramedLink } from '@/components/framed-control/framed-control';
import { SiteFooter } from '@/components/site-footer/site-footer';
import { baseOptions } from '@/lib/layout.shared';
import { BlogPageFrame } from '../page-frame/page-frame';
import styles from './blog-layout.module.css';
import '@/styles/fumadocs-overrides.css';

export function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <FramedLink
        native
        href="#blog-content"
        className={`${styles.skipLink} fixed rounded-sm bg-fd-popover px-3 py-2 text-fd-foreground`}
      >
        Skip to content
      </FramedLink>
      <BlogPageFrame
        {...baseOptions()}
        className={styles.layout}
        footer={<SiteFooter className={styles.footer} />}
        links={[{ text: 'Tags', url: '/tags', active: 'nested-url' }]}
      >
        <div id="blog-content" tabIndex={-1} className={`${styles.content} min-w-0 flex-1`}>
          {children}
        </div>
      </BlogPageFrame>
    </>
  );
}
