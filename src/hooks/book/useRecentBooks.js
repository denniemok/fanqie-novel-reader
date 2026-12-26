import { useEffect, useState } from 'react';
import { chapterCache, detailCache, directoryCache } from '../../utils/cache';
import { getReadingProgress } from '../../utils/chapter-helpers';
import { getReadingHistory, getReadingPosition } from '../../utils/storage';

const RECENT_BOOKS_MAX = 5;

/** Raw text of the last-read chapter and the paragraph reached, or null when not on this device. */
async function getStoppedAt({ bookId, itemId }) {
  const position = getReadingPosition(bookId);
  if (!itemId || position?.itemId !== itemId) return null;
  const content = await chapterCache.get(itemId);
  return content ? { content, paragraph: Math.max(0, position.index) } : null;
}

/**
 * Most recently read books as [{ entry, detail, progress, stoppedAt }], from this device only:
 * the last three are null when not cached, and only the first book gets `stoppedAt`.
 * The array is empty until history loads.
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
      const loaded = await Promise.all(recent.map(async (entry, index) => {
        const [detail, directory, stoppedAt] = await Promise.all([
          detailCache.get(entry.bookId),
          directoryCache.get(entry.bookId),
          index === 0 ? getStoppedAt(entry) : null,
        ]);
        return { entry, detail: detail ?? null, progress: getReadingProgress(entry, directory), stoppedAt };
      }));
      if (!cancelled) setBooks(loaded);
    })();
    return () => { cancelled = true; };
  }, []);

  return books;
}
