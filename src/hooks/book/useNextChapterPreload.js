import { useEffect } from 'react';
import { fetchItem } from '../../services/api';

// Everyone on the default mirror shares one request limit, so only fetch ahead for a
// reader who is nearly done and has stayed a while, not for someone flicking through.
const PRELOAD_AT = 0.8;
const MIN_READING_MS = 10_000;

/** Caches the next chapter near the end of this one. Failures are silent: opening it fetches again. */
export function useNextChapterPreload({ paneRef, bookId, nextItemId, ready }) {
  useEffect(() => {
    const pane = paneRef.current;
    if (!ready || !nextItemId || !pane) return undefined;

    let armed = false;
    const check = () => {
      if (!armed || (pane.scrollTop + pane.clientHeight) / pane.scrollHeight < PRELOAD_AT) return;
      pane.removeEventListener('scroll', check);
      fetchItem(nextItemId, { bookId }).catch(() => {});
    };
    const timer = setTimeout(() => {
      armed = true;
      check();
    }, MIN_READING_MS);
    pane.addEventListener('scroll', check, { passive: true });

    return () => {
      clearTimeout(timer);
      pane.removeEventListener('scroll', check);
    };
  }, [paneRef, bookId, nextItemId, ready]);
}
