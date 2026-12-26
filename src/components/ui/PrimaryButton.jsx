import styled from 'styled-components';

/** The one accent-filled button per area: the main thing the user came to do. Sized to match BookToolButton. */
export const PrimaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 14px;
  border: 1px solid var(--accent-color);
  border-radius: var(--border-radius-sketch);
  color: var(--text-on-accent);
  background: var(--accent-color);
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.06em;
  white-space: nowrap;
  cursor: pointer;
  transition: var(--transition-default);

  svg { width: 16px; height: 16px; flex-shrink: 0; }

  @media (hover: hover) {
    &:hover { background: var(--accent-hover); border-color: var(--accent-hover); }
  }
  &:active { transform: scale(0.97); }
`;
