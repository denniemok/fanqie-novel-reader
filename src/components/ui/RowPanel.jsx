import styled from 'styled-components';
import { retroCardStyles } from '../../utils/styled/retro';

/** One panel of rows split by hairlines, for notices, guides and other short reading. */
export const RowPanel = styled.div`
  ${retroCardStyles}
  padding: 0;
`;

export const PanelRow = styled.div`
  padding: 18px 22px;

  & + & { border-top: 1px solid var(--border-color); }

  @media (max-width: 480px) { padding: 16px; }
`;

const LabelledRowRoot = styled(PanelRow)`
  display: grid;
  grid-template-columns: 84px minmax(0, 1fr);
  gap: 20px;
  text-wrap: pretty;

  @media (max-width: 480px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 2px;
  }
`;

const RowLabel = styled.b`
  color: var(--accent-color);
  font-size: 13px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
  line-height: calc(14px * 1.8);
`;

/** Row with its label in a left column, or above the text on phones. */
export function LabelledRow({ label, children }) {
  return (
    <LabelledRowRoot>
      <RowLabel>{label}</RowLabel>
      <div>{children}</div>
    </LabelledRowRoot>
  );
}
