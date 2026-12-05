'use client';

import type { TableOfContents, TOCItemProps } from 'fumadocs-core/toc';
import { TOCProvider, TOCScrollArea, useActiveAnchor, useTOCItems } from 'fumadocs-ui/components/toc';
import { TOCItem, TOCItems } from 'fumadocs-ui/components/toc/default';
import { ChevronDown, TextAlignStart } from 'lucide-react';
import styles from './post-contents.module.css';

const followMobileAnchor: TOCItemProps['onClick'] = (event) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  ) {
    return;
  }

  const link = event.currentTarget;
  const targetId = link.getAttribute('href')?.slice(1);
  const heading = targetId ? document.getElementById(targetId) : null;
  const disclosure = link.closest('details');
  if (!heading || !disclosure) {
    return;
  }

  disclosure.open = false;
  requestAnimationFrame(() => {
    const anchor = heading.querySelector('a[href^="#"]');
    if (anchor instanceof HTMLElement) {
      anchor.focus({ preventScroll: true });
    } else {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  });
};

function ContentsLinks({ onClick }: Pick<TOCItemProps, 'onClick'>) {
  const items = useTOCItems();
  const active = useActiveAnchor();

  return (
    <TOCItems>
      {items.map((item) => {
        return (
          <TOCItem
            key={item.url}
            item={item}
            autoScroll={!onClick}
            onClick={onClick}
            aria-current={item.url === '#' + active ? 'location' : undefined}
          />
        );
      })}
    </TOCItems>
  );
}

function ContentsLabel() {
  return (
    <span className={styles.label}>
      <TextAlignStart size={16} aria-hidden />
      On this page
    </span>
  );
}

export function PostContents({ toc }: { toc: TableOfContents }) {
  return (
    <TOCProvider toc={toc}>
      <nav className={styles.desktop} data-blog-article-contents="desktop" aria-labelledby="blog-contents-title">
        <h2 id="blog-contents-title">
          <ContentsLabel />
        </h2>
        <TOCScrollArea className={`${styles.scroll} mask-none pt-2.5 pb-1`}>
          <ContentsLinks />
        </TOCScrollArea>
      </nav>
      <details className={styles.mobile} data-blog-article-contents="mobile">
        <summary>
          <ContentsLabel />
          <ChevronDown size={16} aria-hidden />
        </summary>
        <nav aria-label="On this page">
          <ContentsLinks onClick={followMobileAnchor} />
        </nav>
      </details>
    </TOCProvider>
  );
}
