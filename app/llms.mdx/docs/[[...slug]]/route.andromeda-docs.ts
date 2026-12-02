import { docs, docsLlms } from '@/lib/docs';
import { getPageMarkdownUrl } from '@/lib/docs.shared';
import { notFound } from 'next/navigation';

export const revalidate = false;

export async function GET(_req: Request, { params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params;
  // remove the appended "content.md"
  const page = docs.getPage(slug?.slice(0, -1));
  if (!page) {
    notFound();
  }

  return new Response(await docsLlms.page(page), {
    headers: { 'Content-Type': 'text/markdown' },
  });
}

export function generateStaticParams() {
  return docs.getPages().map((page) => {
    return {
      slug: getPageMarkdownUrl(page).segments,
    };
  });
}
