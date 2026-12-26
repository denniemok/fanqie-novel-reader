import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components';
import { Minus, Plus, Sun, Moon, Type, Palette, ListIndentIncrease, Loader2, RefreshCw, UnfoldVertical } from 'lucide-react';
import { CardSpinningIcon } from '../book/CardActionButton';
import { ModalOverlay } from '../ui/ModalBase';
import { IconButton } from '../ui/IconButton';
import IconDropdown from '../ui/IconDropdown';
import SettingsButton from '../settings/SettingsButton';
import {
  FONT_SIZE_MIN,
  FONT_SIZE_MAX,
  TEXT_BRIGHTNESS_MIN,
  TEXT_BRIGHTNESS_MAX,
  CHINESE_FONTS,
  LINE_HEIGHT_OPTIONS,
  READER_BACKGROUND_OPTIONS,
  READER_BACKGROUND_CUSTOM,
} from '../../utils/constants';
import { useDialog } from '../../hooks/useDialog';
import { catalogPanelShell } from '../../utils/styled/retro';
import { loadAllWebFonts } from '../../utils/fontLoader';
import { filterAvailableFonts } from '../../utils/fontDetect';
import { thinScrollbarStyles } from '../../utils/styled/scrollbars';

// Transparent full-screen layer: the text stays visible while settings change live,
// and a tap anywhere outside the panel closes it.
const Overlay = styled(ModalOverlay)`
  display: block;
  padding: 0;
  z-index: 950;
  background: transparent;
`;

// Fits between the chapter top and bottom bars using the heights published by
// useChapterChromeHeights; the px fallbacks only apply before the first measurement.
const Panel = styled.aside`
  position: fixed;
  right: max(12px, env(safe-area-inset-right));
  top: calc(var(--chapter-top-bar-height, 100px) + 8px);
  bottom: calc(var(--chapter-bottom-bar-height, 64px) + 8px);
  z-index: 960;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: safe center;
  gap: 8px;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 4px 0;
  outline: none;
  ${thinScrollbarStyles}

  @media (max-width: 480px) {
    right: max(8px, env(safe-area-inset-right));
    gap: 6px;
  }

  @media (max-height: 500px) {
    top: calc(var(--chapter-top-bar-height, 100px) + 4px);
    bottom: calc(var(--chapter-bottom-bar-height, 64px) + 4px);
    gap: 4px;
    padding: 2px 0;
  }
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 10px 8px;
  flex-shrink: 0;
  ${catalogPanelShell}
  background: var(--dropdown-bg);

  @media (max-width: 480px) {
    gap: 6px;
    padding: 8px 6px;
  }

  @media (max-height: 500px) {
    gap: 4px;
    padding: 6px 4px;
  }
`;

const ColorPickerLabel = styled.label`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
`;

const ColorSwatch = styled.span`
  display: block;
  width: 44px;
  height: 44px;
  border-radius: var(--border-radius-sm);
  background-color: ${(p) => p.$color};
  border: var(--retro-border-width) solid var(--border-strong);
  transition: var(--transition-default);
  pointer-events: none;

  ${ColorPickerLabel}:hover &,
  ${ColorPickerLabel}:focus-within & {
    border-color: var(--accent-color);
  }
`;

// The native color input is invisible and laid over the swatch, so clicks open the
// browser's picker while the styled swatch is what the user sees.
const ColorInput = styled.input`
  position: absolute;
  top: 0;
  left: 50%;
  width: 44px;
  height: 44px;
  transform: translateX(-50%);
  opacity: 0;
  cursor: pointer;
  border: none;
  padding: 0;
`;

/**
 * Reader settings popover (font size, font, line height, indent, brightness, background, refresh),
 * portaled to document.body and toggled from ChapterTopBar's settings button. Mount it only while open.
 * Each control renders only when its change handler is passed. Values and handlers
 * come from the useTextSettings hooks via the Chapter page.
 */
function ReaderControlsPanel({
  onClose,
  onRefresh,
  refreshing,
  fontSize,
  onFontSizeChange,
  fontFamily,
  onFontFamilyChange,
  textBrightness,
  onTextBrightnessChange,
  lineHeight,
  onLineHeightChange,
  indent = false,
  onIndentToggle,
  readerBackground,
  onReaderBackgroundChange,
  readerCustomBg,
  readerCustomText,
  onCustomBgChange,
  onCustomTextChange,
  onCustomizeFromPreset,
}) {
  const panelRef = useRef(null);
  useDialog(panelRef, onClose);
  const isCustom = readerBackground === READER_BACKGROUND_CUSTOM;

  // The font picker previews every option in its own face.
  useEffect(() => {
    loadAllWebFonts();
  }, []);

  return createPortal(
    <>
      <Overlay onClick={onClose} aria-hidden="false" />
      <Panel ref={panelRef} role="dialog" aria-modal="true" aria-label="閱讀設定" tabIndex={-1}>
        <Section>
          {onFontSizeChange && (
            <IconButton
              type="button"
              title="縮小字級"
              disabled={fontSize <= FONT_SIZE_MIN}
              onClick={() => onFontSizeChange(-1)}
            >
              <Minus size={20} strokeWidth={2.5} />
            </IconButton>
          )}
          {onFontSizeChange && (
            <IconButton
              type="button"
              title="放大字級"
              disabled={fontSize >= FONT_SIZE_MAX}
              onClick={() => onFontSizeChange(1)}
            >
              <Plus size={20} strokeWidth={2.5} />
            </IconButton>
          )}
          {onFontFamilyChange && (
            <IconDropdown
              icon={<Type size={20} strokeWidth={2.5} />}
              title="閱讀字型"
              ariaLabel="選擇閱讀字型"
              options={filterAvailableFonts(CHINESE_FONTS)}
              value={fontFamily}
              onChange={onFontFamilyChange}
              menuPlacement="left"
            />
          )}
          {onLineHeightChange && (
            <IconDropdown
              icon={<UnfoldVertical size={20} strokeWidth={2.5} />}
              title="行距"
              ariaLabel="選擇行距"
              options={LINE_HEIGHT_OPTIONS}
              value={lineHeight}
              onChange={onLineHeightChange}
              menuPlacement="left"
            />
          )}
          {onIndentToggle && (
            <IconButton
              type="button"
              title="首行縮排"
              aria-label="首行縮排"
              aria-pressed={indent}
              $active={indent}
              onClick={onIndentToggle}
            >
              <ListIndentIncrease size={20} strokeWidth={2.5} />
            </IconButton>
          )}
          {onTextBrightnessChange && (
            <IconButton
              type="button"
              title="變暗"
              disabled={textBrightness <= TEXT_BRIGHTNESS_MIN}
              onClick={() => onTextBrightnessChange(-1)}
            >
              <Moon size={20} strokeWidth={2.5} />
            </IconButton>
          )}
          {onTextBrightnessChange && (
            <IconButton
              type="button"
              title="變亮"
              disabled={textBrightness >= TEXT_BRIGHTNESS_MAX}
              onClick={() => onTextBrightnessChange(1)}
            >
              <Sun size={20} strokeWidth={2.5} />
            </IconButton>
          )}
          {onReaderBackgroundChange && (
            <IconDropdown
              icon={<Palette size={20} strokeWidth={2.5} />}
              title="閱讀背景"
              ariaLabel="選擇閱讀背景顏色"
              options={READER_BACKGROUND_OPTIONS}
              value={readerBackground}
              onChange={onReaderBackgroundChange}
              menuPlacement="left"
              // Each preset gets an edit action that seeds the custom colours from it.
              onEditOption={
                onCustomizeFromPreset
                  ? (opt) =>
                      opt.value === READER_BACKGROUND_CUSTOM
                        ? null
                        : {
                            title: `以「${opt.label}」作為自訂`,
                            onClick: () => onCustomizeFromPreset(opt),
                          }
                  : undefined
              }
            />
          )}
        </Section>
        {isCustom && onCustomBgChange && onCustomTextChange && (
          <Section>
            <ColorPickerLabel title="背景顏色">
              <ColorSwatch $color={readerCustomBg} aria-hidden="true" />
              <ColorInput
                type="color"
                value={readerCustomBg}
                onChange={(e) => onCustomBgChange(e.target.value)}
                aria-label="自訂背景顏色"
              />
            </ColorPickerLabel>
            <ColorPickerLabel title="文字顏色">
              <ColorSwatch $color={readerCustomText} aria-hidden="true" />
              <ColorInput
                type="color"
                value={readerCustomText}
                onChange={(e) => onCustomTextChange(e.target.value)}
                aria-label="自訂文字顏色"
              />
            </ColorPickerLabel>
          </Section>
        )}
        <Section>
          {onRefresh && (
            <IconButton type="button" title="重新整理" aria-busy={refreshing} disabled={refreshing} onClick={onRefresh}>
              {refreshing
                ? <CardSpinningIcon><Loader2 size={20} strokeWidth={2.5} /></CardSpinningIcon>
                : <RefreshCw size={20} strokeWidth={2.5} />}
            </IconButton>
          )}
          <SettingsButton />
        </Section>
      </Panel>
    </>,
    document.body,
  );
}

export default ReaderControlsPanel;
