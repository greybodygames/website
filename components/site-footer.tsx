import type { ReactNode } from 'react';
import { SiteNavigation } from '@/components/site-navigation';
import { canonicalBlogUrl } from '@/lib/blog.shared';
import '@/styles/site-footer.css';

const footerLinks = [
  { label: 'GitHub', href: 'https://github.com/greybodygames' },
  { label: 'X / Twitter', href: 'https://x.com/greybodygames' },
  { label: 'Blog', href: canonicalBlogUrl() },
  { label: 'Contact', href: 'mailto:contact@greybodygames.com' },
].map((link, index) => {
  return { ...link, index: String(index + 1).padStart(2, '0') };
});

export function SiteFooter({
  beforeLinks,
  children,
  className,
}: {
  beforeLinks?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <footer className={className ? `site-footer ${className}` : 'site-footer'}>
      {beforeLinks}
      <SiteNavigation label="Site links" links={footerLinks} decorativeIndexes />
      {children}
    </footer>
  );
}
