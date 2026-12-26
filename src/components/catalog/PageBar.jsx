import { ArrowDownZA, ArrowUpAZ, ChevronLeft, ChevronRight, ListChecks } from 'lucide-react';
import styled from 'styled-components';
import SelectDropdown from '../ui/SelectDropdown';
import { retroGlassControlBase, retroGlassControlHover, catalogInsetBarSurface, catalogDividerBottom, catalogDividerTop } from '../../utils/styled/retro';
import { DropdownOptionLine } from '../../utils/styled/dropdown';

const Bar = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  ${catalogInsetBarSurface}
  ${catalogDividerBottom}

  /* The bottom bar (last in the panel) swaps its divider to the top edge. */
  &:last-child {
    border-bottom: none;
    ${catalogDividerTop}
  }

  @media (max-width: 400px) {
    padding: 12px 10px;
  }
`;

const PaginationGroup = styled.div`
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;

  /* Five controls must fit a 320px phone: 4 × 40 + 80 + 4 × 6 = 264px. */
  @media (max-width: 400px) {
    gap: 6px;
  }
`;

export const NavButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  width: 40px;
  height: 40px;
  box-sizing: border-box;
  border-radius: var(--border-radius-sm);
  color: var(--text-color);
  cursor: pointer;
  flex-shrink: 0;
  ${retroGlassControlBase}
  ${retroGlassControlHover}

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  ${(p) =>
    p.$active &&
    `
    &, &:hover:not(:disabled) {
      background: var(--accent-soft);
      border-color: color-mix(in srgb, var(--accent-color) 40%, transparent);
      color: var(--accent-color);
    }
  `}

  svg {
    width: 18px;
    height: 18px;
  }
`;

const PageLine = DropdownOptionLine;

const OptionLine = DropdownOptionLine;

const RangeBracket = styled.span`
  color: var(--text-color-secondary);
  font-size: 13px;
`;

function PageOptionLabel({ pageNumber, rangeStart, rangeEnd, showRange = false }) {
  if (showRange) {
    return (
      <OptionLine>
        第 {pageNumber} 頁{' '}
        <RangeBracket>( {rangeStart} - {rangeEnd} )</RangeBracket>
      </OptionLine>
    );
  }

  return <PageLine>第 {pageNumber} 頁</PageLine>;
}

// Page picker: the closed trigger shows only "第 N 頁" to stay narrow; the menu also shows
// each page's chapter range. Option values are display-page indexes as strings.
export function PageDropdown({ pageOptions, currentPage, onPageSelect, openUpward = false }) {
  // Fall back to the first page if currentPage is out of range (e.g. while the list shrinks).
  const selected = pageOptions.find((opt) => opt.value === String(currentPage)) ?? pageOptions[0];

  return (
    <SelectDropdown
      options={pageOptions}
      value={String(currentPage)}
      onChange={(next) => onPageSelect(Number(next))}
      ariaLabel={`第 ${selected.pageNumber} 頁，${selected.rangeStart} - ${selected.rangeEnd}`}
      menuAriaLabel="章節頁面"
      openUpward={openUpward}
      retro
      triggerMinHeight={40}
      triggerMinWidthMobile={80}
      renderValue={(opt) => <PageOptionLabel pageNumber={opt.pageNumber} />}
      renderOption={(opt) => (
        <PageOptionLabel
          pageNumber={opt.pageNumber}
          rangeStart={opt.rangeStart}
          rangeEnd={opt.rangeEnd}
          showRange
        />
      )}
    />
  );
}

export function SortButton({ sortOrder, onClick }) {
  return (
    <NavButton
      type="button"
      title={sortOrder === 'ascending' ? '遞增排序' : '遞減排序'}
      onClick={onClick}
      style={sortOrder === 'descending' ? { color: 'var(--accent-color)' } : undefined}
    >
      {sortOrder === 'ascending' ? <ArrowUpAZ size={18} /> : <ArrowDownZA size={18} />}
    </NavButton>
  );
}

/**
 * Catalog pagination bar: prev, manage toggle, page picker, sort toggle, next.
 * Stateless; CatalogChapterList renders two (top and bottom) from the same props.
 * `pageOptions` come from getPageOptions in utils/book/catalogPagination.js.
 * The manage button is only rendered when `onManageModeToggle` is passed.
 */
function PageBar({
  currentPage,
  pageOptions,
  canGoPrev,
  canGoNext,
  onPagePrev,
  onPageNext,
  onPageSelect,
  sortOrder,
  onSortChange,
  menuOpensUp = false,
  manageMode = false,
  onManageModeToggle,
}) {
  const manageButton = onManageModeToggle && (
    <NavButton
      type="button"
      title={manageMode ? '退出管理' : '管理章節'}
      aria-label={manageMode ? '退出管理' : '管理章節'}
      aria-pressed={manageMode}
      $active={manageMode}
      onClick={onManageModeToggle}
    >
      <ListChecks size={18} />
    </NavButton>
  );

  return (
    <Bar>
      <PaginationGroup>
        <NavButton type="button" title="上一頁" onClick={onPagePrev} disabled={!canGoPrev}>
          <ChevronLeft size={18} />
        </NavButton>
        {manageButton}
        <PageDropdown
          pageOptions={pageOptions}
          currentPage={currentPage}
          onPageSelect={onPageSelect}
          openUpward={menuOpensUp}
        />
        <SortButton sortOrder={sortOrder} onClick={onSortChange} />
        <NavButton type="button" title="下一頁" onClick={onPageNext} disabled={!canGoNext}>
          <ChevronRight size={18} />
        </NavButton>
      </PaginationGroup>
    </Bar>
  );
}

export default PageBar;
