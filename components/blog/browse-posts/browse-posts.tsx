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
    <ol className={appearance === 'archive' ? `${styles.list} ${styles.archive}` : styles.list}>
      {posts.map(({ url, title, description, date, tags, cover }) => {
        return (
          <li className={styles.row} key={url} data-blog-post-row>
            <div className={styles.content}>
              {showCovers && cover && <BlogCover cover={cover} className={styles.cover} />}
              <div className={styles.copy}>
                <div>
                  <PostMeta date={date} tags={tags} className={styles.meta} />
                  <Link href={url} className={`${styles.title} ${motionStyles.obliqueLabel}`}>
                    {title}
                  </Link>
                </div>
                {description && <p className={styles.description}>{description}</p>}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
