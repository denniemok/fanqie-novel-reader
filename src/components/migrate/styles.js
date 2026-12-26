import styled from 'styled-components';
import { PanelRow } from '../ui/RowPanel';

/** Heading and text, with the buttons beside them or below on phones. */
export const ActionPanelRow = styled(PanelRow)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px 28px;

  h2 {
    margin: 0 0 4px;
    font-size: 16px;
    font-weight: 600;
    font-family: var(--display-font-family);
    letter-spacing: 0.04em;
  }

  p {
    margin: 0;
    color: var(--text-color-secondary);
    text-wrap: pretty;
  }

  button { flex-shrink: 0; }

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: flex-start;
  }
`;

export const FileRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
`;

export const FileInput = styled.input`
  display: none;
`;

export const FileLabel = styled.span`
  min-width: 0;
  font-size: 13px;
  overflow-wrap: anywhere;
`;
