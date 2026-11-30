import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getMDXComponents } from '@/components/mdx';
import { blog } from '@/lib/blog';

type PostPageProps = { params: Promise<{ slug: string }> };

async function getPost(params: PostPageProps['params']) {
  const { slug } = await params;
  const post = blog.getPage([slug]);
  if (!post) notFound();
  return post;
}

export default async function PostPage({ params }: PostPageProps) {
  const { data } = await getPost(params);
  const MDX = data.body;

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <article className="prose">
        <h1>{data.title}</h1>
        <MDX components={getMDXComponents()} />
      </article>
    </main>
  );
}

export function generateStaticParams() {
  return blog.getPages().map(({ slugs: [slug] }) => ({ slug }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { data } = await getPost(params);
  return { title: data.title, description: data.description };
}
