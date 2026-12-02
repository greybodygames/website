import Link from 'next/link';
import { blog } from '@/lib/blog';

export default function BlogPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold">GreyBody Games Blog</h1>
      <ul className="mt-8 space-y-4">
        {blog.getPages().map((post) => {
          return (
            <li key={post.url}>
              <Link href={post.url} className="text-lg font-semibold underline">
                {post.data.title}
              </Link>
              <p className="mt-1 text-fd-muted-foreground">{post.data.description}</p>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
