import type { Metadata } from 'next';
import { toBlogListPost } from '@/components/blog/browse-posts';
import { BlogHomeFrame } from '@/components/blog/home-frame';
import { FeaturedPost } from '@/components/blog/home-posts';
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
  const featured = posts.find(({ data }) => {
    return data.featured;
  });

  return (
    <>
      <h1 className="sr-only">{blogTitle}</h1>
      <BlogHomeFrame featured={featured ? <FeaturedPost post={toBlogListPost(featured)} /> : null}>
        <PostArchive posts={posts.map(toBlogListPost)} />
      </BlogHomeFrame>
    </>
  );
}
