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
  decorativeIndexes?: boolean;
  showHeading?: boolean;
  className?: string;
};

export function SiteNavigation({
  label,
  links,
  decorativeIndexes,
  showHeading = false,
  className,
}: SiteNavigationProps) {
  return (
    <nav className={className ? styles.navigation + ' ' + className : styles.navigation} aria-label={label}>
      {showHeading && (
        <h2 className={typography.eyebrow + ' ' + styles.heading} data-site-navigation-heading>
          {label}
        </h2>
      )}
      <div className={styles.links} data-site-navigation-links>
        {links.map(({ href, label, index, arrow = 'diagonal', rel }) => {
          const NavigationLink = href.startsWith('#') ? 'a' : Link;

          return (
            <NavigationLink className={styles.link} href={href} rel={rel} key={href} data-site-navigation-link>
              {index && (
                <span className={styles.index} aria-hidden={decorativeIndexes} data-site-navigation-index>
                  {index}
                </span>
              )}
              <span className={styles.title + ' ' + motion.slantedLabel} data-site-navigation-title>
                {label}
              </span>
              <DirectionalArrow direction={arrow} className={styles.arrow} data-site-navigation-arrow />
            </NavigationLink>
          );
        })}
      </div>
    </nav>
  );
}
