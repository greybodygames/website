import { docs } from '@/lib/docs';
import { notFound } from 'next/navigation';
import { generateOGImage } from 'fumadocs-ui/og';
import { docsTitle, getPageImageUrl } from '@/lib/docs.shared';

export const revalidate = false;

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const page = docs.getPage(slug.slice(0, -1));
  if (!page) {
    notFound();
  }

  return generateOGImage({
    title: page.data.title,
    description: page.data.description,
    site: docsTitle,
  });
}

export function generateStaticParams() {
  return docs.getPages().map((page) => {
    return {
      slug: getPageImageUrl(page).segments,
    };
  });
}
