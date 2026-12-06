// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

import Link from 'next/link';
import { DirectionalArrow, type ArrowDirection } from '@/components/directional-arrow/directional-arrow';
import motion from '@/styles/link-motion.module.css';
import typography from '@/styles/typography.module.css';
import styles from './site-navigation.module.css';

export type SiteNavigationLink = {
  href: string;
  label: string;
  index?: string;
  arrow?: ArrowDirection;
  rel?: 'prev' | 'next';
};

type SiteNavigationProps = {
  label: string;
  links: readonly SiteNavigationLink[];
  appearance?: 'footer' | 'project' | 'adjacent';
  decorativeIndexes?: boolean;
  showHeading?: boolean;
  className?: string;
};

export function SiteNavigation({
  label,
  links,
  appearance = 'footer',
  decorativeIndexes,
  showHeading = false,
  className,
}: SiteNavigationProps) {
  return (
    <nav
      className={['w-full', styles.navigation, className].filter(Boolean).join(' ')}
      aria-label={label}
      data-site-navigation-appearance={appearance}
    >
      {showHeading && (
        <h2 className={typography.eyebrow + ' mb-4 text-fd-muted-foreground'} data-site-navigation-heading>
          {label}
        </h2>
      )}
      <div className={styles.links + ' lg:flex'} data-site-navigation-links>
        {links.map(({ href, label, index, arrow = 'diagonal', rel }) => {
          const NavigationLink = href.startsWith('#') ? 'a' : Link;

          return (
            <NavigationLink
              className={
                styles.link + ' relative flex grow shrink basis-0 items-center justify-between font-normal no-underline'
              }
              href={href}
              rel={rel}
              key={href}
              data-site-navigation-link
            >
              {index && (
                <span
                  className={styles.index + ' col-span-full font-bold leading-none'}
                  aria-hidden={decorativeIndexes}
                  data-site-navigation-index
                >
                  {index}
                </span>
              )}
              <span
                className={motion.obliqueLabel + ' min-w-0 leading-none whitespace-nowrap uppercase'}
                data-site-navigation-title
              >
                {label}
              </span>
              <DirectionalArrow
                direction={arrow}
                className={styles.arrow + ' grid place-items-center'}
                data-site-navigation-arrow
              />
            </NavigationLink>
          );
        })}
      </div>
    </nav>
  );
}
