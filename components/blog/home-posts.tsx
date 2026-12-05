import { ArrowDown } from 'lucide-react';
import Link from 'next/link';
import { HomeHero } from '@/components/home-hero';
import { blogBasePath } from '@/lib/blog.shared';
import { BlogCover } from './blog-cover';
import { PostMeta, type BlogListPost } from './browse-posts';

export function FeaturedPost({ post }: { post: BlogListPost }) {
  const { url, title, description, date, tags, cover } = post;

  return (
    <section aria-labelledby="blog-featured-title">
      <HomeHero basePath={blogBasePath} className="blog-lead">
        <p className="home-eyebrow blog-featured-label">Featured post</p>
        <PostMeta date={date} tags={tags} />
        <h2 id="blog-featured-title" className="blog-lead-title">
          <Link href={url} className="blog-lead-title-link">
            {title}
          </Link>
        </h2>
        {description && <p className="home-intro blog-lead-description">{description}</p>}
        <a href="#posts" className="blog-browse-action blog-browse-action-muted blog-lead-browse">
          All posts <ArrowDown className="site-arrow" aria-hidden="true" />
        </a>
      </HomeHero>
      {cover && (
        <div className="blog-container">
          <BlogCover cover={cover} className="blog-lead-cover" sizes="(max-width: 768px) calc(100vw - 40px), 672px" />
        </div>
      )}
    </section>
  );
}
