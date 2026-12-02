import { ArrowDown, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { PlanetarySystem } from '@/components/planetary-system';
import { blogBasePath } from '@/lib/blog.shared';
import { BlogCover } from './blog-cover';
import { BrowseTags, PostDate, type BlogListPost } from './browse-posts';

export function FeaturedPost({ post }: { post: BlogListPost }) {
  const { url, title, description, date, tags, cover } = post;

  return (
    <section aria-labelledby="blog-featured-title">
      <div className="blog-lead">
        <div className="blog-container blog-lead-details">
          <div className="blog-lead-copy">
            <p className="home-eyebrow blog-featured-label">Featured post</p>
            {(date || tags.length > 0) && (
              <div className="blog-browse-meta">
                <PostDate date={date} />
                <BrowseTags tags={tags} />
              </div>
            )}
          </div>
        </div>
        <div className="blog-container blog-lead-heading">
          <h2 id="blog-featured-title" className="blog-lead-copy">
            <Link href={url}>{title}</Link>
          </h2>
        </div>
        <div className="blog-container blog-lead-summary">
          <div className="blog-lead-copy">
            {description && <p className="home-intro blog-lead-description">{description}</p>}
            <div className="blog-lead-actions">
              <Link href={url} className="blog-browse-action">
                Read article <ArrowRight aria-hidden="true" />
              </Link>
              <a href="#posts" className="blog-browse-action blog-browse-action-muted blog-lead-browse">
                All posts <ArrowDown aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
        <div className="blog-lead-orbit" aria-hidden="true">
          <PlanetarySystem basePath={blogBasePath} className="blog-orbit-system" />
        </div>
      </div>
      {cover && (
        <div className="blog-container">
          <BlogCover
            cover={cover}
            className="blog-lead-copy blog-lead-cover"
            sizes="(max-width: 768px) calc(100vw - 40px), 672px"
          />
        </div>
      )}
    </section>
  );
}
