import styled from 'styled-components';
import { useHorizontalDragScroll } from '../../hooks/useHorizontalDragScroll';

export const HorizontalScrollInner = styled.div`
  display: flex;
  flex-wrap: nowrap;
  overflow-x: auto;
  /* Else a pixel of overflow makes the row take vertical swipes from the page. */
  overflow-y: hidden;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  /* pan-y too, or a swipe that starts here could not scroll the page. */
  touch-action: pan-x pan-y;
  max-width: 100%;
  min-width: 0;
  cursor: grab;

  &:active {
    cursor: grabbing;
  }

  &::-webkit-scrollbar {
    display: none;
  }
`;

export function HorizontalScrollArea({ as: Component = HorizontalScrollInner, children, ...rest }) {
  const { ref, handlers } = useHorizontalDragScroll();

  return (
    <Component ref={ref} {...handlers} {...rest}>
      {children}
    </Component>
  );
}
