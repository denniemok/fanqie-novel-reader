import { Grid2X2, LayoutList } from 'lucide-react';
import { BtnLabel, ToggleBtn, ViewToggle } from './BookToolbarStyles';

function ListGridViewToggle({ viewMode, onViewModeChange }) {
  return (
    <ViewToggle>
      <ToggleBtn
        type="button"
        $active={viewMode === 'list'}
        onClick={() => onViewModeChange('list')}
        title="清單檢視"
        aria-label="清單檢視"
      >
        <LayoutList />
        <BtnLabel>清單</BtnLabel>
      </ToggleBtn>
      <ToggleBtn
        type="button"
        $active={viewMode === 'grid'}
        onClick={() => onViewModeChange('grid')}
        title="格狀檢視"
        aria-label="格狀檢視"
      >
        <Grid2X2 />
        <BtnLabel>格狀</BtnLabel>
      </ToggleBtn>
    </ViewToggle>
  );
}

export default ListGridViewToggle;
