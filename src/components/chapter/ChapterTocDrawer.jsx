import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import ChapterSearchInput from '../catalog/ChapterSearchInput';
import { ModalOverlay, ModalTitleBar } from '../ui/ModalBase';
import { useChapterSearch } from '../../hooks/book/useChapterSearch';
import { getChapterTitle } from '../../utils/chapter-helpers';
import { buildCatalogUrl, buildChapterUrl } from '../../utils/navigation';
import { maybeConvert } from '../../utils/text/zh-convert';
import { modalScrollbarStyles } from '../../utils/styled/scrollbars';

// Rows share one height so only those on screen are rendered; books can pass 3000 chapters.
const ROW_HEIGHT = 48;
const OVERSCAN = 6;

const slideIn = keyframes`
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
`;

const Overlay = styled(ModalOverlay)`
  && { padding: 0; }
  align-items: stretch;
  justify-content: flex-end;
  overflow: hidden;
`;

const Drawer = styled.aside`
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: min(380px, 88vw);
  height: 100%;
  padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) 0;
  background: var(--background-color2);
  border-left: var(--retro-border-width) solid var(--border-color);
  box-shadow: var(--panel-shadow);
  outline: none;
  animation: ${slideIn} 0.24s var(--ease-out);

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const SearchArea = styled.div`
  flex-shrink: 0;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-color);
`;

const List = styled.div`
  position: relative;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  ${modalScrollbarStyles}
`;

const Row = styled(Link)`
  position: absolute;
  left: 0;
  right: 0;
  height: ${ROW_HEIGHT}px;
  box-sizing: border-box;
  padding: 0 20px;
  line-height: ${ROW_HEIGHT - 1}px;
  border-bottom: 1px solid var(--border-color);
  color: ${(p) => (p['aria-current'] ? 'var(--accent-color)' : 'var(--text-color)')};
  background: ${(p) => (p['aria-current'] ? 'var(--accent-soft)' : 'transparent')};
  font-size: 15px;
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  @media (hover: hover) {
    &:hover { color: var(--accent-color); }
  }
`;

const Empty = styled.p`
  margin: 0;
  padding: 32px 20px;
  color: var(--text-color-secondary);
  font-size: 14px;
  text-align: center;
`;

const CatalogLink = styled(Link)`
  flex-shrink: 0;
  padding: 14px 20px;
  border-top: 1px solid var(--border-color);
  color: var(--accent-color);
  font-size: 14px;
  text-align: center;
  text-decoration: none;
`;

/** Chapter list over the reader, opened at the current chapter. Mount it only while open. */
function ChapterTocDrawer({ bookId, itemId, itemDataList, conversionMode, onClose }) {
  const { query, setQuery, results } = useChapterSearch(itemDataList, conversionMode);
  const items = results ?? itemDataList;
  const searching = results !== null;
  const drawerRef = useRef(null);
  const listRef = useRef(null);
  const [view, setView] = useState({ top: 0, height: 0 });

  // Start at the current chapter, and at the first match while searching.
  useLayoutEffect(() => {
    const list = listRef.current;
    const current = itemDataList.findIndex((item) => String(item.item_id) === itemId);
    list.scrollTop = searching ? 0 : current * ROW_HEIGHT - (list.clientHeight - ROW_HEIGHT) / 2;
    setView({ top: list.scrollTop, height: list.clientHeight });
  }, [searching, itemDataList, itemId]);

  useEffect(() => {
    const opener = document.activeElement;
    drawerRef.current.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      opener?.focus?.();
    };
  }, [onClose]);

  const updateView = (e) => {
    setView({ top: e.currentTarget.scrollTop, height: e.currentTarget.clientHeight });
  };
  const first = Math.max(0, Math.floor(view.top / ROW_HEIGHT) - OVERSCAN);
  const last = Math.ceil((view.top + view.height) / ROW_HEIGHT) + OVERSCAN;

  return createPortal(
    <Overlay onClick={onClose}>
      <Drawer
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="目錄"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <ModalTitleBar title="目錄" onClose={onClose} />
        <SearchArea>
          <ChapterSearchInput query={query} onQueryChange={setQuery} />
        </SearchArea>
        <List ref={listRef} onScroll={updateView}>
          {items.length === 0 ? (
            <Empty>找不到相關章節</Empty>
          ) : (
            <div style={{ height: items.length * ROW_HEIGHT }}>
              {items.slice(first, last).map((item, i) => (
                <Row
                  key={item.item_id}
                  to={buildChapterUrl(item.item_id, bookId)}
                  style={{ top: (first + i) * ROW_HEIGHT }}
                  aria-current={String(item.item_id) === itemId ? 'page' : undefined}
                  onClick={onClose}
                >
                  {maybeConvert(getChapterTitle(item), conversionMode)}
                </Row>
              ))}
            </div>
          )}
        </List>
        <CatalogLink to={buildCatalogUrl(bookId)}>前往書籍頁面</CatalogLink>
      </Drawer>
    </Overlay>,
    document.body,
  );
}

export default ChapterTocDrawer;
