import type { Metadata } from 'next';
import { BlogLayout } from '@/components/blog/blog-layout/blog-layout';
import { BlogNotFound } from '@/components/blog/blog-not-found';

export const metadata: Metadata = { title: 'Page not found' };

// Unmatched URLs render outside the blog route group.
export default function NotFound() {
  return (
    <BlogLayout>
      <BlogNotFound />
    </BlogLayout>
  );
}
