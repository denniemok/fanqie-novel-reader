import styled from 'styled-components';

const Track = styled.span`
  display: block;
  width: 100%;
  height: 2px;
  background: var(--border-strong);
`;

const Fill = styled.span`
  display: block;
  height: 100%;
  background: var(--accent-color);
`;

/** Thin decorative bar; the numbers beside it carry the same information as text. */
function ReadingProgressBar({ progress }) {
  return (
    <Track aria-hidden="true">
      <Fill style={{ width: `${(progress.order / progress.total) * 100}%` }} />
    </Track>
  );
}

export default ReadingProgressBar;
