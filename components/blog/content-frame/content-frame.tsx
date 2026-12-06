import type { ComponentPropsWithoutRef } from 'react';
import { FramedArrowLink } from '@/components/framed-arrow-link/framed-arrow-link';
import motion from '@/styles/link-motion.module.css';
import styles from './content-frame.module.css';

const backLinks = {
  posts: { href: '/#posts', label: 'All posts' },
  tags: { href: '/tags', label: 'All tags' },
} as const;

type BlogContentFrameProps = ComponentPropsWithoutRef<'div'> & {
  backTo?: keyof typeof backLinks;
};

export function BlogContentFrame({ backTo = 'posts', children, className, ...props }: BlogContentFrameProps) {
  const { href, label } = backLinks[backTo];

  return (
    <div
      {...props}
      className={[styles.frame, 'mx-auto flex flex-1 flex-col pt-4 lg:pt-8', className].filter(Boolean).join(' ')}
    >
      <FramedArrowLink href={href} direction="back" className={`${styles.back} mb-3 gap-6 uppercase lg:mb-5`}>
        <span className={`${motion.obliqueLabel} font-bold`}>{label}</span>
      </FramedArrowLink>
      {children}
    </div>
  );
}
