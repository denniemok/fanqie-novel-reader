import { useSearchParams, Navigate } from 'react-router-dom';
import NavPageLayout from '../components/layout/NavPageLayout';
import PageContent from '../components/layout/PageContent';
import HomeHeader from '../components/home/HomeHeader';
import NavGrid from '../components/home/NavGrid';
import ContinueReading from '../components/home/ContinueReading';
import PinnedNotice from '../components/home/PinnedNotice';
import RecentBooks from '../components/home/RecentBooks';
import { useRecentBooks } from '../hooks/book/useRecentBooks';
import { buildCatalogUrl } from '../utils/navigation';

function Home() {
  const [searchParams] = useSearchParams();
  const bookId = searchParams.get('bookId');
  const [latestBook, ...otherBooks] = useRecentBooks();

  if (bookId) {
    return <Navigate to={buildCatalogUrl(bookId)} replace />;
  }

  return (
    <NavPageLayout>
      <HomeHeader />
      <PageContent $variant="home" $paddingBottom={24} $paddingBottomMobile={20}>
        <ContinueReading book={latestBook} />
        <PinnedNotice />
        <NavGrid>
          <RecentBooks books={otherBooks} />
        </NavGrid>
      </PageContent>
    </NavPageLayout>
  );
}

export default Home;
