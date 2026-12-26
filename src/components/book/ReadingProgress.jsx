import styled from 'styled-components';

const Wrapper = styled.span`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  color: var(--text-color-secondary);
  font-size: 12px;
  line-height: 1.4;
  font-variant-numeric: tabular-nums;
`;

const Track = styled.span`
  height: 2px;
  background: var(--border-strong);
`;

const Fill = styled.span`
  display: block;
  height: 100%;
  background: var(--accent-color);
`;

/** "9 / 209 章" with a thin bar. `progress` comes from getReadingProgress; renders nothing without it. */
function ReadingProgress({ progress, showBar = true }) {
  if (!progress) return null;
  return (
    <Wrapper>
      <span>{progress.order} / {progress.total} 章</span>
      {showBar && (
        <Track aria-hidden="true">
          <Fill style={{ width: `${(progress.order / progress.total) * 100}%` }} />
        </Track>
      )}
    </Wrapper>
  );
}

export default ReadingProgress;
