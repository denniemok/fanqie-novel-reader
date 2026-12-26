import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import SimpleTextModal from '../ui/SimpleTextModal';
import { formatExpandedAbstract } from '../../utils/text/text';
import { useConvertedText } from '../../hooks/useConvertedText';
import { buildDiscoverUrl } from '../../utils/navigation';
import { inkWash } from '../../utils/styled/inkWash';
import { resolveBookDisplay } from '../../utils/book/bookInfo';
import { useBookDisplayVariant } from '../../contexts/BookDisplayVariantContext';
import BookCoverImg from './BookCoverImg';
import { CoverProgress, formatChapterLabel } from './ReadingProgress';
import { PrimaryButton } from '../ui/PrimaryButton';
import { HorizontalScrollArea, HorizontalScrollInner } from '../ui/HorizontalScrollArea';

const InfoWrapper = styled.div`
  display: flex;
  padding: 24px;
  align-items: flex-start;
  gap: 24px;
  background-color: var(--card-surface);
  background-image: var(--paper-grain);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: var(--retro-border-width) solid var(--border-color);
  border-radius: var(--border-radius);

  &:not(.variant-compact) { ${inkWash('wash-mountain')} }

  @media (max-width: 480px) {
    padding: 20px 16px;
    gap: 16px;
  }

  /* With actions: the action row wraps under the cover and text at full card width. */
  &.has-action {
    flex-wrap: wrap;
    row-gap: 16px;

    @media (max-width: 480px) { row-gap: 16px; }
  }

  &.variant-card {
    border-bottom: none;
    border: var(--retro-border-width) solid var(--border-color);
    border-radius: var(--border-radius);
    margin-bottom: 24px;
    padding: 24px;
    gap: 20px;

    @media (max-width: 480px) {
      padding: 16px;
      gap: 16px;
    }
  }

  &.variant-compact {
    padding: 0;
    gap: 20px;
    background: none;
    border: none;
    border-radius: 0;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    border-bottom: none;
    flex: 1;
    min-width: 0;

    @media (max-width: 480px) {
      gap: 16px;
    }
  }
`;

const CoverWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex-shrink: 0;
  align-items: center;

  img {
    width: 116px;
    height: 155px;
    object-fit: cover;
    background-color: var(--cover-bg);
    display: block;
  }

  @media (max-width: 480px) {
    img {
      width: 110px;
      height: 147px;
    }
  }

  .variant-card & {
    img {
      width: 80px;
      height: 107px;
    }

    @media (max-width: 480px) {
      img {
        width: 60px;
        height: 80px;
      }
    }
  }

  /* With its label, as tall as the text beside it. */
  .variant-compact & {
    img {
      width: 106px;
      height: 141px;
    }

    @media (max-width: 480px) {
      img {
        width: 102px;
        height: 136px;
      }
    }
  }
`;

const CoverFrame = styled.div`
  position: relative;
  overflow: hidden;
  border-radius: var(--border-radius-xs);
  box-shadow: var(--cover-shadow);
`;

const CoverMeta = styled.div`
  font-size: 12px;
  letter-spacing: 0.04em;
  color: var(--text-color-secondary);
  text-align: center;
  width: 100%;
  font-family: inherit;

  .variant-compact & {
    width: 106px;

    @media (max-width: 480px) {
      width: 102px;
    }
  }
`;

const CoverPlaceholder = styled.div`
  width: 116px;
  height: 155px;
  background-color: var(--cover-bg);
  border-radius: var(--border-radius-xs);
  display: flex;
  align-items: center;
  justify-content: center;
  letter-spacing: 0.1em;
  font-size: 12px;
  color: var(--text-color-secondary);

  @media (max-width: 480px) {
    width: 110px;
    height: 147px;
  }

  .variant-card & {
    width: 80px;
    height: 107px;

    @media (max-width: 480px) {
      width: 60px;
      height: 80px;
    }
  }

  .variant-compact & {
    width: 106px;
    height: 141px;

    @media (max-width: 480px) {
      width: 102px;
      height: 136px;
    }
  }
`;

const TextBlock = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;

  .variant-compact & {
    gap: 8px;
    justify-content: center;
  }
`;

const HorizontalScrollRow = styled(HorizontalScrollInner)`
  width: 100%;
`;

const TitleBlock = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  width: 100%;

  .variant-compact & h1 {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 1;
    align-self: stretch;
    overflow: hidden;
    color: var(--text-color);
    font-size: 19px;
    font-weight: 600;
    letter-spacing: 0.03em;
    line-height: 1.4;
    margin: 0;
    font-family: var(--display-font-family);
    text-transform: none;
    white-space: nowrap;

    @media (max-width: 480px) {
      font-size: 18px;
    }
  }

  .variant-compact & h3 {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 1;
    align-self: stretch;
    overflow: hidden;
    color: var(--text-color-secondary);
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.04em;
    line-height: 1.2;
    margin: 0;
    font-family: inherit;

    @media (max-width: 480px) {
      font-size: 13px;
    }
  }
`;

const TitleText = styled.span`
  white-space: nowrap;
  flex-shrink: 0;
  color: var(--text-color);
  font-size: 24px;
  font-family: var(--display-font-family);
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: 1.35;
  text-transform: none;

  @media (max-width: 480px) {
    font-size: 18px;
  }
`;

const AuthorText = styled.span`
  display: block;
  width: 100%;
  color: var(--text-color-secondary);
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.04em;
  line-height: 1.2;
  font-family: inherit;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  @media (max-width: 480px) {
    font-size: 13px;
  }
`;

const Abstract = styled.p`
  width: 100%;
  color: var(--text-color-secondary);
  font-size: 14px;
  font-weight: 400;
  line-height: 1.8;
  word-break: break-word;
  white-space: normal;
  margin: 0;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  font-family: inherit;

  @media (max-width: 480px) {
    font-size: 13px;
  }
`;

const ShowMore = styled.button`
  background: none;
  border: none;
  padding: 0;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.6;
  color: var(--accent-color);
  cursor: pointer;
  margin-right: 6px;
  font-family: inherit;

  &:hover {
    text-decoration: underline;
  }

  @media (max-width: 480px) {
    font-size: 13px;
  }
`;

const Tags = styled.div`
  width: 100%;
  font-size: 12px;
  color: var(--text-color-secondary);
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-family: inherit;
`;

const TagLinkText = styled(Link)`
  white-space: nowrap;
  flex-shrink: 0;
  padding: 6px 0;
  margin-right: 14px;
  font-size: 12px;
  color: var(--text-color-secondary);
  line-height: 1.3;
  font-family: inherit;
  text-decoration: none;

  @media (hover: hover) {
    &:hover { color: var(--accent-color); }
  }
`;

/* Takes back the links' tap padding, so the row spaces like plain text. */
const TagRow = styled(HorizontalScrollRow)`
  margin: -6px 0;
`;

/** Searches with the original simplified tag, which is what the books are indexed by. */
function TagLink({ tag, conversionMode }) {
  const convertedTag = useConvertedText(tag, conversionMode);
  return (
    <TagLinkText to={buildDiscoverUrl('search', null, tag)} title={`搜尋「${convertedTag}」`} draggable={false}>
      {convertedTag}
    </TagLinkText>
  );
}

const MetaRow = styled(HorizontalScrollRow)`
  align-items: center;
  gap: 8px;
  margin-top: 2px;

  .variant-compact & {
    margin-top: 4px;
  }
`;

const MetaTag = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: var(--border-radius-xs);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.03em;
  white-space: nowrap;
  flex-shrink: 0;
  border: none;
  color: var(--text-color-secondary);
  background: color-mix(in srgb, var(--text-color) 6%, transparent);
  font-variant-numeric: tabular-nums;
  font-family: inherit;

  &.meta-score {
    color: var(--accent-color);
    background: var(--accent-soft);
    font-weight: 500;
  }

  &.meta-chapters {
    color: var(--text-color);
  }
`;

const ActionRow = styled.div`
  flex-basis: 100%;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;

  /* Phones: the read button fills what the icon-only tools leave. */
  @media (max-width: 480px) {
    gap: 6px;

    ${PrimaryButton} {
      flex: 1;
      justify-content: center;
    }
  }

  /* Very narrow: read button gets its own line so the tools stay together below it. */
  @media (max-width: 360px) {
    ${PrimaryButton} { flex-basis: 100%; }
  }
`;

/**
 * Book header: cover, title, author, tags, abstract and meta tags, with text run
 * through zh conversion. Used full-size on Catalog and Comments, and as
 * `variant="compact"` inside the bookshelf and discover list cards.
 * `variant`: undefined (full card), 'card' (smaller cover) or 'compact' (no frame, one-line clamps).
 * `progress`: optional reading progress (see getReadingProgress), shown on the cover in place of the chapter count.
 * `action`: optional buttons rendered as a full-width row under the info; ignored when compact.
 */
function BookInfo({ bookInfo, conversionMode = 'tw', variant, action, progress, showChapterCount = true }) {
  const [showFullAbstract, setShowFullAbstract] = useState(false);
  // The user's old/new title-and-cover preference (see resolveBookDisplay).
  const { variant: displayVariant } = useBookDisplayVariant();

  // Accepts either the full book payload ({ book_info, chapter_count, ... }) or a bare book_info object.
  const bookInfoData = bookInfo?.book_info || bookInfo || {};
  const { book_name, thumb_url, fallback_thumb_url } = resolveBookDisplay(bookInfoData, displayVariant);
  const { author, abstract, tags, score, category, sub_info, word_number, creation_status, last_publish_time } = bookInfoData;
  const chapter_count = bookInfo?.chapter_count ?? null;
  const chapterLabel = formatChapterLabel(progress, chapter_count);

  const convertedAbstract = useConvertedText(abstract, conversionMode);
  const convertedBookName = useConvertedText(book_name, conversionMode);
  const convertedAuthor = useConvertedText(author, conversionMode);
  // API joins tags with commas; the Chinese enumeration comma reads more naturally.
  const convertedTags = useConvertedText(tags, conversionMode)?.replace(/\s*,\s*/g, '、');
  const convertedCategory = useConvertedText(category, conversionMode);
  const convertedSubInfo = useConvertedText(sub_info, conversionMode);
  const convertedWordNumber = useConvertedText(word_number, conversionMode);
  const convertedCreationStatus = useConvertedText(creation_status, conversionMode);
  
  const isCompact = variant === 'compact';

  // Hooks above must run unconditionally, so the "nothing to show" bail-out comes after them.
  if (!book_name && !author) return null;

  const hasAction = !isCompact && Boolean(action);
  const variantClass = variant === 'card' ? 'variant-card' : variant === 'compact' ? 'variant-compact' : '';
  const wrapperClass = [variantClass, hasAction && 'has-action'].filter(Boolean).join(' ');
  // Compact BookInfo sits inside a clickable list card; keep taps and swipes on the
  // scrollable meta row from bubbling up and opening the book.
  const scrollCaptureProps = isCompact
    ? { onClick: (e) => e.stopPropagation(), onTouchStart: (e) => e.stopPropagation() }
    : {};

  return (
    <InfoWrapper className={wrapperClass}>
      {thumb_url && (
          <CoverWrapper>
          <CoverFrame>
            <BookCoverImg
              url={thumb_url}
              fallbackUrl={fallback_thumb_url}
              Placeholder={CoverPlaceholder}
              alt="書籍封面"
              width="128"
              height="128"
            />
            <CoverProgress progress={progress} />
          </CoverFrame>
          {showChapterCount && chapterLabel ? <CoverMeta>{chapterLabel}</CoverMeta> : null}
        </CoverWrapper>
      )}
      <TextBlock>
        <TitleBlock>
          {isCompact ? (
            <>
              <h1>{convertedBookName}</h1>
              {convertedAuthor && <h3>{convertedAuthor}</h3>}
            </>
          ) : (
            <>
              <HorizontalScrollArea as={HorizontalScrollRow} role="group" aria-label="書名">
                <TitleText>{convertedBookName}</TitleText>
              </HorizontalScrollArea>
              {convertedAuthor && <AuthorText>{convertedAuthor}</AuthorText>}
            </>
          )}
        </TitleBlock>
        {tags && (
          isCompact ? (
            <Tags>{convertedTags}</Tags>
          ) : (
            <HorizontalScrollArea as={TagRow} role="group" aria-label="標籤">
              {tags.split(',').map((tag) => tag.trim()).filter(Boolean).map((tag) => (
                <TagLink key={tag} tag={tag} conversionMode={conversionMode} />
              ))}
            </HorizontalScrollArea>
          )
        )}
        <Abstract>
          {!isCompact && (
            <ShowMore type="button" onClick={() => setShowFullAbstract(true)}>
              展開
            </ShowMore>
          )}
          {convertedAbstract}
        </Abstract>
        <HorizontalScrollArea as={MetaRow} {...scrollCaptureProps}>
          {/* Chapter count normally sits under the cover; fall back to a meta tag when there is no cover. */}
          {showChapterCount && !thumb_url && chapterLabel ? (
            <MetaTag className="meta-chapters">{chapterLabel}</MetaTag>
          ) : null}
          {score && (
            <MetaTag className="meta-score">評分 {score}</MetaTag>
          )}
          {category && <MetaTag className="meta-category">{convertedCategory}</MetaTag>}
          {sub_info && <MetaTag className="meta-subinfo">{convertedSubInfo}</MetaTag>}
          {word_number && <MetaTag className="meta-word-number">{convertedWordNumber}字</MetaTag>}
          {creation_status && <MetaTag className="meta-creation-status">{convertedCreationStatus}</MetaTag>}
          {last_publish_time && <MetaTag className="meta-publish-time">更新 {last_publish_time}</MetaTag>}
        </HorizontalScrollArea>
      </TextBlock>
      {hasAction && <ActionRow>{action}</ActionRow>}
      {!isCompact && showFullAbstract && (
        <SimpleTextModal text={formatExpandedAbstract(convertedAbstract)} onClose={() => setShowFullAbstract(false)} />
      )}
    </InfoWrapper>
  );
}

export default BookInfo;
