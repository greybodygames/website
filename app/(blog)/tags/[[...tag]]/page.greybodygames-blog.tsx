import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import layoutStyles from '@/components/blog/blog-layout/blog-layout.module.css';
import { BrowsePostList, postCountLabel, toBlogListPost } from '@/components/blog/browse-posts/browse-posts';
import { FramedLink } from '@/components/framed-control/framed-control';
import { RecordWorkingPage } from '@/components/record-working-page';
import { getBlogPostsForTag, getBlogTags } from '@/lib/blog';
import { blogBasePath, blogTagHref, canonicalBlogUrl, formatBlogTag } from '@/lib/blog.shared';
import motion from '@/styles/link-motion.module.css';
import styles from './page.greybodygames-blog.module.css';

type TagPageProps = { params: Promise<{ tag?: string[] }> };
type TagCounts = ReturnType<typeof getBlogTags>;

function resolveTag(segments: string[] | undefined) {
  if (!segments?.length) {
    return undefined;
  }
  const [tag] = segments;
  if (segments.length !== 1 || getBlogPostsForTag(tag).length === 0) {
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
  const tag = resolveTag((await params).tag);
  return {
    title: tag ? formatBlogTag(tag) : 'Tags',
    alternates: { canonical: canonicalBlogUrl(tag ? blogTagHref(tag) : '/tags') },
  };
}

function TagIndex({ tags }: { tags: TagCounts }) {
  if (tags.length === 0) {
    return <p className={layoutStyles.browseEmpty}>Tags appear here when posts use them.</p>;
  }

  return (
    <ul className={styles.tagIndex}>
      {tags.map(({ slug, count }) => {
        return (
          <li key={slug}>
            <Link href={blogTagHref(slug)}>
              <span className={`${styles.tagName} ${motion.obliqueLabel}`}>{formatBlogTag(slug)}</span>
              <span className={`${layoutStyles.browseCount} ${styles.count}`}>{postCountLabel(count)}</span>
              <ArrowRight className={motion.arrow} aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function TaggedPosts({ tag, tags }: { tag: string; tags: TagCounts }) {
  const posts = getBlogPostsForTag(tag);

  return (
    <>
      <nav aria-label="Tags">
        <ul className={styles.tagNav}>
          {tags.map(({ slug }) => {
            return (
              <li key={slug}>
                <FramedLink
                  href={blogTagHref(slug)}
                  className={`${styles.tagName} ${motion.obliqueLabel}`}
                  aria-current={slug === tag ? 'page' : undefined}
                >
                  {formatBlogTag(slug)}
                </FramedLink>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className={styles.results}>
        <p className={`${layoutStyles.browseCount} ${styles.count}`}>{postCountLabel(posts.length)}</p>
        <BrowsePostList posts={posts.map(toBlogListPost)} showCovers />
      </div>
    </>
  );
}

export default async function BlogTagPage({ params }: TagPageProps) {
  const tags = getBlogTags();
  const tag = resolveTag((await params).tag);

  return (
    <div className={`${layoutStyles.container} ${styles.browser}`}>
      <RecordWorkingPage site="greybodygames-blog" pathname={`${blogBasePath}${tag ? blogTagHref(tag) : '/tags'}`} />
      <Link
        href={tag ? '/tags' : '/#posts'}
        className={`${layoutStyles.browseAction} ${layoutStyles.browseActionMuted}`}
      >
        <ArrowLeft className={motion.arrow} aria-hidden="true" /> {tag ? 'All tags' : 'All posts'}
      </Link>
      <h1 className={layoutStyles.browseTitle}>
        {tag ? <span className={styles.tagName}>{formatBlogTag(tag)}</span> : 'Tags'}
      </h1>
      {tag ? <TaggedPosts tag={tag} tags={tags} /> : <TagIndex tags={tags} />}
    </div>
  );
}
