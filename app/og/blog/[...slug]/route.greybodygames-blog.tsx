import { blog, getBlogPostSlugs } from '@/lib/blog';
import { notFound } from 'next/navigation';
import { generateOGImage } from 'fumadocs-ui/og';
import { blogTitle, getPageImageUrl } from '@/lib/blog.shared';

export const revalidate = false;

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const post = blog.getPage(slug.slice(0, -1));
  if (!post) {
    notFound();
  }

  return generateOGImage({
    title: post.data.title,
    description: post.data.description,
    site: blogTitle,
  });
}

export function generateStaticParams() {
  return getBlogPostSlugs().map((slugs) => {
    return {
      slug: getPageImageUrl({ slugs }).segments,
    };
  });
}
