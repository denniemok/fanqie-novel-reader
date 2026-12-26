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

/* Dark track so the bar reads on any cover art; the parent must be positioned. */
const CoverTrack = styled(Track)`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 4px;
  background: rgba(20, 18, 16, 0.55);
`;

/** "9 / 209 章" once started, else "共 209 章節", or null when the count is unknown. */
export function formatChapterLabel(progress, chapterCount) {
  if (progress) return `${progress.order} / ${progress.total} 章`;
  return chapterCount ? `共 ${chapterCount} 章節` : null;
}

function ProgressFill({ progress }) {
  return <Fill style={{ width: `${(progress.order / progress.total) * 100}%` }} />;
}

/** Bar along the bottom edge of a cover, for cards that print the numbers elsewhere. */
export function CoverProgress({ progress }) {
  if (!progress) return null;
  return <CoverTrack aria-hidden="true"><ProgressFill progress={progress} /></CoverTrack>;
}

/** "9 / 209 章" with a thin bar. `progress` comes from getReadingProgress; renders nothing without it. */
function ReadingProgress({ progress }) {
  if (!progress) return null;
  return (
    <Wrapper>
      <span>{formatChapterLabel(progress)}</span>
      <Track aria-hidden="true"><ProgressFill progress={progress} /></Track>
    </Wrapper>
  );
}

export default ReadingProgress;
