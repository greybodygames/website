import { DirectionalArrow } from '@/components/directional-arrow/directional-arrow';
import { FramedLink, type FramedLinkProps } from '@/components/framed-control/framed-control';
import styles from './framed-arrow-link.module.css';

type FramedArrowLinkProps = FramedLinkProps & {
  direction?: 'diagonal' | 'back';
};

export function FramedArrowLink({ direction = 'diagonal', className, children, ...props }: FramedArrowLinkProps) {
  const isBack = direction === 'back';
  const arrow = <DirectionalArrow direction={direction} className={styles.arrowSlot} />;

  return (
    <FramedLink {...props} className={className ? styles.link + ' ' + className : styles.link}>
      {isBack && arrow}
      {children}
      {!isBack && arrow}
    </FramedLink>
  );
}
