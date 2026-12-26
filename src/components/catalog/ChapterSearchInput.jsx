import { Search, X } from 'lucide-react';
import { SearchBar, SearchClearBtn, SearchInput } from '../layout/BookToolbarStyles';

/** Search box for useChapterSearch, shared by the catalog page and the reader's drawer. */
function ChapterSearchInput({ query, onQueryChange }) {
  return (
    <SearchBar>
      <Search className="search-icon" aria-hidden />
      <SearchInput
        type="search"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="搜尋章節名稱或章數"
        aria-label="搜尋章節"
      />
      {query && (
        <SearchClearBtn type="button" onClick={() => onQueryChange('')} title="清除搜尋" aria-label="清除搜尋">
          <X aria-hidden />
        </SearchClearBtn>
      )}
    </SearchBar>
  );
}

export default ChapterSearchInput;
