import { ArrowDown } from 'lucide-react';
import Link from 'next/link';
import { BlogCover } from '@/components/blog/blog-cover/blog-cover';
import layoutStyles from '@/components/blog/blog-layout/blog-layout.module.css';
import type { BlogListPost } from '@/components/blog/browse-posts/browse-posts';
import { PostMeta } from '@/components/blog/post-meta/post-meta';
import { HomeHero } from '@/components/home-hero/home-hero';
import { blogBasePath } from '@/lib/blog.shared';
import motionStyles from '@/styles/link-motion.module.css';
import typographyStyles from '@/styles/typography.module.css';
import styles from './home-posts.module.css';

export function FeaturedPost({ post }: { post: BlogListPost }) {
  const { url, title, description, date, tags, cover } = post;

  return (
    <section aria-labelledby="blog-featured-title">
      <HomeHero basePath={blogBasePath} className={styles.lead}>
        <p className={`${typographyStyles.eyebrow} ${styles.label}`}>Featured post</p>
        <PostMeta date={date} tags={tags} className={styles.meta} />
        <h2 id="blog-featured-title" className={styles.title}>
          <Link href={url} className={motionStyles.obliqueLabel}>
            {title}
          </Link>
        </h2>
        {description && <p className={`${typographyStyles.intro} ${styles.description}`}>{description}</p>}
        <a href="#posts" className={`${layoutStyles.browseAction} ${layoutStyles.browseActionMuted} ${styles.browse}`}>
          All posts <ArrowDown className={motionStyles.arrow} aria-hidden="true" />
        </a>
      </HomeHero>
      {cover && (
        <div className={styles.coverFrame}>
          <BlogCover cover={cover} className={styles.cover} />
        </div>
      )}
    </section>
  );
}
