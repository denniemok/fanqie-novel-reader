import styled, { css } from 'styled-components';
import PageContent from '../layout/PageContent';
import { ToggleBtn } from '../layout/BookToolbarStyles';
import { toolbarRetroUnit } from '../../utils/styled/retro';
import { safeAreaInsetBottom } from '../../utils/styled/viewport';

export const Wrapper = styled(PageContent)``;

export const ReorderHint = styled.div`
  font-size: 14px;
  font-family: var(--ui-font-family);
  letter-spacing: 0.04em;
  color: var(--accent-color);
  padding: 12px 16px;
  border: 1px solid color-mix(in srgb, var(--accent-color) 30%, transparent);
  border-radius: var(--border-radius-sm);
  background: var(--accent-soft);
  width: 100%;
  text-align: center;
  line-height: 1.6;
`;

/** Toolbar toggle that keeps its word on phones. */
export const ManageButton = styled(ToggleBtn)`
  white-space: nowrap;

  @media (max-width: 480px) {
    width: auto;
    padding: 0 12px;
    gap: 6px;
  }
`;

/** Manage mode: stands in for the search and filter rows, and stays in view on long shelves. */
export const SelectionRow = styled.div`
  position: sticky;
  top: var(--topbar-height);
  z-index: 50;
  /* Same distance from the tabs as the row it replaces. */
  margin-top: -12px;
  display: flex;
  align-items: center;
  gap: 4px;
  min-height: 50px;
  padding: 4px 4px 4px 14px;
  border-radius: var(--border-radius-sm);
  background: var(--background-color2);
  ${toolbarRetroUnit}
`;

export const SelectionStatus = styled.span`
  flex: 1;
  min-width: 0;
  font-size: 14px;
  line-height: 1.4;
`;

export const SelectAllButton = styled.button`
  flex-shrink: 0;
  height: 40px;
  padding: 0 12px;
  border: none;
  background: transparent;
  color: var(--accent-color);
  font-size: 14px;
  white-space: nowrap;
  cursor: pointer;

  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`;

/** Bookshelf card state in manage mode, when the whole card is a checkbox. */
export const selectableCard = css`
  &:focus-visible {
    outline: 2px solid var(--accent-color);
    outline-offset: 3px;
  }

  ${(p) => p.$selected && css`
    /* Secondary text is too faint on the tint. */
    --text-color-secondary: color-mix(in srgb, var(--text-color) 80%, var(--accent-soft));

    &, &:hover {
      background: var(--accent-soft);
      border-color: var(--accent-color);
      box-shadow: 0 0 0 1px var(--accent-color);
    }
  `}
`;

export const SelectionMark = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid ${(p) => (p.$selected ? 'var(--accent-color)' : 'var(--text-color-secondary)')};
  background: ${(p) => (p.$selected ? 'var(--accent-color)' : 'var(--background-color2)')};
  color: var(--text-on-accent);

  svg {
    width: 16px;
    height: 16px;
    stroke-width: 3;
    opacity: ${(p) => (p.$selected ? 1 : 0)};
  }
`;

/** Room the page leaves under the list for the manage bar. */
export const MANAGE_BAR_CLEARANCE = 88;

export const ManageBar = styled.div`
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 200;
  ${safeAreaInsetBottom}
  background: var(--background-color2);
  border-top: 1px solid var(--border-strong);
`;

export const ManageBarActions = styled.div`
  display: flex;
  max-width: 800px;
  margin: 0 auto;
  padding: 4px 24px;

  @media (max-width: 480px) {
    padding: 4px;
  }
`;

export const ManageBarButton = styled.button`
  flex: 1 1 0;
  min-width: 0;
  min-height: 54px;
  padding: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border: none;
  border-radius: var(--border-radius-sm);
  background: transparent;
  color: ${(p) => (p.$danger ? 'var(--toast-error-color)' : 'var(--text-color)')};
  font-size: 12px;
  line-height: 1.3;
  letter-spacing: 0;
  white-space: nowrap;
  cursor: pointer;
  transition: var(--transition-default);

  svg {
    width: 20px;
    height: 20px;
  }

  @media (hover: hover) {
    &:hover:not([aria-disabled='true']) {
      background: var(--hover-background-color);
    }
  }

  &[aria-disabled='true'] {
    opacity: 0.4;
    cursor: default;
  }

  &[aria-busy='true'] {
    opacity: 0.7;
  }
`;
