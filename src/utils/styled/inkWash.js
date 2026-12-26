import { css } from 'styled-components';

/**
 * Faint ink painting behind a card's content, in the lower right by default.
 * The image is only a mask over the text colour, so one file suits both themes.
 * The card must have its own background; children need no z-index.
 */
export const inkWash = (name, { size = 'auto 100%', position = 'right bottom', opacity = 0.08 } = {}) => css`
  position: relative;
  isolation: isolate;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    pointer-events: none;
    background: var(--text-color);
    opacity: ${opacity};
    mask: url('/art/${name}.webp') ${position} / ${size} no-repeat;
  }
`;
