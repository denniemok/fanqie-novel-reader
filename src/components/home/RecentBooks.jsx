import { Link } from 'react-router-dom';
import styled from 'styled-components';
import BookCoverImg from '../book/BookCoverImg';
import ReadingProgressBar from './ReadingProgressBar';
import { HorizontalScrollArea, HorizontalScrollInner } from '../ui/HorizontalScrollArea';
import { useBookDisplayVariant } from '../../contexts/BookDisplayVariantContext';
import { useConversionMode } from '../../hooks/useConversionMode';
import { useConvertedText } from '../../hooks/useConvertedText';
import { resolveBookDisplay } from '../../utils/book/bookInfo';
import { buildChapterUrl } from '../../utils/navigation';
import { SectionTitle } from '../../utils/styled/sections';

const Wrapper = styled.section`
  width: 100%;
  margin-top: 40px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  animation: homeCardEntrance 0.6s var(--ease-out) 0.22s both;

  @media (max-width: 480px) { margin-top: 32px; gap: 14px; }
`;

/* Two columns on wide screens; one swipeable row on phones, so titles keep their width. */
const Row = styled(HorizontalScrollInner)`
  gap: 12px;

  @media (min-width: 481px) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    cursor: default;
  }
`;

const Card = styled(Link)`
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
  padding: 12px;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  background: var(--surface-raised);
  background-image: var(--paper-grain);
  color: var(--text-color);
  text-decoration: none;
  transition: var(--transition-default);

  @media (hover: hover) {
    &:hover { border-color: var(--border-strong); }
  }

  @media (max-width: 480px) { flex: 0 0 250px; }
`;

const cover = `
  flex-shrink: 0;
  width: 48px;
  height: 64px;
  border-radius: var(--border-radius-xs);
  background: var(--cover-bg);
`;
const Cover = styled.img`${cover} object-fit: cover;`;
/* The word shown for a missing cover doesn't fit at this size. */
const CoverPlaceholder = styled.span`${cover} font-size: 0;`;

const Text = styled.span`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Title = styled.strong`
  font-family: var(--display-font-family);
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const Position = styled.span`
  color: var(--text-color-secondary);
  font-size: 12px;
  line-height: 1.4;
  font-variant-numeric: tabular-nums;
`;

function RecentBook({ book }) {
  const { entry, detail, progress } = book;
  const { variant } = useBookDisplayVariant();
  const [conversionMode] = useConversionMode();
  const display = resolveBookDisplay(detail, variant, entry.bookId);
  const bookName = useConvertedText(display.book_name, conversionMode);

  return (
    <Card to={buildChapterUrl(entry.itemId, entry.bookId)} draggable={false}>
      <BookCoverImg
        url={display.thumb_url}
        fallbackUrl={display.fallback_thumb_url}
        ImgComponent={Cover}
        Placeholder={CoverPlaceholder}
        draggable={false}
      />
      <Text>
        <Title>{bookName}</Title>
        <Position>{progress.order} / {progress.total} 章</Position>
        <ReadingProgressBar progress={progress} />
      </Text>
    </Card>
  );
}

/** Other books being read, below the one in ContinueReading. Skips any not cached on this device. */
function RecentBooks({ books }) {
  const shown = books.filter((book) => book.detail && book.progress);
  if (shown.length === 0) return null;

  return (
    <Wrapper>
      <SectionTitle>最近閱讀</SectionTitle>
      <HorizontalScrollArea as={Row}>
        {shown.map((book) => <RecentBook key={book.entry.bookId} book={book} />)}
      </HorizontalScrollArea>
    </Wrapper>
  );
}

export default RecentBooks;
