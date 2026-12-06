import styles from '@/styles/link-motion.module.css';

export function ObliqueText({ children }: { children: string }) {
  // Skew individual words so wrapped lines keep their alignment.
  return children.split(/(\s+)/).map((part, index) => {
    return part.trim() ? (
      <span key={index} className={styles.obliqueLabel}>
        {part}
      </span>
    ) : (
      part
    );
  });
}
