import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import layoutStyles from '@/components/blog/blog-layout/blog-layout.module.css';
import { BrowsePostList, postCountLabel, toBlogListPost } from '@/components/blog/browse-posts/browse-posts';
import { BlogContentFrame } from '@/components/blog/content-frame/content-frame';
import { FramedArrowLink } from '@/components/framed-arrow-link/framed-arrow-link';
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

function TagLinks({ tags, currentTag }: { tags: TagCounts; currentTag?: string }) {
  if (tags.length === 0) {
    return (
      <p className={`${layoutStyles.browseEmpty} text-fd-muted-foreground`}>Tags appear here when posts use them.</p>
    );
  }

  return (
    <nav aria-label="Blog tags">
      <ul className="flex flex-wrap gap-3">
        {tags.map(({ slug, count }) => {
          return (
            <li className="min-w-0 max-w-full" key={slug}>
              <FramedArrowLink
                href={blogTagHref(slug)}
                className={`${styles.tagLink} gap-4`}
                aria-current={slug === currentTag ? 'page' : undefined}
              >
                <span className="flex min-w-0 flex-col gap-1 leading-tight">
                  <span className={`${motion.obliqueLabel} text-lg font-bold wrap-anywhere uppercase`}>
                    {formatBlogTag(slug)}
                  </span>
                  <span className="text-sm text-fd-muted-foreground uppercase dark:text-(color:--greybodygames-dark-secondary-foreground)">
                    {postCountLabel(count)}
                  </span>
                </span>
              </FramedArrowLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function TaggedPosts({ tag }: { tag: string }) {
  const posts = getBlogPostsForTag(tag);

  return (
    <div className={`${styles.results} mt-6`}>
      <p className={`${layoutStyles.browseCount} mb-3.5 text-fd-muted-foreground uppercase`}>
        {postCountLabel(posts.length)}
      </p>
      <BrowsePostList posts={posts.map(toBlogListPost)} showCovers />
    </div>
  );
}

export default async function BlogTagPage({ params }: TagPageProps) {
  const tags = getBlogTags();
  const tag = resolveTag((await params).tag);

  return (
    <BlogContentFrame className={styles.browser} backTo={tag ? 'tags' : 'posts'}>
      <RecordWorkingPage site="greybodygames-blog" pathname={`${blogBasePath}${tag ? blogTagHref(tag) : '/tags'}`} />
      <h1 className={`${layoutStyles.browseTitle} mb-5 font-bold wrap-anywhere uppercase lg:mb-6`}>
        {tag ? formatBlogTag(tag) : 'Tags'}
      </h1>
      <TagLinks tags={tags} currentTag={tag} />
      {tag && <TaggedPosts tag={tag} />}
    </BlogContentFrame>
  );
}
