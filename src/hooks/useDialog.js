import { useEffect, useRef } from 'react';

const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]';

// Dialogs can stack (a delete confirmation over a list); only the top one takes keys.
const openDialogs = [];

/** Stops the page behind from scrolling. The gutter keeps the page from shifting sideways. */
function lockPageScroll(locked) {
  const root = document.documentElement;
  const hasScrollbar = window.innerWidth > root.clientWidth;
  root.style.scrollbarGutter = locked && hasScrollbar ? 'stable' : '';
  root.style.overflow = locked ? 'hidden' : '';
}

/** Moves focus past either end back to the other, or into the dialog when it is elsewhere. */
function keepTabInside(e, dialog) {
  const items = [...dialog.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length > 0);
  if (items.length === 0) {
    e.preventDefault();
    return;
  }
  const edge = e.shiftKey ? items[0] : items[items.length - 1];
  const active = document.activeElement;
  const inside = dialog.contains(active) && active !== dialog;
  if (inside && active !== edge) return;
  e.preventDefault();
  (e.shiftKey ? items[items.length - 1] : items[0]).focus();
}

/**
 * Keyboard and scroll behaviour for a modal element: Escape closes it, Tab stays inside,
 * the page behind stays still, and focus returns to where it was. Use it in a component
 * that is mounted only while open; the element needs tabIndex={-1}.
 */
export function useDialog(ref, onClose) {
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; });

  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    if (openDialogs.length === 0) lockPageScroll(true);
    openDialogs.push(dialog);
    if (!dialog.contains(opener)) dialog.focus({ preventScroll: true });

    const onKeyDown = (e) => {
      // Escape during Chinese input only dismisses the suggestions.
      if (e.defaultPrevented || e.isComposing || openDialogs.at(-1) !== dialog) return;
      if (e.key === 'Escape') onCloseRef.current?.();
      if (e.key === 'Tab') keepTabInside(e, dialog);
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      openDialogs.splice(openDialogs.indexOf(dialog), 1);
      if (openDialogs.length === 0) lockPageScroll(false);
      opener?.focus?.({ preventScroll: true });
    };
  }, [ref]);
}
