import { ArrowDown } from 'lucide-react';
import Link from 'next/link';
import { BlogCover } from '@/components/blog/blog-cover/blog-cover';
import layoutStyles from '@/components/blog/blog-layout/blog-layout.module.css';
import type { BlogListPost } from '@/components/blog/browse-posts/browse-posts';
import { PostMeta } from '@/components/blog/post-meta/post-meta';
import { HomeHero } from '@/components/home-hero/home-hero';
import { ObliqueText } from '@/components/oblique-text';
import { blogBasePath } from '@/lib/blog.shared';
import motionStyles from '@/styles/link-motion.module.css';
import typographyStyles from '@/styles/typography.module.css';
import styles from './home-posts.module.css';

export function FeaturedPost({ post }: { post: BlogListPost }) {
  const { url, title, description, date, tags, cover } = post;

  return (
    <section aria-labelledby="blog-featured-title" className={styles.featured}>
      <HomeHero basePath={blogBasePath} className={styles.lead}>
        <p className={`${typographyStyles.eyebrow} text-fd-muted-foreground`} data-featured-label>
          Featured post
        </p>
        <PostMeta date={date} tags={tags} className={styles.meta} />
        <h2 id="blog-featured-title" className={`${styles.title} font-bold wrap-anywhere text-balance uppercase`}>
          <Link href={url}>
            <ObliqueText>{title}</ObliqueText>
          </Link>
        </h2>
        {description && (
          <p className={`${typographyStyles.intro} ${styles.description} text-xl/normal wrap-anywhere`}>
            {description}
          </p>
        )}
        <a
          href="#posts"
          className={`${layoutStyles.browseAction} ${styles.browse} w-fit min-h-11 items-center gap-2 font-normal text-fd-muted-foreground`}
        >
          All posts <ArrowDown className={motionStyles.arrow} aria-hidden="true" />
        </a>
      </HomeHero>
      {cover && (
        <div className={`${styles.coverFrame} mx-auto`}>
          <BlogCover cover={cover} className={`${styles.cover} mb-6`} />
        </div>
      )}
    </section>
  );
}
