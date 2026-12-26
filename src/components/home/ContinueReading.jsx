import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowRight } from 'lucide-react';
import { useBookLoader } from '../../hooks/book/useBookLoader';
import { resolveBookDisplay } from '../../utils/book/bookInfo';
import { buildCatalogUrl, buildChapterUrl, buildDefaultDiscoverUrl } from '../../utils/navigation';
import { useBookDisplayVariant } from '../../contexts/BookDisplayVariantContext';
import { useConversionMode } from '../../hooks/useConversionMode';
import { useConvertedText } from '../../hooks/useConvertedText';
import BookCoverImg from '../book/BookCoverImg';
import ReadingProgress from '../book/ReadingProgress';

/* The whole card is the link. The cover is about as tall as the text, so neither leaves a gap. */
const Hero = styled(Link)`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 28px;
  padding: 24px 28px;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  background: var(--surface-raised);
  background-image: var(--paper-grain);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  color: var(--text-color);
  text-decoration: none;
  transition: var(--transition-default);
  animation: homeCardEntrance 0.6s var(--ease-out) 0.1s both;

  @media (hover: hover) {
    &:hover { border-color: var(--border-strong); }
    &:hover svg { transform: translateX(3px); }
  }

  @media (max-width: 480px) { gap: 18px; padding: 18px 20px; }
`;
const Text = styled.div`flex: 1; min-width: 0;`;
const Eyebrow = styled.p`
  display: flex; align-items: center; gap: 6px;
  margin: 0 0 8px; color: var(--accent-color); font-size: 12px; font-weight: 500; letter-spacing: 0.2em;
  svg { width: 14px; height: 14px; transition: transform 0.25s var(--ease-out); }
`;
const Heading = styled.h2`
  margin: 0; font-family: var(--display-font-family); font-size: clamp(22px, 4vw, 28px); font-weight: 600; letter-spacing: 0.04em; line-height: 1.35;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
`;
const Meta = styled.p`
  max-width: 100%; margin: 8px 0 0; color: var(--text-color-secondary); font-size: 14px; letter-spacing: 0.04em;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  .chapter { color: var(--text-color); }
`;
const Progress = styled.div`margin-top: 16px;`;
const Cover = styled.img`
  flex-shrink: 0; width: 102px; aspect-ratio: 3 / 4; object-fit: cover; border-radius: var(--border-radius-xs);
  box-shadow: var(--cover-shadow); background: var(--cover-bg);
`;

function formatLastRead(timestamp) {
  if (!timestamp) return '已加入書架';
  const days = Math.floor((Date.now() - timestamp) / 86400000);
  if (days <= 0) return '今天閱讀';
  if (days === 1) return '昨天閱讀';
  return `${days} 天前閱讀`;
}

/** `book` is the most recent item from useRecentBooks, or undefined before anything is read. */
function ContinueReading({ book }) {
  const { variant } = useBookDisplayVariant();
  const [conversionMode] = useConversionMode();
  const { entry, progress } = book ?? {};
  const { bookInfo } = useBookLoader(entry?.bookId, { detailOnly: true });
  const info = bookInfo?.book_info || bookInfo || {};
  const { book_name: bookName, thumb_url: thumbUrl, fallback_thumb_url: fallbackThumbUrl } = resolveBookDisplay(info, variant, entry?.bookId);
  const convertedBookName = useConvertedText(bookName, conversionMode);
  const convertedChapterTitle = useConvertedText(progress?.title, conversionMode);
  const hasHistory = Boolean(entry);
  const readUrl = entry?.itemId
    ? buildChapterUrl(entry.itemId, entry.bookId)
    : entry && buildCatalogUrl(entry.bookId);
  return (
    <Hero to={readUrl || buildDefaultDiscoverUrl()}>
      <Text>
        <Eyebrow>{hasHistory ? '繼續閱讀' : '開始找書'}<ArrowRight aria-hidden /></Eyebrow>
        <Heading>{hasHistory ? (convertedBookName || '最近閱讀') : '從一個故事開始'}</Heading>
        <Meta>
          {hasHistory ? formatLastRead(entry.lastReadAt) : '搜尋書名，或貼上書籍網址、書籍 ID。'}
          {hasHistory && convertedChapterTitle && <>：<span className="chapter">{convertedChapterTitle}</span></>}
        </Meta>
        {progress && <Progress><ReadingProgress progress={progress} /></Progress>}
      </Text>
      {hasHistory && thumbUrl && <BookCoverImg url={thumbUrl} fallbackUrl={fallbackThumbUrl} ImgComponent={Cover} alt="" />}
    </Hero>
  );
}

export default ContinueReading;
