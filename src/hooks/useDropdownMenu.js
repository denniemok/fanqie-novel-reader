import { useState, useRef, useEffect, useLayoutEffect } from 'react';

/**
 * Open state and refs for a dropdown, closing it on any mousedown outside the
 * trigger wrapper and the menu (the menu may be portaled to document.body).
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
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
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
