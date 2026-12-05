// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

import Link from 'next/link';
import '@/styles/site-navigation.css';

const arrowDirections = { '↗': 'diagonal', '↖': 'back', '↑': 'up' } as const;

export type SiteNavigationLink = {
  href: string;
  label: string;
  index?: string;
  arrow?: keyof typeof arrowDirections;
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
    <nav className={className ? `site-navigation ${className}` : 'site-navigation'} aria-label={label}>
      {showHeading && <h2 className="home-eyebrow site-navigation__heading">{label}</h2>}
      <div className="site-navigation__links">
        {links.map(({ href, label, index, arrow = '↗', rel }) => {
          const NavigationLink = href.startsWith('#') ? 'a' : Link;

          return (
            <NavigationLink className="site-navigation__link" href={href} rel={rel} key={href}>
              {index && (
                <span className="site-navigation__link-index" aria-hidden={decorativeIndexes}>
                  {index}
                </span>
              )}
              <span className="site-navigation__link-title">{label}</span>
              <span
                className="site-arrow site-navigation__link-arrow"
                data-direction={arrowDirections[arrow]}
                aria-hidden="true"
              >
                {arrow}
              </span>
            </NavigationLink>
          );
        })}
      </div>
    </nav>
  );
}
