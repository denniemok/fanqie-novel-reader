import { Link } from 'react-router-dom';
import styled from 'styled-components';
import BookCoverImg from '../book/BookCoverImg';
import ReadingProgress from '../book/ReadingProgress';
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

/* Four covers across on wide screens; one swipeable row on phones. */
const Row = styled(HorizontalScrollInner)`
  gap: 16px;
  /* Covers are tall, so a swipe starting on one must still scroll the page. */
  touch-action: pan-x pan-y;

  @media (min-width: 481px) {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    cursor: default;
  }

  @media (max-width: 480px) { gap: 12px; }
`;

const Card = styled(Link)`
  display: flex;
  flex-direction: column;
  min-width: 0;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  overflow: hidden;
  background: var(--surface-raised);
  background-image: var(--paper-grain);
  color: var(--text-color);
  text-decoration: none;
  transition: var(--transition-default);

  @media (hover: hover) {
    &:hover { border-color: var(--border-strong); }
  }

  @media (max-width: 480px) { flex: 0 0 136px; }
`;

const cover = `
  width: 100%;
  aspect-ratio: 3 / 4;
  background: var(--cover-bg);
`;
const Cover = styled.img`${cover} display: block; object-fit: cover;`;
const CoverPlaceholder = styled.span`
  ${cover}
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-color-secondary);
  font-size: 12px;
`;

const Text = styled.span`
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px 12px;
`;

const Title = styled.strong`
  font-family: var(--display-font-family);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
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
        <ReadingProgress progress={progress} />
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
