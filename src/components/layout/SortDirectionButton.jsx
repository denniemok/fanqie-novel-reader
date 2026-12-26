import { ArrowDownZA, ArrowUpAZ } from 'lucide-react';
import { BtnLabel, SortTrailingBtn } from './BookToolbarStyles';

function SortDirectionButton({ sortDirection, onToggle }) {
  return (
    <SortTrailingBtn
      type="button"
      onClick={onToggle}
      title={sortDirection === 'desc' ? '由高到低（點選切換）' : '由低到高（點選切換）'}
      aria-label={sortDirection === 'desc' ? '遞減排序' : '遞增排序'}
    >
      {sortDirection === 'desc' ? <ArrowDownZA /> : <ArrowUpAZ />}
      <BtnLabel>{sortDirection === 'desc' ? '遞減' : '遞增'}</BtnLabel>
    </SortTrailingBtn>
  );
}

export default SortDirectionButton;
