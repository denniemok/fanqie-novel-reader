import styled from 'styled-components';
import { GripVertical, Loader2, Check } from 'lucide-react';
import BookInfo, { MetaRow } from '../book/BookInfo';
import { useBookshelfBookCard } from '../../hooks/bookshelf/useBookshelfBookCard';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { shimmerStyle } from '../../utils/styled/animations';
import { bookCardSurface } from '../../utils/styled/bookCard';
import { CardLoadingOverlay } from '../book/CardActionButton';
import { BookQuickActions } from '../book/BookQuickActions';
import {
  CardActionBarScroll,
  CardActionOverlay,
  CardActionFooter,
  cardActionBarHandlers,
  CARD_ACTION_FOOTER_MEDIA_QUERY,
} from '../layout/CardActionBarLayout';
import BookRefreshError from '../book/BookRefreshError';
import { selectableCard, SelectionMark } from './styles';

const SkeletonCard = styled.div`
  display: flex;
  width: 100%;
  box-sizing: border-box;
  padding: 20px;
  gap: 20px;
  border-radius: var(--border-radius);
  background-color: var(--card-surface);
  border: var(--retro-border-width) solid var(--border-color);

  @media (max-width: 480px) {
    padding: 16px;
    gap: 16px;
  }
`;

const SkeletonCover = styled.div`
  width: 106px;
  height: 141px;
  flex-shrink: 0;
  border-radius: var(--border-radius-xs);
  background-color: var(--cover-bg);
  ${shimmerStyle}

  @media (max-width: 480px) {
    width: 102px;
    height: 136px;
  }
`;

const SkeletonText = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  justify-content: center;
`;

const SkeletonLine = styled.div`
  height: ${(p) => p.$height || '14px'};
  width: ${(p) => p.$width || '100%'};
  border-radius: var(--border-radius-sm);
  ${shimmerStyle}
`;

const Card = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  box-sizing: border-box;
  align-items: stretch;
  gap: 0;
  ${bookCardSurface}
  cursor: pointer;
  position: relative;
  overflow: hidden;
  pointer-events: ${(p) => (p.$disabled ? 'none' : 'auto')};
  opacity: ${(p) => (p.$disabled ? 0.7 : 1)};

  ${selectableCard}

  ${(p) => p.$isDragging && `
    outline: 1px dashed var(--accent-color);
    outline-offset: -4px;
  `}
`;

const CardMainRow = styled.div`
  display: flex;
  align-items: stretch;
  flex: 1;
  min-width: 0;
`;

const CardBody = styled.div`
  display: flex;
  flex: 1;
  min-width: 0;
  padding: 20px;
  gap: 20px;

  /* A long date tag must not stretch the row past a narrow card. */
  ${MetaRow} {
    max-width: 100%;
  }

  @media (max-width: 480px) {
    padding: 16px;
    gap: 16px;
  }
`;

const DragHandle = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 36px;
  align-self: stretch;
  background: transparent;
  border-right: 1px solid var(--border-color);
  color: var(--text-color-secondary);
  touch-action: none;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;

  &:active {
    cursor: grabbing;
    color: var(--accent-color);
    background: var(--background-color2);
  }

  svg {
    width: 18px;
    height: 18px;
  }

  @media (max-width: 480px) {
    width: 32px;

    svg {
      width: 16px;
      height: 16px;
    }
  }
`;

const SelectionColumn = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  padding-left: 16px;

  /* The body's own padding is the gap to the cover. */
  @media (max-width: 480px) {
    padding-left: 12px;
  }
`;

/**
 * List (row) card for one bookshelf book. Loading, click and quick-action logic
 * lives in useBookshelfBookCard, shared with BookshelfBookGridCard; this file is layout.
 */
function BookshelfBookListCard({
  bookId,
  onClick,
  onRefreshClick,
  onDeleteClick,
  onDeleteLocalDataClick,
  onAddToCollection,
  onDownload,
  onExport,
  isAllTab = true,
  conversionMode,
  dragHandleProps,
  isDragging,
  canClick,
  reorderMode,
  selectionMode = false,
  isSelected = false,
  onToggleSelect,
  bulkRefreshing = false,
  refreshError,
  bookDataVersion = 0,
  progress,
  showActions = false,
}) {
  const {
    bookInfo,
    isLoading,
    isRefreshing,
    cardProps,
    showItemActions,
    actionProps,
  } = useBookshelfBookCard({
    bookId,
    bookDataVersion,
    bulkRefreshing,
    reorderMode,
    selectionMode,
    isSelected,
    onToggleSelect,
    conversionMode,
    canClick,
    onClick,
    showActions,
    isAllTab,
    onAddToCollection,
    onDownload,
    onExport,
    onRefreshClick,
    onDeleteClick,
    onDeleteLocalDataClick,
  });
  // Narrow screens: quick actions move from an overlay on the card to a footer row below it.
  const useActionFooter = useMediaQuery(CARD_ACTION_FOOTER_MEDIA_QUERY);

  // No data and not loading means the load failed; the hook already toasts the error.
  if (!bookInfo) {
    if (isLoading) {
      return (
        <SkeletonCard>
          <SkeletonCover />
          <SkeletonText>
            <SkeletonLine $height="22px" $width="70%" />
            <SkeletonLine $height="14px" $width="40%" />
            <SkeletonLine $height="13px" $width="90%" />
            <SkeletonLine $height="13px" $width="75%" />
            <SkeletonLine $height="20px" $width="50%" />
          </SkeletonText>
        </SkeletonCard>
      );
    }
    return null;
  }

  return (
    <Card
      {...cardProps}
      $disabled={isRefreshing}
      $isDragging={isDragging}
      $still={reorderMode || isDragging}
      $selected={selectionMode && isSelected}
    >
      {isRefreshing && (
        <CardLoadingOverlay>
          <Loader2 />
        </CardLoadingOverlay>
      )}
      <CardMainRow>
        {dragHandleProps && (
          <DragHandle {...dragHandleProps} aria-label="拖曳排序">
            <GripVertical />
          </DragHandle>
        )}
        {selectionMode && (
          <SelectionColumn>
            <SelectionMark $selected={isSelected} aria-hidden>
              <Check />
            </SelectionMark>
          </SelectionColumn>
        )}
        {showItemActions && !useActionFooter && (
          <CardActionOverlay {...cardActionBarHandlers}>
            <CardActionBarScroll>
              <BookQuickActions {...actionProps} />
            </CardActionBarScroll>
          </CardActionOverlay>
        )}
        <CardBody>
          <BookInfo
            bookInfo={bookInfo}
            conversionMode={conversionMode}
            variant="compact"
            progress={progress}
          />
        </CardBody>
      </CardMainRow>
      {showItemActions && useActionFooter && (
        <CardActionFooter {...cardActionBarHandlers}>
          <CardActionBarScroll>
            <BookQuickActions {...actionProps} />
          </CardActionBarScroll>
        </CardActionFooter>
      )}
      <BookRefreshError message={refreshError} />
    </Card>
  );
}

export default BookshelfBookListCard;
