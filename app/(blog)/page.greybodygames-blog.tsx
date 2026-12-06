import type { Metadata } from 'next';
import { toBlogListPost } from '@/components/blog/browse-posts/browse-posts';
import { BlogHomeFrame } from '@/components/blog/home-frame/home-frame';
import { FeaturedPost } from '@/components/blog/home-posts/home-posts';
import { PostArchive } from '@/components/blog/post-archive/post-archive';
import { BlogScrollControl } from '@/components/blog/scroll-control/scroll-control';
import { RecordWorkingPage } from '@/components/record-working-page';
import { ProjectSiteLinks } from '@/components/site-brand-link/site-brand-link';
import { getBlogPosts } from '@/lib/blog';
import { blogAssetUrl, blogBasePath, blogTitle, canonicalBlogUrl } from '@/lib/blog.shared';
import { getSiteProfile } from '@/lib/profiles';
import styles from './page.greybodygames-blog.module.css';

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
  const opening = featured ? (
    <FeaturedPost post={toBlogListPost(featured)} />
  ) : (
    <div className={`${styles.masthead} mx-auto pb-8`}>
      <ProjectSiteLinks basePath={blogBasePath} />
    </div>
  );

  return (
    <>
      <RecordWorkingPage site="greybodygames-blog" pathname={blogBasePath} />
      <h1 className="sr-only">{blogTitle}</h1>
      <BlogHomeFrame opening={opening} hasFeatured={featured !== undefined}>
        <PostArchive posts={posts.map(toBlogListPost)} />
      </BlogHomeFrame>
      <BlogScrollControl target="posts" label="Scroll to posts" />
    </>
  );
}
