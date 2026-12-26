import { useEffect, useState } from 'react';
import { directoryCache } from '../../utils/cache';
import { getReadingProgress } from '../../utils/chapter-helpers';

/**
 * Reading progress by book id, for books with a last-read chapter and a cached directory.
 * `refreshKey` changes when a book is refreshed, since its directory may have grown.
 */
export function useBookshelfProgress(readingHistory, refreshKey) {
  const [progressMap, setProgressMap] = useState({});

  // Sorted, so dragging books into a new order doesn't read every directory again.
  const historyKey = readingHistory.map(({ bookId, itemId }) => `${bookId}:${itemId}`).sort().join(',');

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const entries = await Promise.all(
        readingHistory
          .filter(({ itemId }) => itemId)
          .map(async (entry) => [
            entry.bookId,
            getReadingProgress(entry, await directoryCache.get(entry.bookId)),
          ])
      );
      if (!cancelled) setProgressMap(Object.fromEntries(entries));
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- historyKey stands in for readingHistory
  }, [historyKey, refreshKey]);

  return progressMap;
}
