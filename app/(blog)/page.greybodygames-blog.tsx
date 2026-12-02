import type { Metadata } from 'next';
import { toBlogListPost } from '@/components/blog/browse-posts';
import { FeaturedPosts, LeadPost } from '@/components/blog/home-posts';
import { PostArchive } from '@/components/blog/post-archive';
import { getBlogPosts } from '@/lib/blog';
import { blogAssetUrl, blogTitle, canonicalBlogUrl } from '@/lib/blog.shared';
import { getSiteProfile } from '@/lib/profiles';
import '@/styles/greybodygames-blog/home.css';

const { description } = getSiteProfile('greybodygames-blog');
const canonical = canonicalBlogUrl();

export const metadata: Metadata = {
  alternates: { canonical },
  openGraph: {
    type: 'website',
    url: canonical,
    title: blogTitle,
    description,
    siteName: blogTitle,
    images: [{ url: blogAssetUrl('/greybody_games_logo.png'), alt: 'GreyBody Games' }],
  },
};

export default function BlogPage() {
  const posts = getBlogPosts();
  const [latest, ...earlierPosts] = posts;
  const featured = earlierPosts
    .filter(({ data }) => {
      return data.featured;
    })
    .map(toBlogListPost);

  return (
    <div className="blog-front-page">
      <h1 className={latest ? 'sr-only' : 'blog-container blog-browse-title blog-empty-heading'}>{blogTitle}</h1>
      {latest && <LeadPost post={toBlogListPost(latest)} />}
      <div className="blog-container">
        {featured.length > 0 && <FeaturedPosts posts={featured} />}
        <PostArchive posts={posts.map(toBlogListPost)} />
      </div>
    </div>
  );
}
