import { useState, useCallback, useEffect, useRef } from 'react';
import { useToast } from '../../contexts/ToastContext';
import { fetchItem } from '../../services/api';
import { fetchBookDetailAndDirectory } from '../../utils/api-helpers';
import { buildNovelDataFromDirectory } from '../../utils/chapter-helpers';
import { setLastReadChapter } from '../../utils/storage';
import { formatErrorMessage } from '../../utils/errors';

export function useChapterLoader(itemId, bookId) {
  const { notifyWarning } = useToast();
  const [error, setError] = useState(null);
  const [chapterData, setChapterData] = useState(null);
  const [bookInfo, setBookInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const userFetchAbortRef = useRef(null);
  const requestIdRef = useRef(0);
  // Tracks whether we have already-loaded data so refresh failures can keep
  // the reader visible instead of replacing it with a full-page error.
  const hasDataRef = useRef(false);

  const loadChapter = useCallback((forceRefresh = false, signal) => {
    if (!itemId) return;

    const requestId = ++requestIdRef.current;

    const effectiveSignal = signal ?? (() => {
      userFetchAbortRef.current?.abort();
      const controller = new AbortController();
      userFetchAbortRef.current = controller;
      return controller.signal;
    })();

    setLoading(true);
    setError(null);

    const loadPromise = bookId
      ? Promise.all([
          fetchItem(itemId, { bookId, forceRefresh, signal: effectiveSignal }),
          fetchBookDetailAndDirectory(bookId, { forceRefresh: false, signal: effectiveSignal }),
        ]).then(([contentRes, bookLoad]) => {
          const contentData = contentRes;
          const mergedBookInfo = bookLoad.merged;
          const novelData = buildNovelDataFromDirectory(itemId, bookId, mergedBookInfo.item_data_list);
          return {
            chapterData: { ...contentData, item_id: itemId, novel_data: novelData },
            bookInfo: mergedBookInfo,
            partialLoadMessage: bookLoad.partialLoadMessage,
          };
        })
      : fetchItem(itemId, { forceRefresh, signal: effectiveSignal }).then((response) => ({
          chapterData: { ...response, item_id: itemId },
          bookInfo: null,
        }));

    loadPromise
      .then(({ chapterData: data, bookInfo: info, partialLoadMessage }) => {
        if (requestId !== requestIdRef.current) return;
        hasDataRef.current = true;
        setChapterData(data);
        setBookInfo(info);
        if (partialLoadMessage) notifyWarning(partialLoadMessage);
        if (bookId && itemId) {
          void setLastReadChapter(bookId, itemId);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        if (requestId !== requestIdRef.current) return;
        console.error('獲取章節內容失敗:', itemId, err);
        const msg = formatErrorMessage(err, '獲取章節內容失敗，來到沒有內容的荒原，請返回目錄重試！');
        if (forceRefresh && hasDataRef.current) {
          // Refresh failed but the reader already has content — keep it visible
          // and inform the user via a non-destructive warning toast.
          notifyWarning(msg);
        } else {
          setError(msg);
        }
        setLoading(false);
      });
  }, [itemId, bookId, notifyWarning]);

  useEffect(() => {
    return () => userFetchAbortRef.current?.abort();
  }, []);

  useEffect(() => {
    if (!itemId) return;
    userFetchAbortRef.current?.abort();
    hasDataRef.current = false;
    setChapterData(null);
    setLoading(true);
    setError(null);
    const controller = new AbortController();
    loadChapter(false, controller.signal);
    return () => {
      controller.abort();
      userFetchAbortRef.current?.abort();
    };
  }, [itemId, loadChapter]);

  return {
    error,
    chapterData,
    bookInfo,
    loading,
    loadChapter,
  };
}
