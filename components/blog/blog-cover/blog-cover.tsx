import Image from 'next/image';
import { blogAssetUrl } from '@/lib/blog.shared';

export function BlogCover({ cover, className }: { cover: { src: string; alt: string }; className: string }) {
  return (
    <div className={`relative overflow-clip bg-fd-card ${className}`}>
      <Image src={blogAssetUrl(cover.src)} alt={cover.alt} className="object-cover" fill />
    </div>
  );
}
