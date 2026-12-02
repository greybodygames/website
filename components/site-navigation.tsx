// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

import Link from 'next/link';
import '@/styles/site-navigation.css';

type SiteNavigationLink = {
  href: string;
  label: string;
  index?: string;
  arrow?: '↗' | '↑';
};

type SiteNavigationProps = {
  label: string;
  links: readonly SiteNavigationLink[];
  showHeading?: boolean;
  className?: string;
};

export function SiteNavigation({ label, links, showHeading = false, className }: SiteNavigationProps) {
  return (
    <nav className={className ? `site-navigation ${className}` : 'site-navigation'} aria-label={label}>
      {showHeading && <h2 className="home-eyebrow site-navigation__heading">{label}</h2>}
      <div className="site-navigation__links">
        {links.map(({ href, label, index, arrow = '↗' }) => {
          const NavigationLink = href.startsWith('#') ? 'a' : Link;

          return (
            <NavigationLink className="site-navigation__link" href={href} key={href}>
              {index && <span className="site-navigation__link-index">{index}</span>}
              <span className="site-navigation__link-title">{label}</span>
              <span
                className="site-navigation__link-arrow"
                data-direction={arrow === '↑' ? 'up' : 'diagonal'}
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
