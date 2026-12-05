import Link from 'next/link';
import { blogTagHref, formatBlogDate, formatBlogTag } from '@/lib/blog.shared';
import motionStyles from '@/styles/link-motion.module.css';
import styles from './post-meta.module.css';

export function BrowseTags({ tags }: { tags: readonly string[] }) {
  if (tags.length === 0) {
    return null;
  }

  return (
    <ul className={styles.tags} aria-label="Tags" data-blog-tags>
      {tags.map((tag) => {
        return (
          <li key={tag}>
            <Link href={blogTagHref(tag)} className={`${styles.tag} ${motionStyles.obliqueLabel}`} data-blog-tag>
              {formatBlogTag(tag)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function PostDate({ date }: { date?: string }) {
  return date ? (
    <time dateTime={date} className={styles.date} data-blog-post-date>
      {formatBlogDate(date)}
    </time>
  ) : null;
}

export function PostMeta({ date, tags, className }: { date?: string; tags: readonly string[]; className?: string }) {
  if (!date && tags.length === 0) {
    return null;
  }

  return (
    <div className={className ? `${styles.meta} ${className}` : styles.meta} data-blog-post-meta>
      <PostDate date={date} />
      <BrowseTags tags={tags} />
    </div>
  );
}
