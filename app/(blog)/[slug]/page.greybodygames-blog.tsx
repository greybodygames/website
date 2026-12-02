import defaultMdxComponents, { createRelativeLink } from 'fumadocs-ui/mdx';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ComponentProps } from 'react';
import { BlogCover } from '@/components/blog/blog-cover';
import { PostContents } from '@/components/blog/post-contents';
import { getMDXComponents } from '@/components/mdx';
import { blog, getBlogPostSlugs, getBlogPosts, type BlogPost } from '@/lib/blog';
import {
  blogAssetUrl,
  blogBasePath,
  blogTagHref,
  blogTitle,
  canonicalBlogUrl,
  formatBlogDate,
  formatBlogTag,
  getPageImageUrl,
} from '@/lib/blog.shared';
import { getSiteProfile } from '@/lib/profiles';
import '@/styles/greybodygames-blog/article.css';

type PostPageProps = { params: Promise<{ slug: string }> };

const studioUrl = getSiteProfile('greybodygames').url;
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

  return (
    <aside className="blog-post-details" aria-labelledby="blog-post-details-title">
      <h2 id="blog-post-details-title">Post details</h2>
      <a className="blog-post-studio" href={studioUrl}>
        <Image src={blogAssetUrl('/greybody_games_logo.png')} width={44} height={44} alt="" />
        GreyBody Games
      </a>
      {hasDetails && (
        <dl>
          {author && (
            <div>
              <dt className="max-lg:sr-only">Author</dt>
              <dd>
                <span className="blog-post-byline-prefix" aria-hidden>
                  By{' '}
                </span>
                {author}
              </dd>
            </div>
          )}
          {date && (
            <div>
              <dt className="max-lg:sr-only">Published</dt>
              <dd>
                <time dateTime={date}>{formatBlogDate(date)}</time>
              </dd>
            </div>
          )}
          {tags.length > 0 && (
            <div>
              <dt className="max-lg:sr-only">{tags.length === 1 ? 'Tag' : 'Tags'}</dt>
              <dd className="blog-post-tags">
                {tags.map((tag) => {
                  return (
                    <Link href={blogTagHref(tag)} key={tag}>
                      {formatBlogTag(tag)}
                    </Link>
                  );
                })}
              </dd>
            </div>
          )}
        </dl>
      )}
    </aside>
  );
}

function AdjacentPosts({ earlier, later }: { earlier: BlogPost | undefined; later: BlogPost | undefined }) {
  if (!earlier && !later) {
    return null;
  }

  return (
    <nav className="blog-post-neighbors" aria-label="Adjacent posts">
      {earlier && (
        <Link href={earlier.url} rel="prev" className="blog-post-neighbor">
          <ArrowLeft size={16} aria-hidden />
          <span>
            <span>Earlier post</span>
            <strong>{earlier.data.title}</strong>
          </span>
        </Link>
      )}
      {later && (
        <Link href={later.url} rel="next" className="blog-post-neighbor blog-post-neighbor-later">
          <ArrowRight size={16} aria-hidden />
          <span>
            <span>Later post</span>
            <strong>{later.data.title}</strong>
          </span>
        </Link>
      )}
    </nav>
  );
}

export default async function PostPage({ params }: PostPageProps) {
  const post = await getPost(params);
  const { title, description, author, date, tags, cover, toc, body: MDX } = post.data;
  const posts = getBlogPosts();
  const position = posts.findIndex(({ url }) => {
    return url === post.url;
  });

  return (
    <div className="blog-container blog-post">
      <Link href="/#posts" className="blog-post-back">
        <ArrowLeft size={16} aria-hidden />
        All posts
      </Link>
      <article className="blog-post-grid" aria-labelledby="blog-post-title">
        <header className="blog-post-header">
          <h1 id="blog-post-title">{title}</h1>
          {description && <p>{description}</p>}
        </header>
        <PostDetails author={author} date={date} tags={tags} />
        {cover && (
          <BlogCover
            cover={cover}
            className="blog-post-cover"
            sizes="(min-width: 77.5rem) 768px, (min-width: 64rem) calc(100vw - 472px), calc(100vw - 40px)"
          />
        )}
        {toc.length > 1 && <PostContents toc={toc} />}
        <div className="blog-post-copy prose">
          <MDX components={getMDXComponents({ a: createRelativeLink(blog, post, BlogMdxLink) })} />
        </div>
        <AdjacentPosts earlier={posts[position + 1]} later={posts[position - 1]} />
      </article>
    </div>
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
