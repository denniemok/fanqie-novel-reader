import React, { createContext, useContext, useCallback, useReducer, useRef, useEffect, useState } from 'react';
import { fetchItem } from '../services/api';
import { MAX_CONCURRENT_DOWNLOADS, BATCH_COOLDOWN_MS, RETRY_DELAY_MS } from '../utils/constants';
import { getUncachedItemIds } from '../utils/storage';
import { useToast } from './ToastContext';

/**
 * App-wide chapter download queue (fetchItem caches each chapter as a side effect).
 * Two modes share the queue: single chapters added via addToQueue, and one
 * "download all" batch per app that is fed in chunks from an effect below.
 * Batch progress is never tracked in state; it is re-derived from the chapter cache.
 */
const DownloadManagerContext = createContext(null);

// downloadAllStatus: null (no batch) | 'active' | 'stopped' | 'completed'.
// completedDownloads holds every item that finished, including failures; consumers
// use it only as a change signal to re-check the chapter cache.
function reducer(state, action) {
  switch (action.type) {
    case 'START':
      return {
        ...state,
        downloading: new Set([...state.downloading, action.itemId]),
      };
    case 'END':
      return {
        ...state,
        downloading: (() => {
          const next = new Set(state.downloading);
          next.delete(action.itemId);
          return next;
        })(),
        completedDownloads: new Set([...state.completedDownloads, action.itemId]),
      };
    case 'START_DOWNLOAD_ALL':
      return {
        ...state,
        downloadAllBookId: action.bookId,
        downloadAllItemIds: action.itemIds,
        downloadAllStatus: 'active',
      };
    case 'COMPLETE_DOWNLOAD_ALL':
      return {
        ...state,
        downloadAllStatus: 'completed',
      };
    case 'STOP_DOWNLOAD_ALL':
      return {
        ...state,
        downloadAllStatus: 'stopped',
      };
    case 'RESUME_DOWNLOAD_ALL':
      return {
        ...state,
        downloadAllStatus: 'active',
      };
    case 'DISMISS_DOWNLOAD_ALL':
      return {
        ...state,
        downloadAllBookId: null,
        downloadAllItemIds: [],
        downloadAllStatus: null,
      };
    default:
      return state;
  }
}

export function DownloadManagerProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, {
    downloading: new Set(),
    downloadAllBookId: null,
    downloadAllItemIds: [],
    downloadAllStatus: null,
    completedDownloads: new Set(),
  });
  const queueRef = useRef([]);
  const [queueLength, setQueueLength] = useState(0);
  const activeCountRef = useRef(0);
  const batchCooldownRef = useRef(null);
  const abortControllersRef = useRef(new Map());
  // Mirrors state.downloading but updated synchronously so processQueue /
  // addToQueue never read a stale snapshot from a closed-over state value.
  const downloadingRef = useRef(new Set());
  const { notifyError } = useToast();

  const syncQueueLength = useCallback(() => {
    setQueueLength(queueRef.current.length);
  }, []);

  const processQueue = useCallback(() => {
    const queue = queueRef.current;
    while (activeCountRef.current < MAX_CONCURRENT_DOWNLOADS && queue.length > 0) {
      const task = queue.shift();
      if (!task) break;
      const { bookId, itemId, forceRefresh } = task;
      // Use ref — not state.downloading — so we always read the current set
      // even when this callback is invoked from a stale closure in finally().
      if (downloadingRef.current.has(itemId)) continue;
      activeCountRef.current += 1;
      downloadingRef.current.add(itemId);
      dispatch({ type: 'START', itemId });
      const controller = new AbortController();
      abortControllersRef.current.set(itemId, controller);
      const { signal } = controller;

      const runFetch = () => fetchItem(itemId, { bookId, forceRefresh, signal });

      // One retry after RETRY_DELAY_MS, then give up and toast the error.
      // Aborts skip the retry and are not reported, since they come from stopDownloadAll.
      runFetch()
        .then(() => {})
        .catch((err) => {
          if (err.name === 'AbortError') throw err;
          return new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS)).then(() => {
            if (signal.aborted) throw new DOMException('The operation was aborted.', 'AbortError');
            return runFetch();
          });
        })
        .catch((err) => {
          if (err.name === 'AbortError') return;
          console.error('章節下載失敗：', itemId, err);
          notifyError(err, '章節下載失敗，請稍後再試。');
        })
        .finally(() => {
          // Free the slot and pull the next queued task, whether the fetch succeeded or not.
          abortControllersRef.current.delete(itemId);
          activeCountRef.current -= 1;
          downloadingRef.current.delete(itemId);
          dispatch({ type: 'END', itemId });
          processQueue();
        });
    }
    syncQueueLength();
  }, [notifyError, syncQueueLength]);

  const addToQueue = useCallback((bookId, itemId, forceRefresh = false) => {
    if (!itemId) return;
    if (downloadingRef.current.has(itemId)) return;
    const queue = queueRef.current;
    const existing = queue.find((t) => t.itemId === itemId);
    // Already queued: keep one entry, but let a later forceRefresh request win.
    if (existing) {
      existing.forceRefresh = existing.forceRefresh || forceRefresh;
      return;
    }
    queue.push({ bookId, itemId, forceRefresh });
    syncQueueLength();
    processQueue();
  }, [processQueue, syncQueueLength]);

  const isDownloading = useCallback(
    (itemId) => state.downloading.has(itemId),
    [state.downloading]
  );

  const startDownloadAll = useCallback((bookId, itemIds) => {
    if (!bookId || !itemIds || itemIds.length === 0) return;
    dispatch({ type: 'START_DOWNLOAD_ALL', bookId, itemIds });
    // Seed only the first chunk; the batch effect queues the rest after each cooldown.
    const batch = itemIds.slice(0, MAX_CONCURRENT_DOWNLOADS);
    batch.forEach((itemId) => addToQueue(bookId, itemId, false));
  }, [addToQueue]);

  // Aborts every in-flight fetch and empties the queue, so manually queued single
  // chapters are cancelled too, not just the batch.
  const stopDownloadAll = useCallback(() => {
    queueRef.current = [];
    setQueueLength(0);
    if (batchCooldownRef.current) {
      clearTimeout(batchCooldownRef.current);
      batchCooldownRef.current = null;
    }
    abortControllersRef.current.forEach((controller) => controller.abort());
    abortControllersRef.current.clear();
    // Ref is cleared here; the finally() blocks on aborted fetches will also
    // call delete() but that is idempotent, so no double-counting.
    downloadingRef.current.clear();
    dispatch({ type: 'STOP_DOWNLOAD_ALL' });
  }, []);

  const dismissDownloadAll = useCallback(() => {
    dispatch({ type: 'DISMISS_DOWNLOAD_ALL' });
  }, []);

  const isDownloadingAll = useCallback((bookId) => {
    return state.downloadAllBookId === bookId && state.downloadAllStatus === 'active';
  }, [state.downloadAllBookId, state.downloadAllStatus]);

  const resumeDownloadAll = useCallback(() => {
    if (!state.downloadAllBookId || state.downloadAllItemIds.length === 0) return;
    if (state.downloadAllStatus !== 'stopped') return;
    dispatch({ type: 'RESUME_DOWNLOAD_ALL' });
    getUncachedItemIds(state.downloadAllItemIds).then((uncachedItems) => {
      if (uncachedItems.length === 0) {
        dispatch({ type: 'COMPLETE_DOWNLOAD_ALL' });
        return;
      }
      const batch = uncachedItems.slice(0, MAX_CONCURRENT_DOWNLOADS);
      batch.forEach((itemId) => addToQueue(state.downloadAllBookId, itemId, false));
    });
  }, [state.downloadAllBookId, state.downloadAllItemIds, state.downloadAllStatus, addToQueue]);

  // Batch driver: re-runs whenever `downloading` changes. Once no uncached chapter of
  // the batch is in flight (the previous chunk has drained), wait BATCH_COOLDOWN_MS and
  // queue the next MAX_CONCURRENT_DOWNLOADS chapters. The pause keeps a full-book
  // download under the API rate limit (see DownloadGuide). When the cache reports
  // nothing left, the batch is marked completed.
  useEffect(() => {
    let cancelled = false;

    if (state.downloadAllStatus !== 'active' || !state.downloadAllBookId || state.downloadAllItemIds.length === 0) {
      if (batchCooldownRef.current) {
        clearTimeout(batchCooldownRef.current);
        batchCooldownRef.current = null;
      }
      return;
    }

    getUncachedItemIds(state.downloadAllItemIds)
      .then((uncachedItems) => {
        if (cancelled) return;
        if (uncachedItems.length === 0) {
          dispatch({ type: 'COMPLETE_DOWNLOAD_ALL' });
          return;
        }
        const currentlyDownloading = uncachedItems.some((id) => state.downloading.has(id));
        if (!currentlyDownloading) {
          if (batchCooldownRef.current) {
            clearTimeout(batchCooldownRef.current);
          }
          batchCooldownRef.current = setTimeout(() => {
            batchCooldownRef.current = null;
            if (cancelled) return;
            const batch = uncachedItems.slice(0, MAX_CONCURRENT_DOWNLOADS);
            batch.forEach((itemId) => addToQueue(state.downloadAllBookId, itemId, false));
          }, BATCH_COOLDOWN_MS);
        }
      });

    return () => {
      cancelled = true;
      if (batchCooldownRef.current) {
        clearTimeout(batchCooldownRef.current);
        batchCooldownRef.current = null;
      }
    };
  }, [state.downloadAllBookId, state.downloadAllItemIds, state.downloadAllStatus, state.downloading, addToQueue]);

  const value = {
    downloading: state.downloading,
    completedDownloads: state.completedDownloads,
    downloadAllBookId: state.downloadAllBookId,
    downloadAllItemIds: state.downloadAllItemIds,
    downloadAllStatus: state.downloadAllStatus,
    queueLength,
    addToQueue,
    isDownloading,
    startDownloadAll,
    stopDownloadAll,
    resumeDownloadAll,
    dismissDownloadAll,
    isDownloadingAll,
  };

  return (
    <DownloadManagerContext.Provider value={value}>
      {children}
    </DownloadManagerContext.Provider>
  );
}

export function useDownloadManager() {
  const ctx = useContext(DownloadManagerContext);
  if (!ctx) throw new Error('useDownloadManager must be used within DownloadManagerProvider');
  return ctx;
}
