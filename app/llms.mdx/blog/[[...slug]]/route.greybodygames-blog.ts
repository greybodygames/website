import { blog, blogLlms, getBlogPostSlugs } from '@/lib/blog';
import { getPageMarkdownUrl } from '@/lib/blog.shared';
import { notFound } from 'next/navigation';

export const revalidate = false;

export async function GET(_req: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params;
  // remove the appended "content.md"
  const post = blog.getPage(slug?.slice(0, -1));
  if (!post) {
    notFound();
  }

  return new Response(await blogLlms.page(post), {
    headers: { 'Content-Type': 'text/markdown' },
  });
}

export function generateStaticParams() {
  return getBlogPostSlugs().map((slugs) => {
    return {
      slug: getPageMarkdownUrl({ slugs }).segments,
    };
  });
}
