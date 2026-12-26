import { useEffect, useState } from 'react';
import { detailCache, directoryCache } from '../../utils/cache';
import { getReadingProgress } from '../../utils/chapter-helpers';
import { getReadingHistory } from '../../utils/storage';

const RECENT_BOOKS_MAX = 5;

/**
 * Most recently read books as [{ entry, detail, progress }], from this device only: `detail`
 * and `progress` are null when the book isn't cached. The array is empty until history loads.
 */
export function useRecentBooks() {
  const [books, setBooks] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const history = await getReadingHistory();
      const recent = [...history]
        .sort((a, b) => (b.lastReadAt || 0) - (a.lastReadAt || 0))
        // Books only added to the shelf have no chapter to return to, so they don't take a place.
        .filter((entry, index) => index === 0 || entry.itemId)
        .slice(0, RECENT_BOOKS_MAX);
      const loaded = await Promise.all(recent.map(async (entry) => {
        const [detail, directory] = await Promise.all([
          detailCache.get(entry.bookId),
          directoryCache.get(entry.bookId),
        ]);
        return { entry, detail: detail ?? null, progress: getReadingProgress(entry, directory) };
      }));
      if (!cancelled) setBooks(loaded);
    })();
    return () => { cancelled = true; };
  }, []);

  return books;
}
