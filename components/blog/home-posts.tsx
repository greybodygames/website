import { ArrowDown, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { HomeVisual } from '@/components/home-visual';
import { blogBasePath } from '@/lib/blog.shared';
import { BlogCover } from './blog-cover';
import { BrowseTags, PostDate, type BlogListPost } from './browse-posts';

export function LeadPost({ post }: { post: BlogListPost }) {
  const { url, title, description, date, tags, cover } = post;

  return (
    <section aria-labelledby="blog-lead-title" className="blog-lead hero-background">
      <HomeVisual basePath={blogBasePath} className="blog-lead-art" planetClassName="blog-orbit-system" />
      <div className="blog-container blog-lead-content">
        <div className="blog-lead-copy">
          <p className="blog-browse-label">Latest post</p>
          {(date || tags.length > 0) && (
            <div className="blog-browse-meta">
              <PostDate date={date} />
              <BrowseTags tags={tags} />
            </div>
          )}
          <h2 id="blog-lead-title">
            <Link href={url}>{title}</Link>
          </h2>
          {description && <p className="blog-lead-description">{description}</p>}
          <div className="blog-lead-actions">
            <Link href={url} className="blog-browse-action">
              Read article <ArrowRight aria-hidden="true" />
            </Link>
            <a href="#posts" className="blog-browse-action blog-browse-action-muted">
              Recent posts <ArrowDown aria-hidden="true" />
            </a>
          </div>
        </div>
        {cover && <BlogCover cover={cover} className="blog-lead-cover" sizes="(max-width: 768px) 90vw, 384px" />}
      </div>
    </section>
  );
}

export function FeaturedPosts({ posts }: { posts: BlogListPost[] }) {
  return (
    <section className="blog-featured-posts" aria-labelledby="blog-featured-title">
      <h2 id="blog-featured-title" className="blog-browse-label">
        Featured posts
      </h2>
      <ul className="blog-featured-list">
        {posts.map(({ url, title, description, date, tags }) => {
          return (
            <li className="blog-featured-post" key={url}>
              {(date || tags.length > 0) && (
                <div className="blog-browse-meta">
                  <PostDate date={date} />
                  <BrowseTags tags={tags} />
                </div>
              )}
              <h3>
                <Link href={url}>{title}</Link>
              </h3>
              {description && <p>{description}</p>}
              <ArrowRight className="blog-featured-post-arrow" aria-hidden="true" />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
