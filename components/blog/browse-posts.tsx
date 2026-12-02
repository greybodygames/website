import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { BlogPost } from '@/lib/blog';
import { blogTagHref, formatBlogDate, formatBlogTag } from '@/lib/blog.shared';
import { BlogCover } from './blog-cover';
import '@/styles/greybodygames-blog/browse-posts.css';

export type BlogListPost = Pick<BlogPost['data'], 'title' | 'description' | 'date' | 'tags' | 'cover'> & {
  url: string;
};

export function toBlogListPost({ url, data: { title, description, date, tags, cover } }: BlogPost): BlogListPost {
  return { url, title, description, date, tags, cover };
}

export function postCountLabel(count: number) {
  return `${count} ${count === 1 ? 'post' : 'posts'}`;
}

export function BrowseTags({ tags }: { tags: BlogListPost['tags'] }) {
  if (tags.length === 0) {
    return null;
  }

  return (
    <ul className="blog-browse-tags" aria-label="Tags">
      {tags.map((tag) => {
        return (
          <li key={tag}>
            <Link href={blogTagHref(tag)}>{formatBlogTag(tag)}</Link>
          </li>
        );
      })}
    </ul>
  );
}

export function PostDate({ date }: { date: BlogListPost['date'] }) {
  return date ? <time dateTime={date}>{formatBlogDate(date)}</time> : null;
}

export function BrowsePostList({ posts, showCovers = false }: { posts: BlogListPost[]; showCovers?: boolean }) {
  return (
    <ol className="blog-post-list">
      {posts.map(({ url, title, description, date, tags, cover }) => {
        return (
          <li className="blog-post-row" key={url}>
            {date && (
              <span className="blog-post-row-date">
                <PostDate date={date} />
              </span>
            )}
            <div className="blog-post-row-content">
              {showCovers && cover && <BlogCover cover={cover} className="blog-post-row-cover" sizes="8rem" />}
              <div className="blog-post-row-copy">
                <Link href={url} className="blog-post-row-title">
                  {title}
                </Link>
                {description && <p>{description}</p>}
              </div>
            </div>
            <BrowseTags tags={tags} />
            <ArrowRight aria-hidden="true" className="blog-post-row-arrow" />
          </li>
        );
      })}
    </ol>
  );
}
