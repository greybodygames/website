'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { Starfield } from '@/components/home-visual';

export function BlogHomeFrame({ featured, children }: { featured: ReactNode; children: ReactNode }) {
  const pageRef = useRef<HTMLDivElement>(null);
  const openingRef = useRef<HTMLDivElement>(null);
  const feedRef = useRef<HTMLDivElement>(null);
  const hasFeatured = featured != null;

  useEffect(() => {
    const page = pageRef.current;
    const opening = openingRef.current;
    const feed = feedRef.current;
    if (!hasFeatured || !page || !opening || !feed) {
      return;
    }

    const motion = window.matchMedia('(min-width: 64rem) and (prefers-reduced-motion: no-preference)');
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

      const firstPost = feed.querySelector('.blog-post-row') ?? feed.querySelector('.blog-archive-title');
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
    <div ref={pageRef} className="blog-front-page">
      <div className="blog-backdrop-track" aria-hidden="true">
        <div className="blog-backdrop hero-background">
          <Starfield />
        </div>
      </div>
      <div ref={openingRef} className="blog-opening">
        <p className="blog-container blog-masthead home-eyebrow home-masthead">
          <span className="home-masthead-marker" aria-hidden="true" />
          <span>GreyBody Games / Blog</span>
        </p>
        {featured}
      </div>
      <div ref={feedRef} className="blog-feed">
        <div className="blog-container">{children}</div>
      </div>
    </div>
  );
}
