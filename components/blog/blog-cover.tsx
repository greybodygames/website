import Image from 'next/image';
import { blogAssetUrl } from '@/lib/blog.shared';

export function BlogCover({
  cover,
  className,
  sizes,
}: {
  cover: { src: string; alt: string };
  className: string;
  sizes: string;
}) {
  return (
    <div className={className}>
      <Image src={blogAssetUrl(cover.src)} alt={cover.alt} fill sizes={sizes} />
    </div>
  );
}
