import Link from 'next/link';
import type { ComponentPropsWithoutRef } from 'react';
import styles from './framed-control.module.css';

export type FramedLinkProps = ComponentPropsWithoutRef<'a'> & {
  href: string;
  native?: boolean;
};

export function FramedLink({ native, className, children, ...props }: FramedLinkProps) {
  const Anchor = native ? 'a' : Link;

  return (
    <Anchor {...props} className={['border', styles.frame, className].filter(Boolean).join(' ')} data-framed-control>
      {children}
    </Anchor>
  );
}

export function FramedButton({ className, type = 'button', children, ...props }: ComponentPropsWithoutRef<'button'>) {
  return (
    <button
      {...props}
      type={type}
      className={['border', styles.frame, className].filter(Boolean).join(' ')}
      data-framed-control
    >
      {children}
    </button>
  );
}
