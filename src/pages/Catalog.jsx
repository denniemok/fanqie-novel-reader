import { useState, useEffect } from 'react';
import { useSearchParams, Navigate, useNavigate } from 'react-router-dom';
import { BookOpenText } from 'lucide-react';
import CatalogChapterList from '../components/catalog/CatalogChapterList';
import BookInfo from '../components/book/BookInfo';
import Error from '../components/ui/Error';
import Loading from '../components/ui/Loading';
import PageWrapper from '../components/layout/PageWrapper';
import { useToast } from '../contexts/ToastContext';
import NavTopBar from '../components/layout/NavTopBar';
import CatalogActionBar from '../components/catalog/CatalogActionBar';
import { TopBarOffset } from '../components/layout/PageContent';
import { getReadingProgress } from '../utils/chapter-helpers';
import { getLastReadChapter, getCatalogSortDirection, setCatalogSortDirection, getUncachedItemIds } from '../utils/storage';
import { useConversionMode } from '../hooks/useConversionMode';
import { useBookDisplayVariant } from '../contexts/BookDisplayVariantContext';
import { useBookLoader } from '../hooks/book/useBookLoader';
import { useDownloadManager } from '../contexts/DownloadManager';
import { CHAPTERS_PER_PAGE, getTotalPages } from '../utils/book/catalogPagination';
import { buildCatalogUrl, buildChapterUrl, ROUTES } from '../utils/navigation';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import DownloadAllConfirmModal from '../components/catalog/DownloadAllConfirmModal';
import ExportBookModalHost from '../components/export/ExportBookModalHost';

/**
 * Book catalog page (/catalog?bookId=&page=): book header with read/download/export actions
 * and the paginated chapter list. Book data comes from useBookLoader; downloads go through
 * the DownloadManager context.
 */
function Catalog() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const bookId = searchParams.get('bookId');
  // ?page= is 1-based and counts pages as displayed (it follows the current sort order).
  const pageParam = parseInt(searchParams.get('page') || '1', 10);
  const [lastReadItemId, setLastReadItemId] = useState(null);

  const { error, bookInfo, loadBook, isRefreshing } = useBookLoader(bookId);
  const { startDownloadAll, stopDownloadAll, isDownloadingAll, completedDownloads } = useDownloadManager();
  const { showToast } = useToast();
  const [sortOrder, setSortOrderState] = useState(getCatalogSortDirection);
  const [conversionMode] = useConversionMode();
  const { variant: displayVariant } = useBookDisplayVariant();
  const [uncachedItemIds, setUncachedItemIds] = useState([]);
  const [downloadAllConfirmOpen, setDownloadAllConfirmOpen] = useState(false);
  const [exportBookOpen, setExportBookOpen] = useState(false);
  const onChapterDeleted = (itemId) => {
    // Chapter is now uncached after deletion — add it back to the uncached list
    // so "下載全部" can re-download it. The old filter was inverted.
    if (itemId) setUncachedItemIds((prev) => prev.includes(itemId) ? prev : [...prev, itemId]);
  };

  const itemDataList = bookInfo?.item_data_list ?? [];
  const totalChapters = itemDataList.length;
  const totalPages = getTotalPages(totalChapters, CHAPTERS_PER_PAGE);
  // Until bookInfo loads totalPages is 1, so currentPage is clamped to 0; the redirect
  // effect below only fixes an out-of-range ?page= once the real page count is known.
  const safePageParam = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
  const currentPage = Math.min(safePageParam, totalPages) - 1;

  useEffect(() => {
    if (!bookId) {
      setLastReadItemId(null);
      return;
    }
    getLastReadChapter(bookId).then(setLastReadItemId);
  }, [bookId]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [safePageParam]);

  useEffect(() => {
    if (!bookInfo || safePageParam <= totalPages) return;
    navigate(buildCatalogUrl(bookId, totalPages), { replace: true });
  }, [bookInfo, bookId, safePageParam, totalPages, navigate]);

  // Feeds the download-all button; re-checked whenever any download completes.
  useEffect(() => {
    const list = bookInfo?.item_data_list;
    if (!list?.length) {
      setUncachedItemIds((prev) => (prev.length ? [] : prev));
      return;
    }
    getUncachedItemIds(list.map((item) => item.item_id)).then(setUncachedItemIds);
  }, [bookInfo, completedDownloads]);

  const hasUncachedChapters = uncachedItemIds.length > 0;
  // Continue from the last-read chapter, else start at chapter one.
  const readItemId = lastReadItemId || itemDataList[0]?.item_id;
  const readAction = readItemId ? (
    <PrimaryButton type="button" onClick={() => navigate(buildChapterUrl(readItemId, bookId))}>
      <BookOpenText aria-hidden />
      {lastReadItemId ? '繼續閱讀' : '開始閱讀'}
    </PrimaryButton>
  ) : null;
  const downloadingAll = isDownloadingAll(bookId);

  const goToPage = (pageIndex) => {
    window.scrollTo(0, 0);
    navigate(buildCatalogUrl(bookId, pageIndex + 1));
  };

  const handleDownloadAll = () => {
    if (downloadingAll) {
      stopDownloadAll();
      return;
    }
    setDownloadAllConfirmOpen(true);
  };

  const handleStartDownloadAll = (navigateToDownloadPage) => {
    startDownloadAll(bookId, uncachedItemIds);
    setDownloadAllConfirmOpen(false);
    if (navigateToDownloadPage) {
      navigate(ROUTES.download);
    }
  };

  const handleSortChange = () => {
    const next = sortOrder === 'ascending' ? 'descending' : 'ascending';
    setCatalogSortDirection(next);
    setSortOrderState(next);
    window.scrollTo(0, 0);
    // Page N means different chapters after flipping the order, so jump back to page 1.
    navigate(buildCatalogUrl(bookId));
  };

  const handleExportBook = () => {
    setExportBookOpen(true);
  };

  // Early returns sit after all hooks to keep hook order stable.
  if (!bookId) {
    return <Navigate to={ROUTES.home} replace />;
  }

  // A failed refresh only toasts and keeps the loaded book (see useBookLoader); this is the first-load failure.
  if (error && !bookInfo) {
    return <Error message={error} href={ROUTES.home} />;
  }

  return (
    <PageWrapper>
      {bookInfo && (
        <NavTopBar
          pageTitle="目錄"
          navVariant="catalog"
          bookId={bookId}
          lastReadItemId={lastReadItemId}
        />
      )}
      {bookInfo ? (
        <TopBarOffset>
          <BookInfo
            bookInfo={bookInfo}
            conversionMode={conversionMode}
            progress={getReadingProgress({ bookId, itemId: lastReadItemId }, bookInfo)}
            action={(
              <>
                {readAction}
                <CatalogActionBar
                  bookId={bookId}
                  navigate={navigate}
                  hasUncachedChapters={hasUncachedChapters}
                  downloadingAll={downloadingAll}
                  onDownloadAll={handleDownloadAll}
                  onRefresh={() => loadBook(true)}
                  refreshing={isRefreshing}
                  onExportBook={handleExportBook}
                />
              </>
            )}
          />
          {bookInfo.item_data_list && (
            <CatalogChapterList
              sortOrder={sortOrder}
              itemDataList={bookInfo.item_data_list}
              bookId={bookId}
              conversionMode={conversionMode}
              onChapterDeleted={onChapterDeleted}
              currentPage={currentPage}
              chaptersPerPage={CHAPTERS_PER_PAGE}
              onPagePrev={() => goToPage(Math.max(0, currentPage - 1))}
              onPageNext={() => goToPage(Math.min(totalPages - 1, currentPage + 1))}
              onPageSelect={goToPage}
              onSortChange={handleSortChange}
            />
          )}
        </TopBarOffset>
      ) : (
        <Loading onAbort={() => navigate(ROUTES.home)} />
      )}
      {downloadAllConfirmOpen && (
        <DownloadAllConfirmModal
          chapterCount={uncachedItemIds.length}
          onStay={() => handleStartDownloadAll(false)}
          onGoToDownloadPage={() => handleStartDownloadAll(true)}
          onClose={() => setDownloadAllConfirmOpen(false)}
        />
      )}
      <ExportBookModalHost
        open={exportBookOpen}
        bookId={bookId}
        bookInfo={bookInfo}
        defaultSortOrder={sortOrder}
        defaultConversionMode={conversionMode}
        defaultDisplayVariant={displayVariant}
        showToast={showToast}
        onClose={() => setExportBookOpen(false)}
      />
    </PageWrapper>
  );
}

export default Catalog;
