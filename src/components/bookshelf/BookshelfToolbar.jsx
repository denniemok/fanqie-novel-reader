import {
  Folders,
  Hand,
  ListChecks,
  Search,
  X,
} from 'lucide-react';
import SelectDropdown from '../ui/SelectDropdown';
import { BOOKSHELF_SORT_OPTIONS } from '../../utils/book/bookListSort';
import { ALL_TAB } from './constants';
import BookFilterPanel from '../book/BookFilterPanel';
import { PrimaryButton } from '../ui/PrimaryButton';
import { ManageButton, SelectAllButton, SelectionRow, SelectionStatus } from './styles';
import {
  ToolbarRoot,
  TabRow,
  Tab,
  TabInner,
  TabName,
  TabCount,
  SearchBar,
  SearchRow,
  SearchInput,
  SearchClearBtn,
  ToolbarRight,
  ViewToggle,
  SortUnit,
  SortTrailingBtn,
  BtnLabel,
  ToggleBtn,
  TOOLBAR_SORT_DROPDOWN_PROPS,
} from '../layout/BookToolbarStyles';
import ListGridViewToggle from '../layout/ListGridViewToggle';
import SortDirectionButton from '../layout/SortDirectionButton';
import { ScrollableTabBar } from '../layout/ScrollableTabBar';

/**
 * Bookshelf tabs, search, mode toggles, filter panel and sort/view controls.
 * In manage mode a selection row replaces everything below the tabs.
 * Presentational: all state and handlers come from BookshelfContent.
 * `filterItems` are the search-matched books, used for the filter chip counts.
 */
function BookshelfToolbar({
  activeTab,
  onActiveTabChange,
  readingHistory,
  collections,
  searchQuery,
  onSearchQueryChange,
  onOpenCollectionManagement,
  sortBy,
  onSortChange,
  sortDirection,
  onSortDirectionToggle,
  canReorder,
  reorderMode,
  hasSearch,
  hasActiveFilters,
  onReorderModeToggle,
  manageMode,
  onManageModeToggle,
  selectedCount,
  allBooksSelected,
  canSelectAll,
  onSelectAllToggle,
  viewMode,
  onViewModeChange,
  filterCategories,
  bookFilters,
  onBookFiltersChange,
  filtersExpanded,
  onFiltersExpandedChange,
  conversionMode,
  filterItems,
  getFilterMeta,
  filteredCount,
}) {
  return (
    <>
      <ToolbarRoot>
        <TabRow>
          <ScrollableTabBar>
            <Tab
              $active={activeTab === ALL_TAB}
              onClick={() => onActiveTabChange(ALL_TAB)}
              title={`全部 (${readingHistory.length})`}
            >
              <TabInner>
                <TabName>全部</TabName>
                <TabCount>({readingHistory.length})</TabCount>
              </TabInner>
            </Tab>
            {collections.map((col) => (
              <Tab
                key={col.id}
                $active={activeTab === col.id}
                onClick={() => onActiveTabChange(col.id)}
                title={`${col.name} (${col.bookIds.length})`}
              >
                <TabInner>
                  <TabName>{col.name}</TabName>
                  <TabCount>({col.bookIds.length})</TabCount>
                </TabInner>
              </Tab>
            ))}
          </ScrollableTabBar>
          <ViewToggle>
            <ToggleBtn
              type="button"
              onClick={onOpenCollectionManagement}
              title="管理收藏夾"
              aria-label="管理收藏夾"
            >
              <Folders />
              <BtnLabel>收藏夾</BtnLabel>
            </ToggleBtn>
          </ViewToggle>
        </TabRow>

        {!manageMode && (
          <>
            <SearchRow>
              <SearchBar>
                <Search className="search-icon" aria-hidden />
                <SearchInput
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchQueryChange(e.target.value)}
                  placeholder="搜尋書名、作者、簡介、標籤等"
                  aria-label="搜尋書名、作者、簡介、標籤等"
                />
                {searchQuery && (
                  <SearchClearBtn
                    type="button"
                    onClick={() => onSearchQueryChange('')}
                    title="清除搜尋"
                    aria-label="清除搜尋"
                  >
                    <X />
                  </SearchClearBtn>
                )}
              </SearchBar>
              <ViewToggle>
                <ManageButton
                  type="button"
                  onClick={onManageModeToggle}
                  title="管理書籍"
                  aria-label="管理書籍"
                >
                  <ListChecks />
                  管理
                </ManageButton>
              </ViewToggle>
            </SearchRow>

            <BookFilterPanel
              categories={filterCategories}
              filters={bookFilters}
              conversionMode={conversionMode}
              onFiltersChange={onBookFiltersChange}
              expanded={filtersExpanded}
              onExpandedChange={onFiltersExpandedChange}
              filterItems={filterItems}
              getFilterMeta={getFilterMeta}
              filteredCount={filteredCount}
              actions={
                <ToolbarRight>
                  <SortUnit>
                    <SelectDropdown
                      options={BOOKSHELF_SORT_OPTIONS}
                      value={sortBy}
                      onChange={onSortChange}
                      ariaLabel="書架排序方式"
                      hasTrailing={sortBy !== 'manual' || canReorder}
                      {...TOOLBAR_SORT_DROPDOWN_PROPS}
                    />
                    {/* Manual order has no direction, so it gets the reorder toggle instead;
                        hidden while searching/filtering because drag indexes assume the full list. */}
                    {sortBy !== 'manual' ? (
                      <SortDirectionButton
                        sortDirection={sortDirection}
                        onToggle={onSortDirectionToggle}
                      />
                    ) : canReorder && !hasSearch && !hasActiveFilters ? (
                      <SortTrailingBtn
                        type="button"
                        $active={reorderMode}
                        onClick={onReorderModeToggle}
                        title="調整排序"
                        aria-label="調整排序"
                        aria-pressed={reorderMode}
                      >
                        <Hand />
                        <BtnLabel>調整順序</BtnLabel>
                      </SortTrailingBtn>
                    ) : null}
                  </SortUnit>
                  <ListGridViewToggle viewMode={viewMode} onViewModeChange={onViewModeChange} />
                </ToolbarRight>
              }
            />
          </>
        )}
      </ToolbarRoot>
      {manageMode && (
        <SelectionRow>
          <SelectionStatus role="status">
            {selectedCount === 0 ? '點選書籍，可多選' : `已選 ${selectedCount} 本`}
          </SelectionStatus>
          <SelectAllButton type="button" disabled={!canSelectAll} onClick={onSelectAllToggle}>
            {allBooksSelected ? '取消全選' : '全選'}
          </SelectAllButton>
          <PrimaryButton type="button" onClick={onManageModeToggle}>完成</PrimaryButton>
        </SelectionRow>
      )}
    </>
  );
}

export default BookshelfToolbar;
