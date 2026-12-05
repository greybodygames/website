import type { Metadata } from 'next';
import { LandingNotFound } from '@/components/landing/landing-not-found/landing-not-found';
import { getSiteProfile } from '@/lib/profiles';

export const metadata: Metadata = { title: 'Page not found' };

const greyBodyGames = getSiteProfile('greybodygames');
const blog = getSiteProfile('greybodygames-blog');

export default function NotFound() {
  return (
    <LandingNotFound
      site="andromeda"
      links={[
        { href: greyBodyGames.url, label: greyBodyGames.name },
        { href: new URL(blog.basePath, blog.url).href, label: blog.name },
      ]}
    />
  );
}
