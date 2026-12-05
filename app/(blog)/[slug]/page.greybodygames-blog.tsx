import defaultMdxComponents, { createRelativeLink } from 'fumadocs-ui/mdx';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { ComponentProps } from 'react';
import { BlogCover } from '@/components/blog/blog-cover/blog-cover';
import layoutStyles from '@/components/blog/blog-layout/blog-layout.module.css';
import { BrowseTags, PostDate } from '@/components/blog/post-meta/post-meta';
import { PostContents } from '@/components/blog/post-contents/post-contents';
import { BlogScrollControl } from '@/components/blog/scroll-control/scroll-control';
import { FramedArrowLink } from '@/components/framed-arrow-link/framed-arrow-link';
import { getMDXComponents } from '@/components/mdx';
import { RecordWorkingPage } from '@/components/record-working-page';
import { SiteNavigation, type SiteNavigationLink } from '@/components/site-navigation/site-navigation';
import { blog, getBlogPostNeighbors, getBlogPostSlugs, type BlogPost } from '@/lib/blog';
import {
  blogAssetUrl,
  blogBasePath,
  blogTitle,
  canonicalBlogUrl,
  formatBlogTag,
  getPageImageUrl,
} from '@/lib/blog.shared';
import { getSiteProfile } from '@/lib/profiles';
import motion from '@/styles/link-motion.module.css';
import styles from './page.greybodygames-blog.module.css';

type PostPageProps = { params: Promise<{ slug: string }> };

const { name: greyBodyGamesName, url: greyBodyGamesUrl } = getSiteProfile('greybodygames');
const blogOrigin = new URL(canonicalBlogUrl()).origin;
const MdxLink = defaultMdxComponents.a;

function BlogMdxLink({ href, ...props }: ComponentProps<typeof MdxLink>) {
  const url = href ? URL.parse(href) : null;
  if (url?.origin === blogOrigin && !url.username && !url.password) {
    if (url.pathname === blogBasePath || url.pathname.startsWith(`${blogBasePath}/`)) {
      const path = url.pathname.slice(blogBasePath.length);
      if (!path.startsWith('//')) {
        href = `${path || '/'}${url.search}${url.hash}`;
      }
    }
  }

  return <MdxLink href={href} {...props} />;
}

async function getPost(params: PostPageProps['params']) {
  const { slug } = await params;
  const post = blog.getPage([slug]);
  if (!post) {
    notFound();
  }
  return post;
}

function PostDetails({ author, date, tags }: Pick<BlogPost['data'], 'author' | 'date' | 'tags'>) {
  const hasDetails = author || date || tags.length > 0;
  const isSiteAuthor = author?.trim().toLowerCase() === greyBodyGamesName.toLowerCase();

  return (
    <aside className={styles.details} aria-labelledby="blog-post-details-title">
      <h2 id="blog-post-details-title">Post details</h2>
      <a className={styles.greybodygamesLink} href={greyBodyGamesUrl}>
        <Image src={blogAssetUrl('/greybody_games_logo.png')} width={44} height={44} alt="" />
        {greyBodyGamesName}
      </a>
      {hasDetails && (
        <dl>
          {author && (
            <div className={isSiteAuthor ? styles.siteByline : undefined}>
              <dt className="max-lg:sr-only">Author</dt>
              <dd>
                <span className={styles.bylinePrefix} aria-hidden>
                  By{' '}
                </span>
                <strong>{author}</strong>
              </dd>
            </div>
          )}
          {date && (
            <div>
              <dt className="max-lg:sr-only">Published</dt>
              <dd>
                <PostDate date={date} />
              </dd>
            </div>
          )}
          {tags.length > 0 && (
            <div>
              <dt className="max-lg:sr-only">{tags.length === 1 ? 'Tag' : 'Tags'}</dt>
              <dd>
                <BrowseTags tags={tags} />
              </dd>
            </div>
          )}
        </dl>
      )}
    </aside>
  );
}

function AdjacentPosts({ earlier, later }: { earlier: BlogPost | undefined; later: BlogPost | undefined }) {
  const links: SiteNavigationLink[] = [];
  if (earlier) {
    links.push({ href: earlier.url, label: earlier.data.title, index: 'Earlier post', rel: 'prev', arrow: 'back' });
  }
  if (later) {
    links.push({ href: later.url, label: later.data.title, index: 'Later post', rel: 'next' });
  }
  if (links.length === 0) {
    return null;
  }

  return <SiteNavigation label="Adjacent posts" links={links} className={styles.neighbors} />;
}

export default async function PostPage({ params }: PostPageProps) {
  const post = await getPost(params);
  const { title, description, author, date, tags, cover, toc, body: MDX } = post.data;
  const { earlier, later } = getBlogPostNeighbors(post.url);

  return (
    <>
      <div className={`${layoutStyles.container} ${styles.post}`} data-blog-post>
        <RecordWorkingPage site="greybodygames-blog" pathname={`${blogBasePath}${post.url}`} />
        <FramedArrowLink href="/#posts" direction="back" className={styles.back}>
          <span className={styles.backLabel + ' ' + motion.slantedLabel}>All posts</span>
        </FramedArrowLink>
        <article className={styles.postGrid} aria-labelledby="blog-post-title">
          <header className={styles.header}>
            <h1 id="blog-post-title">{title}</h1>
            {description && <p>{description}</p>}
          </header>
          <PostDetails author={author} date={date} tags={tags} />
          {cover && <BlogCover cover={cover} className={styles.cover} />}
          {toc.length > 1 && <PostContents toc={toc} />}
          <div id="blog-post-copy" className={`${styles.copy} prose`}>
            <MDX components={getMDXComponents({ a: createRelativeLink(blog, post, BlogMdxLink) })} />
          </div>
          <AdjacentPosts earlier={earlier} later={later} />
        </article>
      </div>
      <BlogScrollControl target="blog-post-copy" label="Scroll to article" />
    </>
  );
}

export function generateStaticParams() {
  return getBlogPostSlugs().map(([slug]) => {
    return { slug };
  });
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const post = await getPost(params);
  const { title, description, author, date, tags, cover } = post.data;
  const canonical = canonicalBlogUrl(post.url);
  const image = cover
    ? { url: new URL(blogAssetUrl(cover.src), canonical), alt: cover.alt }
    : { url: new URL(getPageImageUrl(post).url, canonical), alt: title };

  return {
    title,
    description,
    authors: author ? [{ name: author }] : undefined,
    alternates: { canonical },
    openGraph: {
      type: 'article',
      url: canonical,
      title,
      description,
      siteName: blogTitle,
      publishedTime: date ? new Date(date).toISOString() : undefined,
      authors: author ? [author] : undefined,
      tags: tags.map(formatBlogTag),
      images: [image],
    },
  };
}
