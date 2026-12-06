'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import styles from './home-frame.module.css';

export function BlogHomeFrame({
  opening,
  hasFeatured,
  children,
}: {
  opening: ReactNode;
  hasFeatured: boolean;
  children: ReactNode;
}) {
  const pageRef = useRef<HTMLDivElement>(null);
  const openingRef = useRef<HTMLDivElement>(null);
  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const page = pageRef.current;
    const opening = openingRef.current;
    const feed = feedRef.current;
    if (!hasFeatured || !page || !opening || !feed) {
      return;
    }

    const desktopWidth = getComputedStyle(document.documentElement).getPropertyValue('--site-desktop-width').trim();
    const motion = window.matchMedia(`(min-width: ${desktopWidth}) and (prefers-reduced-motion: no-preference)`);
    const nav = document.getElementById('nd-nav');
    let frame = 0;

    const updateClip = () => {
      if (!opening.hasAttribute('data-cover-feed')) {
        return;
      }

      const bounds = opening.getBoundingClientRect();
      const covered = Math.min(bounds.height, Math.max(0, bounds.bottom - feed.getBoundingClientRect().top));
      opening.style.setProperty('--blog-opening-covered', `${covered}px`);
    };

    const updateLayout = () => {
      const availableHeight = window.innerHeight - (nav?.offsetHeight ?? 0);
      opening.toggleAttribute('data-cover-feed', motion.matches && opening.offsetHeight <= availableHeight);

      const firstPost = feed.querySelector('[data-blog-post-row]') ?? feed.querySelector('[data-blog-archive-title]');
      const previewHeight = firstPost ? firstPost.getBoundingClientRect().bottom - feed.getBoundingClientRect().top : 0;
      opening.toggleAttribute('data-archive-below-fold', opening.offsetHeight + previewHeight > availableHeight);
      updateClip();
    };

    const onScroll = () => {
      if (opening.hasAttribute('data-cover-feed') && frame === 0) {
        frame = window.requestAnimationFrame(() => {
          frame = 0;
          updateClip();
        });
      }
    };

    const revealFocusedLink = (event: FocusEvent) => {
      if (
        opening.hasAttribute('data-cover-feed') &&
        event.target instanceof HTMLElement &&
        event.target.getBoundingClientRect().bottom > feed.getBoundingClientRect().top
      ) {
        page.scrollIntoView({ block: 'start', behavior: 'instant' });
        onScroll();
      }
    };

    const size = new ResizeObserver(updateLayout);
    size.observe(opening);
    size.observe(feed);
    if (nav) {
      size.observe(nav);
    }
    motion.addEventListener('change', updateLayout);
    window.addEventListener('resize', updateLayout);
    window.addEventListener('scroll', onScroll, { passive: true });
    opening.addEventListener('focusin', revealFocusedLink);
    updateLayout();

    return () => {
      window.cancelAnimationFrame(frame);
      size.disconnect();
      motion.removeEventListener('change', updateLayout);
      window.removeEventListener('resize', updateLayout);
      window.removeEventListener('scroll', onScroll);
      opening.removeEventListener('focusin', revealFocusedLink);
      opening.removeAttribute('data-cover-feed');
      opening.removeAttribute('data-archive-below-fold');
      opening.style.removeProperty('--blog-opening-covered');
    };
  }, [hasFeatured]);

  return (
    <div ref={pageRef} className={`${styles.page} relative isolate`}>
      <div ref={openingRef} className={`${styles.opening} relative`}>
        {opening}
      </div>
      <div ref={feedRef} className="relative z-1">
        <div className={`${styles.feedContent} mx-auto border-t border-fd-border pt-5`}>{children}</div>
      </div>
    </div>
  );
}
