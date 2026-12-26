import {
  FolderInput,
  FolderMinus,
  Trash2,
  Download,
  FileText,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import { CardSpinningIcon } from '../book/CardActionButton';
import { ALL_TAB } from './constants';
import { ManageBar, ManageBarActions, ManageBarButton } from './styles';

/**
 * Bulk actions for the selected books, fixed to the bottom in manage mode.
 * Unavailable actions stay tappable (aria-disabled) so a tap can say why.
 */
function BookshelfManageActionBar({
  activeTab,
  selectedCount,
  onBulkAddToCollection,
  onGoToDownload,
  onGoToExport,
  onBulkRefresh,
  onBulkDelete,
  onBulkDeleteLocalData,
  isRefreshing,
}) {
  const { notifyInfo } = useToast();
  const isAllTab = activeTab === ALL_TAB;

  const actions = [
    { label: '收藏', icon: <FolderInput />, onClick: onBulkAddToCollection },
    { label: '下載', icon: <Download />, onClick: onGoToDownload, singleOnly: true },
    { label: '匯出', icon: <FileText />, onClick: onGoToExport, singleOnly: true },
    {
      label: '重新整理',
      icon: isRefreshing ? <CardSpinningIcon><Loader2 /></CardSpinningIcon> : <RefreshCw />,
      onClick: onBulkRefresh,
      busy: isRefreshing,
    },
    !isAllTab && { label: '移出', icon: <FolderMinus />, onClick: onBulkDelete },
    {
      label: '刪除',
      icon: <Trash2 />,
      onClick: isAllTab ? onBulkDelete : onBulkDeleteLocalData,
      danger: true,
    },
  ].filter(Boolean);

  const getUnavailableReason = ({ label, singleOnly }) => {
    if (selectedCount === 0) return '請先選擇書籍';
    if (singleOnly && selectedCount > 1) return `${label}一次只能選一本`;
    return null;
  };

  return (
    <ManageBar role="group" aria-label="管理所選書籍">
      <ManageBarActions>
        {actions.map((action) => {
          const { label, icon, onClick, busy = false, danger } = action;
          const reason = getUnavailableReason(action);
          const handleClick = () => {
            if (busy) return;
            if (reason) notifyInfo(reason);
            else onClick();
          };
          return (
            <ManageBarButton
              key={label}
              type="button"
              $danger={danger}
              aria-disabled={busy || Boolean(reason)}
              aria-busy={busy}
              onClick={handleClick}
            >
              {icon}
              {label}
            </ManageBarButton>
          );
        })}
      </ManageBarActions>
    </ManageBar>
  );
}

export default BookshelfManageActionBar;
