import { useLayoutEffect } from 'react';
import { getReadingPosition, setReadingPosition } from '../../utils/storage';

const SAVE_DELAY_MS = 500;
const TOP = { index: -1, offset: 0 };

function getParagraphs(pane) {
  return pane.querySelectorAll('article > p');
}

/** First paragraph on screen, and how far into it the pane's top edge sits (0 to 1). */
function readAnchor(pane) {
  if (pane.scrollTop <= 0) return TOP;
  const paneTop = pane.getBoundingClientRect().top;
  const paragraphs = getParagraphs(pane);
  for (let index = 0; index < paragraphs.length; index += 1) {
    const rect = paragraphs[index].getBoundingClientRect();
    if (rect.bottom > paneTop && rect.height > 0) {
      return { index, offset: (paneTop - rect.top) / rect.height };
    }
  }
  return TOP;
}

function scrollToAnchor(pane, { index, offset }) {
  const paragraph = getParagraphs(pane)[index];
  if (!paragraph) {
    pane.scrollTop = 0;
    return;
  }
  const rect = paragraph.getBoundingClientRect();
  pane.scrollTop += rect.top - pane.getBoundingClientRect().top + offset * rect.height;
}

/**
 * Remembers where the reader stopped in each book's latest chapter and returns there
 * when that chapter is opened again. The place is a paragraph, not a scroll ratio, so
 * it survives changes of font, size, line height and screen; the same anchor keeps the
 * text in place whenever the layout reflows.
 * `ready` must be true only while the pane shows `itemId`, or another chapter's scroll
 * position would be saved under it. Without a bookId nothing is stored.
 */
export function useReadingPosition({ paneRef, bookId, itemId, ready }) {
  useLayoutEffect(() => {
    const pane = paneRef.current;
    const article = pane?.querySelector('article');
    if (!ready || !article) return undefined;

    const saved = bookId ? getReadingPosition(bookId) : null;
    let anchor = saved?.itemId === itemId ? saved : TOP;
    let saveTimer = null;
    let frame = null;

    const save = () => {
      clearTimeout(saveTimer);
      saveTimer = null;
      if (bookId) setReadingPosition(bookId, { itemId, index: anchor.index, offset: anchor.offset });
    };
    const flush = () => {
      if (saveTimer) save();
    };
    const onScroll = () => {
      frame ??= requestAnimationFrame(() => {
        frame = null;
        anchor = readAnchor(pane);
        saveTimer ??= setTimeout(save, SAVE_DELAY_MS);
      });
    };

    scrollToAnchor(pane, anchor);
    save();

    // Fires on web fonts arriving, reader settings and rotation.
    const observer = new ResizeObserver(() => scrollToAnchor(pane, anchor));
    observer.observe(article);
    pane.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', flush);

    return () => {
      cancelAnimationFrame(frame);
      flush();
      observer.disconnect();
      pane.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', flush);
    };
  }, [paneRef, bookId, itemId, ready]);
}
