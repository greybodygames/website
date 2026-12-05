import type { ComponentPropsWithoutRef } from 'react';
import motion from '@/styles/link-motion.module.css';
import styles from './directional-arrow.module.css';

const glyphs = { diagonal: '↗', back: '↖', up: '↑' } as const;

export type ArrowDirection = keyof typeof glyphs;

type DirectionalArrowProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'> & {
  direction: ArrowDirection;
};

export function DirectionalArrow({ direction, className, ...props }: DirectionalArrowProps) {
  return (
    <span
      {...props}
      className={[motion.arrow, styles.arrow, className].filter(Boolean).join(' ')}
      data-direction={direction}
      aria-hidden="true"
    >
      {glyphs[direction]}
    </span>
  );
}
