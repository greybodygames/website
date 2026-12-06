import defaultMdxComponents, { createRelativeLink } from 'fumadocs-ui/mdx';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { ComponentProps } from 'react';
import { BlogCover } from '@/components/blog/blog-cover/blog-cover';
import { BlogContentFrame } from '@/components/blog/content-frame/content-frame';
import { BrowseTags, PostDate } from '@/components/blog/post-meta/post-meta';
import { PostContents } from '@/components/blog/post-contents/post-contents';
import { BlogScrollControl } from '@/components/blog/scroll-control/scroll-control';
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
    <aside
      className={`${styles.details} hidden min-w-0 lg:sticky lg:block lg:pt-3`}
      aria-labelledby="blog-post-details-title"
    >
      <h2 id="blog-post-details-title" className="hidden uppercase lg:block lg:text-fd-muted-foreground">
        Post details
      </h2>
      <a
        className={`${styles.greybodygamesLink} mt-3 hidden w-fit flex-col gap-1.5 font-bold lg:flex`}
        href={greyBodyGamesUrl}
      >
        <Image src={blogAssetUrl('/greybody_games_logo.png')} width={44} height={44} alt="" />
        {greyBodyGamesName}
      </a>
      {hasDetails && (
        <dl className="flex flex-wrap items-baseline wrap-anywhere lg:grid">
          {author && (
            <div className={isSiteAuthor ? 'lg:hidden' : undefined} data-site-byline={isSiteAuthor || undefined}>
              <dt className="max-lg:sr-only">Author</dt>
              <dd>
                <span className="lg:hidden" aria-hidden>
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

  return <SiteNavigation label="Adjacent posts" links={links} appearance="adjacent" className={styles.neighbors} />;
}

export default async function PostPage({ params }: PostPageProps) {
  const post = await getPost(params);
  const { title, description, author, date, tags, cover, toc, body: MDX } = post.data;
  const { earlier, later } = getBlogPostNeighbors(post.url);

  return (
    <>
      <BlogContentFrame className={styles.post} data-blog-post>
        <RecordWorkingPage site="greybodygames-blog" pathname={`${blogBasePath}${post.url}`} />
        <article className={`${styles.postGrid} grid flex-1 items-start`} aria-labelledby="blog-post-title">
          <header className={`${styles.header} lg:text-center`}>
            <h1 id="blog-post-title" className="font-bold wrap-anywhere text-balance uppercase">
              {title}
            </h1>
            {description && <p className="mt-3 text-fd-muted-foreground lg:mx-auto lg:mt-3.5">{description}</p>}
          </header>
          <PostDetails author={author} date={date} tags={tags} />
          {cover && <BlogCover cover={cover} className={`${styles.cover} mt-4 lg:mt-6 lg:mb-3`} />}
          {toc.length > 1 && <PostContents toc={toc} />}
          <div id="blog-post-copy" className={`${styles.copy} prose min-w-0 max-w-none wrap-anywhere`}>
            <MDX components={getMDXComponents({ a: createRelativeLink(blog, post, BlogMdxLink) })} />
          </div>
          <AdjacentPosts earlier={earlier} later={later} />
        </article>
      </BlogContentFrame>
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
