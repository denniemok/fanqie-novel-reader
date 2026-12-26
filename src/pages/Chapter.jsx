import { useEffect, useLayoutEffect, useCallback, useRef, useState } from 'react';
import styled from 'styled-components';
import { useSearchParams, Navigate, useNavigate } from 'react-router-dom';
import ChapterTopBar from '../components/chapter/ChapterTopBar';
import BottomBar from '../components/chapter/BottomBar';
import Reader from '../components/chapter/Reader';
import ReaderControlsPanel from '../components/chapter/ReaderControlsPanel';
import ChapterTocDrawer from '../components/chapter/ChapterTocDrawer';
import Error from '../components/ui/Error';
import Loading from '../components/ui/Loading';
import PageWrapper from '../components/layout/PageWrapper';
import { useConversionMode } from '../hooks/useConversionMode';
import { useFontSize, useFontFamily, useTextBrightness, useLineHeight, useReaderIndent, useReaderBackground } from '../hooks/useTextSettings';
import { useChapterLoader } from '../hooks/book/useChapterLoader';
import { useReadingPosition } from '../hooks/book/useReadingPosition';
import { useNextChapterPreload } from '../hooks/book/useNextChapterPreload';
import { useChapterArrowKeys } from '../hooks/book/useChapterArrowKeys';
import { useChapterChromeHeights } from '../hooks/useChapterChromeHeights';
import { buildCatalogUrl, ROUTES } from '../utils/navigation';

const ChapterFrame = styled.div`
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
`;

// The reader scrolls inside this pane, not the window, so the top and bottom bars
// stay put; scroll resets and the title observer below target this element.
const ReaderPane = styled.div`
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow-x: clip;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
`;

/**
 * Reader page (/chapter?itemId=&bookId=): top bar, settings panel, chapter text and
 * prev/next bar. Content comes from useChapterLoader; reader settings from useTextSettings.
 * bookId is optional and is used for catalog links and redirects.
 */
function Chapter() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const itemId = searchParams.get('itemId');
  const bookId = searchParams.get('bookId');
  
  const { error, chapterData, bookInfo, loading, loadChapter } = useChapterLoader(itemId, bookId);
  const [fontSize, handleFontSizeChange] = useFontSize();
  const [fontFamily, handleFontFamilyChange] = useFontFamily();
  const [textBrightness, handleTextBrightnessChange] = useTextBrightness();
  const [lineHeight, handleLineHeightChange] = useLineHeight();
  const [indent, toggleIndent] = useReaderIndent();
  const {
    readerBackground,
    readerBackgroundColor,
    readerTextColor,
    readerCustomBg,
    readerCustomText,
    handleReaderBackgroundChange,
    handleCustomBgChange,
    handleCustomTextChange,
    handleCustomizeFromPreset,
  } = useReaderBackground();
  const [conversionMode] = useConversionMode();
  const [readerControlsOpen, setReaderControlsOpen] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const closeToc = useCallback(() => setTocOpen(false), []);
  const readerPaneRef = useRef(null);
  const chapterFrameRef = useRef(null);
  const chapterHeadingRef = useRef(null);
  const [chapterTitleInBar, setChapterTitleInBar] = useState(true);
  // Measures the first and last children of ChapterFrame (top and bottom bars), so keep them in that order.
  useChapterChromeHeights(chapterFrameRef, !!chapterData);

  // Show the chapter title in the top bar only once the in-page heading has scrolled
  // out of view above the reader, so the title is never on screen twice.
  useEffect(() => {
    const heading = chapterHeadingRef.current;
    const pane = readerPaneRef.current;
    if (!heading || !pane) {
      setChapterTitleInBar(true);
      return undefined;
    }
    setChapterTitleInBar(false);
    const observer = new IntersectionObserver(([entry]) => {
      const scrolledPast = entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0);
      setChapterTitleInBar(!entry.isIntersecting && scrolledPast);
    }, { root: pane });
    observer.observe(heading);
    return () => observer.disconnect();
  }, [chapterData, conversionMode]);

  const handleRefresh = useCallback(() => {
    loadChapter(true);
  }, [loadChapter]);

  // Before paint, so the next chapter never flashes at the previous scroll position.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    readerPaneRef.current?.scrollTo(0, 0);
  }, [itemId]);

  // False for the render between a chapter switch and its data, which still shows the old text.
  const ready = chapterData?.item_id === itemId;
  const { pre_item_id: prevItemId, next_item_id: nextItemId } = (ready && chapterData.novel_data) || {};
  useReadingPosition({ paneRef: readerPaneRef, bookId, itemId, ready });
  useNextChapterPreload({ paneRef: readerPaneRef, bookId, nextItemId, ready });
  useChapterArrowKeys({ bookId, prevItemId, nextItemId, disabled: readerControlsOpen || tocOpen });

  useEffect(() => {
    setReaderControlsOpen(false);
    setTocOpen(false);
  }, [itemId]);

  if (!itemId) {
    return bookId ? <Navigate to={buildCatalogUrl(bookId)} replace /> : <Navigate to={ROUTES.home} replace />;
  }

  if (error) {
    return <Error message={error} href={bookId ? buildCatalogUrl(bookId) : '/'} />;
  }

  // A refresh keeps the current text on screen; the spinner only shows when there is no chapter yet
  // (first load, or a chapter switch, which clears chapterData in useChapterLoader).
  const isInitialLoad = loading && !chapterData;

  return (
    <PageWrapper
      $withBottomPadding={false}
      $fillViewport={!isInitialLoad && !!chapterData}
      $backgroundColor={isInitialLoad ? undefined : readerBackgroundColor}
    >
      {isInitialLoad ? (
        <Loading onAbort={() => navigate(bookId ? buildCatalogUrl(bookId) : '/')} />
      ) : (
        <>
          {chapterData && (
            <ChapterFrame ref={chapterFrameRef}>
              <ChapterTopBar
                chapterData={chapterData}
                bookInfo={bookInfo}
                bookId={bookId}
                itemId={itemId}
                conversionMode={conversionMode}
                readerControlsOpen={readerControlsOpen}
                onReaderControlsToggle={() => setReaderControlsOpen((open) => !open)}
                onTocOpen={bookInfo?.item_data_list?.length ? () => setTocOpen(true) : undefined}
                showChapterTitle={chapterTitleInBar}
              />
              {tocOpen && (
                <ChapterTocDrawer
                  bookId={bookId}
                  itemId={itemId}
                  itemDataList={bookInfo.item_data_list}
                  conversionMode={conversionMode}
                  onClose={closeToc}
                />
              )}
              {readerControlsOpen && (
                <ReaderControlsPanel
                  onClose={() => setReaderControlsOpen(false)}
                  onRefresh={handleRefresh}
                  refreshing={loading}
                  fontSize={fontSize}
                  onFontSizeChange={handleFontSizeChange}
                  fontFamily={fontFamily}
                  onFontFamilyChange={handleFontFamilyChange}
                  textBrightness={textBrightness}
                  onTextBrightnessChange={handleTextBrightnessChange}
                  lineHeight={lineHeight}
                  onLineHeightChange={handleLineHeightChange}
                  indent={indent}
                  onIndentToggle={toggleIndent}
                  readerBackground={readerBackground}
                  onReaderBackgroundChange={handleReaderBackgroundChange}
                  readerCustomBg={readerCustomBg}
                  readerCustomText={readerCustomText}
                  onCustomBgChange={handleCustomBgChange}
                  onCustomTextChange={handleCustomTextChange}
                  onCustomizeFromPreset={handleCustomizeFromPreset}
                />
              )}
              <ReaderPane ref={readerPaneRef}>
                <Reader
                  chapterData={chapterData}
                  fontSize={fontSize}
                  fontFamily={fontFamily}
                  textBrightness={textBrightness}
                  indent={indent}
                  lineHeight={lineHeight}
                  readerTextColor={readerTextColor}
                  conversionMode={conversionMode}
                  headingRef={chapterHeadingRef}
                />
              </ReaderPane>
              <BottomBar chapterData={chapterData} bookId={bookId} />
            </ChapterFrame>
          )}
        </>
      )}
    </PageWrapper>
  );
}

export default Chapter;
