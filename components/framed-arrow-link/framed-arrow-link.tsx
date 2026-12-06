import { DirectionalArrow } from '@/components/directional-arrow/directional-arrow';
import { FramedLink, type FramedLinkProps } from '@/components/framed-control/framed-control';
import styles from './framed-arrow-link.module.css';

type FramedArrowLinkProps = FramedLinkProps & {
  direction?: 'diagonal' | 'back';
};

export function FramedArrowLink({ direction = 'diagonal', className, children, ...props }: FramedArrowLinkProps) {
  const isBack = direction === 'back';
  const arrow = (
    <DirectionalArrow direction={direction} className={styles.arrowSlot + ' inline-grid place-items-center'} />
  );

  return (
    <FramedLink
      {...props}
      className={['flex max-w-full items-center justify-between no-underline', styles.link, className]
        .filter(Boolean)
        .join(' ')}
    >
      {isBack && arrow}
      {children}
      {!isBack && arrow}
    </FramedLink>
  );
}
