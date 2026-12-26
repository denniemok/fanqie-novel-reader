import styled from 'styled-components';
import EmptyHint from '../ui/EmptyHint';
import { LabelledRow, RowPanel } from '../ui/RowPanel';

const NoticePanel = styled(RowPanel)`
  a {
    display: inline-block;
    color: var(--accent-color);
    text-decoration: none;
    border: 1px solid var(--accent-color);
    padding: 0px 6px 1px;
    line-height: 1.2;
    vertical-align: baseline;
    background: var(--background-color2);

    &:hover {
      background: var(--accent-color);
      color: var(--text-on-accent);
    }
  }
`;

function NoticeBoard({ announcements }) {
  if (!announcements.length) return <EmptyHint>目前沒有公告</EmptyHint>;

  return (
    <NoticePanel>
      {announcements.map((item, index) => (
        <LabelledRow key={`${item.date}-${index}`} label={item.date}>{item.message}</LabelledRow>
      ))}
    </NoticePanel>
  );
}

export default NoticeBoard;
