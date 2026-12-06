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
      className={
        active
          ? [
              'relative isolate flex min-w-0 grow shrink-0 basis-auto flex-col overflow-clip',
              styles.shell,
              styles.backdrop,
              className,
            ]
              .filter(Boolean)
              .join(' ')
          : 'contents'
      }
      data-site-home={active ? '' : undefined}
    >
      {children}
    </div>
  );
}
