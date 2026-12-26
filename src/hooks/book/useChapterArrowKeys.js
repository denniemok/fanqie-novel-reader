import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { buildChapterUrl } from '../../utils/navigation';

function isTyping(target) {
  return target instanceof HTMLElement
    && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

/** Left and right arrows open the previous and next chapter. Holding a key moves only once. */
export function useChapterArrowKeys({ bookId, prevItemId, nextItemId, disabled }) {
  const navigate = useNavigate();

  useEffect(() => {
    if (disabled) return undefined;
    const onKeyDown = (e) => {
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (isTyping(e.target)) return;
      const target = { ArrowLeft: prevItemId, ArrowRight: nextItemId }[e.key];
      if (!target) return;
      e.preventDefault();
      navigate(buildChapterUrl(target, bookId));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bookId, prevItemId, nextItemId, disabled, navigate]);
}
