import { NotFoundPage } from '@/components/not-found-page';
import { getBlogPosts } from '@/lib/blog';

export function BlogNotFound() {
  const links = getBlogPosts()
    .slice(0, 2)
    .map(({ data, url }) => {
      return { href: url, label: data.title };
    });

  return <NotFoundPage homeLabel="Back to the blog" recovery={{ title: 'Recent posts', links }} />;
}
