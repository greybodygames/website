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
            <Link href={blogTagHref(tag)} className="blog-tag-name">
              {formatBlogTag(tag)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function PostDate({ date }: { date: BlogListPost['date'] }) {
  return date ? (
    <time dateTime={date} className="blog-post-date">
      {formatBlogDate(date)}
    </time>
  ) : null;
}

export function PostMeta({ date, tags }: Pick<BlogListPost, 'date' | 'tags'>) {
  if (!date && tags.length === 0) {
    return null;
  }

  return (
    <div className="blog-browse-meta">
      <PostDate date={date} />
      <BrowseTags tags={tags} />
    </div>
  );
}

export function BrowsePostList({ posts, showCovers = false }: { posts: BlogListPost[]; showCovers?: boolean }) {
  return (
    <ol className="blog-post-list">
      {posts.map(({ url, title, description, date, tags, cover }) => {
        return (
          <li className="blog-post-row" key={url}>
            <div className="blog-post-row-content">
              {showCovers && cover && <BlogCover cover={cover} className="blog-post-row-cover" sizes="8rem" />}
              <div className="blog-post-row-copy">
                <div className="blog-post-row-heading">
                  <PostMeta date={date} tags={tags} />
                  <Link href={url} className="blog-post-row-title">
                    {title}
                  </Link>
                </div>
                {description && <p className="blog-post-row-description">{description}</p>}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
