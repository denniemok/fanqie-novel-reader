import { useBookLoader } from '../book/useBookLoader';
import { useErrorToast } from '../useErrorToast';
import { useConvertedText } from '../useConvertedText';
import { useBookDisplayVariant } from '../../contexts/BookDisplayVariantContext';
import { resolveBookDisplay } from '../../utils/book/bookInfo';

export function useBookshelfBookCard({
  bookId,
  bookDataVersion = 0,
  bulkRefreshing = false,
  reorderMode,
  selectionMode = false,
  isSelected = false,
  onToggleSelect,
  conversionMode,
  canClick,
  onClick,
  showActions = false,
  isAllTab = true,
  onAddToCollection,
  onDownload,
  onExport,
  onRefreshClick,
  onDeleteClick,
  onDeleteLocalDataClick,
}) {
  const { bookInfo, isLoading, refetch, isRefreshing: hookRefreshing, error } = useBookLoader(bookId, {
    detailOnly: true,
    bookDataVersion,
  });
  const isRefreshing = hookRefreshing || bulkRefreshing;
  useErrorToast(error);

  const { variant } = useBookDisplayVariant();
  const { book_name } = resolveBookDisplay(bookInfo?.book_info || bookInfo || {}, variant, bookId);
  const bookName = useConvertedText(book_name, conversionMode);

  const handleCardClick = () => {
    if (reorderMode) return;
    if (selectionMode) {
      onToggleSelect?.();
      return;
    }
    if (canClick && !canClick()) return;
    onClick?.();
  };

  const cardProps = {
    onClick: handleCardClick,
    // In manage mode the whole card is one checkbox.
    ...(selectionMode && {
      role: 'checkbox',
      tabIndex: 0,
      'aria-checked': isSelected,
      'aria-label': bookName || bookId,
      'aria-disabled': isRefreshing,
      onKeyDown: (e) => {
        if (e.key !== ' ' && e.key !== 'Enter') return;
        e.preventDefault();
        if (!e.repeat && !isRefreshing) handleCardClick();
      },
    }),
  };

  const showItemActions = showActions && !selectionMode && !reorderMode;
  const actionProps = {
    bookId,
    bookInfo,
    isAllTab,
    isRefreshing,
    onAddToCollection,
    onDownload,
    onExport,
    onRefreshClick,
    refetch,
    onDeleteClick,
    onDeleteLocalDataClick,
  };

  return {
    bookInfo,
    isLoading,
    isRefreshing,
    bookName,
    cardProps,
    showItemActions,
    actionProps,
  };
}
