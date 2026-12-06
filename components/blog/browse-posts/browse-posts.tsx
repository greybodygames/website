import Link from 'next/link';
import { BlogCover } from '@/components/blog/blog-cover/blog-cover';
import { PostMeta } from '@/components/blog/post-meta/post-meta';
import type { BlogPost } from '@/lib/blog';
import motionStyles from '@/styles/link-motion.module.css';
import styles from './browse-posts.module.css';

export type BlogListPost = Pick<BlogPost['data'], 'title' | 'description' | 'date' | 'tags' | 'cover'> & {
  url: string;
};

export function toBlogListPost({ url, data: { title, description, date, tags, cover } }: BlogPost): BlogListPost {
  return { url, title, description, date, tags, cover };
}

export function postCountLabel(count: number) {
  return `${count} ${count === 1 ? 'post' : 'posts'}`;
}

export function BrowsePostList({
  posts,
  showCovers = false,
  appearance,
}: {
  posts: readonly BlogListPost[];
  showCovers?: boolean;
  appearance?: 'archive';
}) {
  return (
    <ol className={`${styles.list} border-t border-fd-border ${appearance === 'archive' ? styles.archive : ''}`}>
      {posts.map(({ url, title, description, date, tags, cover }) => {
        return (
          <li
            className={`${styles.row} relative grid items-center border-b border-fd-border hover:bg-fd-card`}
            key={url}
            data-blog-post-row
          >
            <div className="flex min-w-0 items-start gap-3.5">
              {showCovers && cover && <BlogCover cover={cover} className={`${styles.cover} flex-none`} />}
              <div className={`${styles.copy} min-w-0 flex-1 wrap-anywhere`}>
                <div>
                  <PostMeta date={date} tags={tags} className="mb-1.5" />
                  <Link
                    href={url}
                    className={`${styles.title} ${motionStyles.obliqueLabel} block font-bold uppercase no-underline`}
                  >
                    {title}
                  </Link>
                </div>
                {description && <p className={`${styles.description} mt-1 text-fd-muted-foreground`}>{description}</p>}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
