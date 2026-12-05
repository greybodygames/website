import Image from 'next/image';
import { blogAssetUrl } from '@/lib/blog.shared';
import styles from './blog-cover.module.css';

export function BlogCover({ cover, className }: { cover: { src: string; alt: string }; className: string }) {
  return (
    <div className={`${styles.cover} ${className}`}>
      <Image src={blogAssetUrl(cover.src)} alt={cover.alt} fill />
    </div>
  );
}
