import { useState, useRef, useEffect, useLayoutEffect } from 'react';

/**
 * Open state and refs for a dropdown, closing it on any mousedown outside the
 * trigger wrapper and the menu (the menu may be portaled to document.body).
 * Opening moves focus to the selected option; arrow keys move through the menu, and
 * Escape or Tab closes it with focus back on the trigger.
 * @returns {{ open: boolean, setOpen: Function, triggerRef: object, menuRef: object }}
 */
export function useDropdownMenu() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (e) => {
      if (triggerRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    const handleKeyDown = (e) => {
      const menu = menuRef.current;
      if (!menu) return;
      if (e.key === 'Escape' || e.key === 'Tab') {
        // Claims Escape before a surrounding dialog; Tab then carries on from the trigger.
        if (e.key === 'Escape') e.preventDefault();
        triggerRef.current?.querySelector('button')?.focus();
        setOpen(false);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const items = [...menu.querySelectorAll('button')];
        const step = e.key === 'ArrowDown' ? 1 : -1;
        items.at((items.indexOf(document.activeElement) + step) % items.length)?.focus();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open]);

  // Once the menu has been positioned, which can take a second render.
  useEffect(() => {
    if (!open) return undefined;
    const frame = requestAnimationFrame(() => {
      const menu = menuRef.current;
      (menu?.querySelector('[aria-selected="true"]') ?? menu?.querySelector('button'))?.focus();
    });
    const trigger = triggerRef.current;
    return () => {
      cancelAnimationFrame(frame);
      // The focused option is gone once something is picked.
      if (document.activeElement === document.body) trigger?.querySelector('button')?.focus({ preventScroll: true });
    };
  }, [open]);

  return { open, setOpen, triggerRef, menuRef };
}

/**
 * While `active`, run `reposition` once before paint and again on window resize
 * or any scroll (capture phase, so scrolling inner containers counts too).
 * Keeps a portaled menu pinned to its trigger. `reposition` should be stable
 * (wrap it in useCallback), or the listeners are re-attached every render.
 */
export function useRepositionWhileOpen(active, reposition) {
  useLayoutEffect(() => {
    if (!active) return undefined;
    reposition();
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, true);
    return () => {
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', reposition, true);
    };
  }, [active, reposition]);
}
