import { ArrowLeft, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import '@/styles/not-found.css';

type NotFoundPageProps = {
  homeLabel: string;
  recovery: { title: string; links: { href: string; label: string }[] };
};

export function NotFoundPage({ homeLabel, recovery }: NotFoundPageProps) {
  return (
    <section className="not-found-page" aria-labelledby="not-found-title">
      <div className="not-found-message">
        <p className="home-eyebrow">404</p>
        <h1 id="not-found-title">Page not found</h1>
        <p>The page may have moved, or the link is out of date.</p>
        <Link href="/" className="not-found-home">
          <ArrowLeft aria-hidden="true" />
          {homeLabel}
        </Link>
      </div>
      {recovery.links.length > 0 && (
        <section className="not-found-recovery" aria-labelledby="not-found-recovery-title">
          <h2 id="not-found-recovery-title">{recovery.title}</h2>
          <ul>
            {recovery.links.map(({ href, label }) => {
              return (
                <li key={href}>
                  <Link href={href}>
                    {label}
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </section>
  );
}
