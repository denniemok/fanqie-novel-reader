import { useState, useEffect } from 'react';
import { detailCache } from '../../utils/cache';
import { extractBookListSortMeta } from '../../utils/book/bookListSort';

export function useBookshelfSortMeta(bookIds, sortBy) {
  const [metaMap, setMetaMap] = useState({});

  const bookIdsKey = bookIds.join(',');

  useEffect(() => {
    if (sortBy === 'manual' || !bookIds.length) {
      setMetaMap({});
      return undefined;
    }

    let cancelled = false;

    (async () => {
      const entries = await Promise.all(
        bookIds.map(async (bookId) => {
          const detail = await detailCache.get(bookId);
          return [bookId, extractBookListSortMeta(detail)];
        })
      );
      if (!cancelled) {
        setMetaMap(Object.fromEntries(entries));
      }
    })();

    return () => {
      cancelled = true;
    };
    // Keyed by the joined ids so a new array with the same books doesn't refetch every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookIdsKey, sortBy]);

  return metaMap;
}
