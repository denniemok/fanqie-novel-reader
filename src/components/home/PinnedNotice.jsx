import { useState } from 'react';
import styled from 'styled-components';
import { ChevronDown } from 'lucide-react';
import { useAnnouncements } from '../../hooks/useAnnouncements';
import { HomeNotice, HomeNoticeLabel } from './HomeNotice';

const Notice = styled(HomeNotice)`
  /* Same spacing as the NavGrid section that follows. */
  margin-top: 16px;
  padding-top: 12px;
  padding-bottom: 12px;
  @media (max-width: 480px) { margin-top: 12px; }
`;

/* Date, message and toggle share a line; on phones the message gets a line of its own. */
const Item = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: baseline;
  column-gap: 16px;

  & + & {
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px solid var(--border-color);
  }

  @media (max-width: 480px) {
    grid-template-columns: minmax(0, 1fr) auto;
  }
`;

const Label = styled(HomeNoticeLabel)`
  margin-bottom: 0;
  letter-spacing: 0.08em;
  font-variant-numeric: tabular-nums;
`;

const Message = styled.p`
  margin: 0;

  @media (max-width: 480px) {
    grid-column: 1 / -1;
    grid-row: 2;
  }
`;

const Toggle = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  /* Taller tap area without a taller row. */
  margin: -10px -8px;
  padding: 10px 8px;
  border: 0;
  background: transparent;
  color: var(--text-color-secondary);
  font-size: 12px;
  white-space: nowrap;
  cursor: pointer;

  svg {
    width: 14px;
    height: 14px;
    transition: transform 0.2s ease;
  }

  &[aria-expanded='true'] svg { transform: rotate(180deg); }

  @media (hover: hover) {
    &:hover { color: var(--accent-color); }
  }
`;

/** Newest pinned announcement in full; older pinned ones open below it. */
function PinnedNotice() {
  const { pinnedNotices } = useAnnouncements();
  const [expanded, setExpanded] = useState(false);

  if (!pinnedNotices.length) return null;

  const olderCount = pinnedNotices.length - 1;
  const shown = expanded ? pinnedNotices : pinnedNotices.slice(0, 1);

  return (
    <Notice as="section" aria-label="置頂公告">
      {shown.map((notice, index) => (
        <Item key={`${notice.date}-${index}`}>
          <Label>公告 {notice.date}</Label>
          <Message>{notice.message}</Message>
          {index === 0 && olderCount > 0 && (
            <Toggle type="button" aria-expanded={expanded} onClick={() => setExpanded((open) => !open)}>
              {expanded ? '收起' : `另有 ${olderCount} 則`}
              <ChevronDown aria-hidden />
            </Toggle>
          )}
        </Item>
      ))}
    </Notice>
  );
}

export default PinnedNotice;
