'use client';

import { ArrowDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FramedButton } from '@/components/framed-control/framed-control';
import motion from '@/styles/link-motion.module.css';
import styles from './scroll-control.module.css';

type ScrollMode = 'down' | 'up' | 'hidden';

function contentScrollTop(target: string) {
  const content = document.getElementById(target);
  if (!content) {
    return;
  }

  const navBottom = document.getElementById('nd-nav')?.getBoundingClientRect().bottom ?? 0;
  return Math.max(0, window.scrollY + content.getBoundingClientRect().top - Math.max(0, navBottom) - 24);
}

export function BlogScrollControl({ target, label }: { target: string; label: string }) {
  const [mode, setMode] = useState<ScrollMode>('hidden');

  useEffect(() => {
    let frame = 0;

    function updateMode() {
      frame = 0;
      const maximum = document.documentElement.scrollHeight - window.innerHeight;
      const contentTop = contentScrollTop(target);
      if (maximum <= 4 || contentTop === undefined) {
        setMode('hidden');
        return;
      }

      const destination = Math.min(maximum, contentTop);
      const enter = Math.min(maximum * 0.65, Math.max(40, Math.min(window.innerHeight * 0.55, destination * 0.8)));
      const exit = Math.min(140, enter * 0.4);
      const scroll = window.scrollY;
      setMode((previous) => {
        return scroll >= (previous === 'up' ? exit : enter) ? 'up' : 'down';
      });
    }

    function schedule() {
      if (!frame) {
        frame = requestAnimationFrame(updateMode);
      }
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [target]);

  return (
    <FramedButton
      className={`${styles.control} fixed grid cursor-pointer place-content-center place-items-center rounded-none bg-transparent p-0 print:hidden`}
      data-mode={mode}
      type="button"
      hidden={mode === 'hidden'}
      aria-label={mode === 'up' ? 'Back to top' : label}
      aria-controls={mode === 'up' ? 'blog-content' : target}
      onClick={() => {
        const top = mode === 'up' ? 0 : contentScrollTop(target);
        if (top !== undefined) {
          window.scrollTo({
            top,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          });
        }
      }}
    >
      <ArrowDown className={motion.arrow} aria-hidden="true" />
    </FramedButton>
  );
}
