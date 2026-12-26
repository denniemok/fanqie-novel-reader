import { useNavigate } from 'react-router-dom';
import { List } from 'lucide-react';
import { IconButton } from '../ui/IconButton';
import { buildCatalogUrl } from '../../utils/navigation';

export const CATALOG_BUTTON_TITLE = '返回目錄';

/** Opens the catalog page, or calls `onClick` instead when given (the reader's drawer). */
function CatalogButton({ bookId, title = CATALOG_BUTTON_TITLE, onClick }) {
  const navigate = useNavigate();
  if (!bookId) return null;
  return (
    <IconButton type="button" title={title} onClick={onClick ?? (() => navigate(buildCatalogUrl(bookId)))}>
      <List size={20} strokeWidth={2.5} />
    </IconButton>
  );
}

CatalogButton.toolLabel = CATALOG_BUTTON_TITLE;

export default CatalogButton;
