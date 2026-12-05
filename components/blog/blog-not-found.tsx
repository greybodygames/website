import { NotFoundPage } from '@/components/not-found-page/not-found-page';
import { getBlogPosts } from '@/lib/blog';
import { blogTitle } from '@/lib/blog.shared';

export function BlogNotFound() {
  const links = getBlogPosts()
    .slice(0, 2)
    .map(({ data, url }) => {
      return { href: url, label: data.title };
    });

  return <NotFoundPage site="greybodygames-blog" siteName={blogTitle} links={links} />;
}
