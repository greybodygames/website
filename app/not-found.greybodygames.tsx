import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { LandingFooter } from '@/components/landing/landing-footer';
import { NotFoundPage } from '@/components/not-found-page';
import { getSiteProfile } from '@/lib/profiles';
import '@/styles/landing.css';
import '@/styles/greybodygames/not-found.css';

export const metadata: Metadata = { title: 'Page not found' };

const studio = getSiteProfile('greybodygames');
const andromeda = getSiteProfile('andromeda');
const blog = getSiteProfile('greybodygames-blog');

export default function NotFound() {
  return (
    <div className="studio-not-found landing-poster">
      <header className="studio-not-found-header">
        <nav aria-label="Main navigation">
          <Link href="/">
            <Image src="/greybody_games_logo.svg" width={32} height={32} alt="" />
            {studio.name}
          </Link>
        </nav>
      </header>
      <main className="flex flex-1 flex-col">
        <NotFoundPage
          homeLabel="Back to GreyBody Games"
          recovery={{
            title: 'Explore',
            links: [
              { href: andromeda.url, label: andromeda.name },
              { href: new URL(blog.basePath, blog.url).href, label: blog.name },
            ],
          }}
        />
      </main>
      <footer className="studio-not-found-footer">
        <LandingFooter />
      </footer>
    </div>
  );
}
