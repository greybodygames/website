import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BrowsePostList, postCountLabel, toBlogListPost } from '@/components/blog/browse-posts';
import { RecordWorkingPage } from '@/components/record-working-page';
import { getBlogPosts, getBlogTags } from '@/lib/blog';
import { blogBasePath, blogTagHref, canonicalBlogUrl, formatBlogTag } from '@/lib/blog.shared';
import '@/styles/greybodygames-blog/tags.css';

type TagPageProps = { params: Promise<{ tag?: string[] }> };
type TagCounts = ReturnType<typeof getBlogTags>;

function resolveTag(segments: string[] | undefined, tags: TagCounts) {
  if (!segments?.length) {
    return undefined;
  }
  const [tag] = segments;
  if (
    segments.length !== 1 ||
    !tags.some(({ slug }) => {
      return slug === tag;
    })
  ) {
    notFound();
  }
  return tag;
}

export function generateStaticParams() {
  return [
    { tag: [] },
    ...getBlogTags().map(({ slug }) => {
      return { tag: [slug] };
    }),
  ];
}

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
  const tag = resolveTag((await params).tag, getBlogTags());
  return {
    title: tag ? formatBlogTag(tag) : 'Tags',
    alternates: { canonical: canonicalBlogUrl(tag ? blogTagHref(tag) : '/tags') },
  };
}

function TagIndex({ tags }: { tags: TagCounts }) {
  if (tags.length === 0) {
    return <p className="blog-browse-empty">Tags appear here when posts use them.</p>;
  }

  return (
    <ul className="blog-tag-index">
      {tags.map(({ slug, count }) => {
        return (
          <li key={slug}>
            <Link href={blogTagHref(slug)}>
              <span className="blog-tag-name">{formatBlogTag(slug)}</span>
              <span className="blog-browse-count">{postCountLabel(count)}</span>
              <ArrowRight className="site-arrow" aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function TaggedPosts({ tag, tags }: { tag: string; tags: TagCounts }) {
  const posts = getBlogPosts().filter(({ data }) => {
    return data.tags.includes(tag);
  });

  return (
    <>
      <nav aria-label="Tags">
        <ul className="blog-tag-nav">
          {tags.map(({ slug }) => {
            return (
              <li key={slug}>
                <Link
                  href={blogTagHref(slug)}
                  className="site-button-frame blog-tag-name"
                  aria-current={slug === tag ? 'page' : undefined}
                >
                  {formatBlogTag(slug)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="blog-tag-results">
        <p className="blog-browse-count">{postCountLabel(posts.length)}</p>
        <BrowsePostList posts={posts.map(toBlogListPost)} showCovers />
      </div>
    </>
  );
}

export default async function BlogTagPage({ params }: TagPageProps) {
  const tags = getBlogTags();
  const tag = resolveTag((await params).tag, tags);

  return (
    <div className="blog-container blog-tag-browser">
      <RecordWorkingPage site="greybodygames-blog" pathname={`${blogBasePath}${tag ? blogTagHref(tag) : '/tags'}`} />
      <Link href={tag ? '/tags' : '/#posts'} className="blog-browse-action blog-browse-action-muted">
        <ArrowLeft className="site-arrow" aria-hidden="true" /> {tag ? 'All tags' : 'All posts'}
      </Link>
      <h1 className="blog-browse-title">
        {tag ? <span className="blog-tag-name">{formatBlogTag(tag)}</span> : 'Tags'}
      </h1>
      {tag ? <TaggedPosts tag={tag} tags={tags} /> : <TagIndex tags={tags} />}
    </div>
  );
}
