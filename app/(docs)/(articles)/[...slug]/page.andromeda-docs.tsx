import { docs } from '@/lib/docs';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { getDocsMDXComponents } from '@/components/andromeda-docs/mdx';
import { RecordWorkingPage } from '@/components/record-working-page';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { docsBasePath, getPageImageUrl, getPageMarkdownUrl } from '@/lib/docs.shared';
import styles from './page.andromeda-docs.module.css';

type DocsPageProps = { params: Promise<{ slug: string[] }> };

export default async function Page(props: DocsPageProps) {
  const params = await props.params;
  const page = docs.getPage(params.slug);
  if (!page) {
    notFound();
  }

  const MDX = page.data.body;
  const markdownUrl = getPageMarkdownUrl(page).url;
  const fullPage = page.data.full;

  return (
    <DocsPage
      toc={page.data.toc}
      full={fullPage}
      className={fullPage ? 'box-border h-full min-h-0 overflow-hidden' : undefined}
    >
      <RecordWorkingPage site="andromeda-docs" pathname={`${docsBasePath}${page.url}`} />
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <div className="flex flex-row gap-2 items-center border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover markdownUrl={markdownUrl} />
      </div>
      <DocsBody className={fullPage ? `${styles.fullBody} flex min-h-0 flex-auto flex-col overflow-hidden` : undefined}>
        <MDX
          components={getDocsMDXComponents({
            // this allows you to link to other pages with relative file paths
            a: createRelativeLink(docs, page),
          })}
        />
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return docs.generateParams().filter(({ slug }) => {
    return slug.length > 0;
  });
}

export async function generateMetadata(props: DocsPageProps): Promise<Metadata> {
  const params = await props.params;
  const page = docs.getPage(params.slug);
  if (!page) {
    notFound();
  }

  const { title, description } = page.data;
  return {
    title,
    ...(description !== undefined ? { description } : {}),
    openGraph: {
      images: getPageImageUrl(page).url,
    },
  };
}
