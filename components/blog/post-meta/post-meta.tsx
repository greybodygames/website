import Link from 'next/link';
import { blogTagHref, formatBlogDate, formatBlogTag } from '@/lib/blog.shared';
import motionStyles from '@/styles/link-motion.module.css';
import styles from './post-meta.module.css';

export function BrowseTags({ tags }: { tags: readonly string[] }) {
  if (tags.length === 0) {
    return null;
  }

  return (
    <ul
      className={`${styles.tags} flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-1`}
      aria-label="Tags"
      data-blog-tags
    >
      {tags.map((tag) => {
        return (
          <li className="flex min-w-0 gap-1.5 wrap-anywhere" key={tag}>
            <Link
              href={blogTagHref(tag)}
              className={`${motionStyles.obliqueLabel} relative z-1 min-w-0 uppercase`}
              data-blog-tag
            >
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
    <time dateTime={date} className="uppercase" data-blog-post-date>
      {formatBlogDate(date)}
    </time>
  ) : null;
}

export function PostMeta({ date, tags, className }: { date?: string; tags: readonly string[]; className?: string }) {
  if (!date && tags.length === 0) {
    return null;
  }

  return (
    <div
      className={`${styles.meta} flex flex-wrap items-baseline text-fd-muted-foreground ${className ?? ''}`}
      data-blog-post-meta
    >
      <PostDate date={date} />
      <BrowseTags tags={tags} />
    </div>
  );
}
