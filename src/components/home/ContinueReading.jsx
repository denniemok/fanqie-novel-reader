import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowRight } from 'lucide-react';
import { useBookLoader } from '../../hooks/book/useBookLoader';
import { resolveBookDisplay } from '../../utils/book/bookInfo';
import { buildCatalogUrl, buildChapterUrl, buildDefaultDiscoverUrl } from '../../utils/navigation';
import { useBookDisplayVariant } from '../../contexts/BookDisplayVariantContext';
import { useConversionMode } from '../../hooks/useConversionMode';
import { useConvertedText } from '../../hooks/useConvertedText';
import { splitChapterParagraphs } from '../../utils/text/paragraphs';
import { maybeConvert } from '../../utils/text/zh-convert';
import BookCoverImg from '../book/BookCoverImg';
import { PrimaryButton } from '../ui/PrimaryButton';
import ReadingProgress from '../book/ReadingProgress';

/* Text beside the cover. On phones the excerpt and the last row use the full width below both. */
const Hero = styled.section`
  width: 100%;
  display: grid;
  grid-template: 'head cover' auto 'excerpt cover' 1fr 'foot cover' auto / minmax(0, 1fr) auto;
  column-gap: 32px;
  padding: 28px;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  background: var(--surface-raised);
  background-image: var(--paper-grain);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  animation: homeCardEntrance 0.6s var(--ease-out) 0.1s both;

  @media (max-width: 480px) {
    grid-template: 'head cover' auto 'excerpt excerpt' auto 'foot foot' auto / minmax(0, 1fr) auto;
    column-gap: 18px;
    padding: 20px;
  }
`;
const Head = styled.div`grid-area: head; min-width: 0;`;
const Eyebrow = styled.p`margin: 0 0 10px; color: var(--accent-color); font-size: 12px; font-weight: 500; letter-spacing: 0.24em;`;
const Heading = styled.h2`
  margin: 0; font-family: var(--display-font-family); font-size: clamp(22px, 4vw, 28px); font-weight: 600; letter-spacing: 0.04em; line-height: 1.35;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
`;
const Meta = styled.p`
  max-width: 100%; margin: 8px 0 0; color: var(--text-color-secondary); font-size: 14px; letter-spacing: 0.04em;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  .chapter { color: var(--text-color); }
`;
const Excerpt = styled.p`
  grid-area: excerpt; margin: 16px 0 0; color: var(--text-color-secondary); font-size: 15px; line-height: 1.85; letter-spacing: 0.03em;
  align-self: start;
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
`;
const Foot = styled.div`
  grid-area: foot; margin-top: 20px;
  display: flex; align-items: center; gap: 24px;
  button { flex-shrink: 0; }
`;
const Cover = styled.img`
  grid-area: cover; align-self: center; width: 180px; aspect-ratio: 3 / 4; object-fit: cover; border-radius: var(--border-radius-xs);
  box-shadow: var(--cover-shadow); background: var(--cover-bg);
  @media (max-width: 480px) { width: 96px; }
`;

// Enough to fill the three visible lines; short lines of dialogue run together.
const EXCERPT_LENGTH = 160;

function getExcerpt(stoppedAt, chapterTitle, conversionMode) {
  if (!stoppedAt) return '';
  const title = maybeConvert(chapterTitle, conversionMode)?.trim();
  const paragraphs = splitChapterParagraphs(stoppedAt.content, title, conversionMode);
  return paragraphs.slice(stoppedAt.paragraph).join('').slice(0, EXCERPT_LENGTH);
}

function formatLastRead(timestamp) {
  if (!timestamp) return '已加入書架';
  const days = Math.floor((Date.now() - timestamp) / 86400000);
  if (days <= 0) return '今天閱讀';
  if (days === 1) return '昨天閱讀';
  return `${days} 天前閱讀`;
}

/** `book` is the most recent item from useRecentBooks, or undefined before anything is read. */
function ContinueReading({ book }) {
  const navigate = useNavigate();
  const { variant } = useBookDisplayVariant();
  const [conversionMode] = useConversionMode();
  const { entry, progress, stoppedAt } = book ?? {};
  const { bookInfo } = useBookLoader(entry?.bookId, { detailOnly: true });
  const info = bookInfo?.book_info || bookInfo || {};
  const { book_name: bookName, thumb_url: thumbUrl, fallback_thumb_url: fallbackThumbUrl } = resolveBookDisplay(info, variant, entry?.bookId);
  const convertedBookName = useConvertedText(bookName, conversionMode);
  const convertedChapterTitle = useConvertedText(progress?.title, conversionMode);
  const excerpt = useMemo(
    () => getExcerpt(stoppedAt, progress?.title, conversionMode),
    [stoppedAt, progress, conversionMode],
  );
  const hasHistory = Boolean(entry);
  const handleContinue = () => {
    if (!entry) return navigate(buildDefaultDiscoverUrl());
    return navigate(entry.itemId ? buildChapterUrl(entry.itemId, entry.bookId) : buildCatalogUrl(entry.bookId));
  };
  return (
    <Hero>
      <Head>
        {hasHistory && <Eyebrow>上次讀到</Eyebrow>}
        <Heading>{hasHistory ? (convertedBookName || '最近閱讀') : '從一個故事開始'}</Heading>
        <Meta>
          {hasHistory ? formatLastRead(entry.lastReadAt) : '搜尋書名，或貼上書籍網址、書籍 ID。'}
          {hasHistory && convertedChapterTitle && <>：<span className="chapter">{convertedChapterTitle}</span></>}
        </Meta>
      </Head>
      {excerpt && <Excerpt>{excerpt}</Excerpt>}
      <Foot>
        <ReadingProgress progress={progress} />
        <PrimaryButton type="button" onClick={handleContinue}>{hasHistory ? '繼續閱讀' : '開始找書'}<ArrowRight aria-hidden /></PrimaryButton>
      </Foot>
      {hasHistory && thumbUrl && <BookCoverImg url={thumbUrl} fallbackUrl={fallbackThumbUrl} ImgComponent={Cover} alt="" />}
    </Hero>
  );
}

export default ContinueReading;
