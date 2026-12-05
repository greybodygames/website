import type { ReactNode } from 'react';
import styles from './home-shell.module.css';

export function HomeShell({
  active = true,
  className,
  children,
}: {
  active?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={active ? [styles.shell, styles.backdrop, className].filter(Boolean).join(' ') : 'contents'}
      data-site-home={active ? '' : undefined}
    >
      {children}
    </div>
  );
}
