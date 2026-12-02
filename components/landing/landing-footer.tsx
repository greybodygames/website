import Link from 'next/link';

const socialLinks = [
  { title: 'GitHub', href: 'https://github.com/greybodygames' },
  { title: 'X / Twitter', href: 'https://x.com/greybodygames', className: 'grow-[1.2] max-[980px]:grow' },
  { title: 'Blog', href: 'https://sayakm.me/' },
  { title: 'Contact', href: 'mailto:contact@greybodygames.com' },
];

const separator = 'border-l border-white/[0.16] pl-[clamp(1.2rem,3vw,3rem)] max-[980px]:border-l-0 max-[980px]:pl-0';

export function LandingFooter() {
  return (
    <>
      <nav className="social-nav" aria-label="Social links">
        <div className="social-list">
          {socialLinks.map(({ title, href, className = '' }, index) => {
            return (
              <Link key={title} className={`group social-link ${index > 0 ? separator : ''} ${className}`} href={href}>
                <span
                  className={`social-index ${index === 0 ? 'left-0' : 'left-[clamp(1.2rem,3vw,3rem)] max-[980px]:left-0'}`}
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="social-title">{title}</span>
                <span className="social-arrow" aria-hidden="true">
                  ↗
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      <p className="copyright-statement">
        <span className="copyright-marker" data-copyright-anchor>
          ©
        </span>{' '}
        2026, GreyBody Games / Sayak Mukhopadhyay
      </p>
    </>
  );
}
