import { ChevronLeft, ChevronRight } from 'lucide-react';
import styled from 'styled-components';
import { TopBarOffset } from '../layout/PageContent';
import EmptyHint from '../ui/EmptyHint';
import BookInfo from '../book/BookInfo';
import CommentsActionBar from './CommentsActionBar';
import CommentThread from './CommentThread';

const Section = styled.div`
  padding: 8px 0 24px;
`;

const SectionTitle = styled.h1`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-family: var(--display-font-family);
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--text-color);
  margin: 10px 0 24px;

  @media (max-width: 480px) {
    font-size: 18px;
    margin-bottom: 20px;
  }
`;

// `convertedContext` is the API's free-text `context` summary for the comment list, already zh-converted.
function CommentStatsHeading({ commentCnt, convertedContext }) {
  if (!(commentCnt > 0 || convertedContext)) return null;

  return (
    <SectionTitle>
      {commentCnt > 0 && <span>共 {commentCnt} 則評論</span>}
      {commentCnt > 0 && convertedContext && <span> · </span>}
      {convertedContext && <span>{convertedContext}</span>}
    </SectionTitle>
  );
}

const CommentList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Pagination = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 24px;
  padding: 16px 0;
`;

/** Comment tools when book details are unavailable, so refresh is always reachable. */
const ToolRow = styled.div`
  display: flex;
  gap: 8px;
`;

const PaginationButton = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  min-height: 44px;
  border-radius: var(--border-radius-sm);
  border: 1px solid var(--border-color);
  background: var(--background-color2);
  color: var(--text-color);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover:not(:disabled) {
    background: var(--hover-background-color);
    border-color: var(--accent-color);
    color: var(--accent-color);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  svg {
    width: 18px;
    height: 18px;
  }
`;

const PageInfo = styled.span`
  font-size: 14px;
  color: var(--text-color-secondary);
`;

const ListLoading = styled.p`
  margin: 0;
  padding: 48px 0;
  text-align: center;
  font-size: 15px;
  color: var(--text-color-secondary);
`;

/**
 * Body of the Comments page: book header (or a bare tool row if book details failed),
 * the comment list and prev/next paging. Stateless; data and paging come from pages/Comments.jsx.
 * The API only reports has_more, not a page count, so the pager shows the current page alone.
 */
function CommentsContent({
  bookId,
  bookInfo,
  comments,
  commentCnt,
  convertedContext,
  page,
  canGoPrev,
  canGoNext,
  onPrevPage,
  onNextPage,
  onRefresh,
  conversionMode,
  pageLoading = false,
}) {
  return (
    <TopBarOffset>
      {bookInfo ? (
        <BookInfo
          bookInfo={bookInfo}
          conversionMode={conversionMode}
          action={<CommentsActionBar bookId={bookId} onRefresh={onRefresh} refreshing={pageLoading} />}
        />
      ) : (
        <ToolRow>
          <CommentsActionBar bookId={bookId} onRefresh={onRefresh} refreshing={pageLoading} />
        </ToolRow>
      )}
      <Section>
        <CommentStatsHeading commentCnt={commentCnt} convertedContext={convertedContext} />
        {/* Page changes and refreshes swap only the list for a loading line; the header stays put. */}
        {pageLoading ? (
          <ListLoading>載入中…</ListLoading>
        ) : comments.length === 0 ? (
          <EmptyHint>目前沒有評論</EmptyHint>
        ) : (
          <CommentList>
              {comments.map((item, idx) => (
                <CommentThread
                  key={item.comment_id ?? idx}
                  comment={item}
                  conversionMode={conversionMode}
                />
              ))}
          </CommentList>
        )}
        <Pagination>
          <PaginationButton
            type="button"
            onClick={onPrevPage}
            disabled={!canGoPrev || pageLoading}
            title="上一頁"
          >
            <ChevronLeft size={18} />
          </PaginationButton>
          <PageInfo>第 {page} 頁</PageInfo>
          <PaginationButton
            type="button"
            onClick={onNextPage}
            disabled={!canGoNext || pageLoading}
            title="下一頁"
          >
            <ChevronRight size={18} />
          </PaginationButton>
        </Pagination>
      </Section>
    </TopBarOffset>
  );
}

export default CommentsContent;
