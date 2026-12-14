import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Activity, BookImage, Globe, Languages, Monitor, Moon, Replace, Sun, Type } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Modal, ModalTitleBar, ModalBody, ModalText } from '../ui/ModalBase';
import { MODAL_SELECT_PROPS, Section, SectionHeader, SelectField } from '../ui/ModalFormSection';
import SelectDropdown from '../ui/SelectDropdown';
import ApiOverallBadge from './ApiOverallBadge';
import ReplaceRulesModal from './ReplaceRulesModal';
import { useApiBase } from '../../hooks/api/useApiBase';
import { useApiStatus } from '../../hooks/api/useApiStatus';
import { useBookDisplayVariant } from '../../contexts/BookDisplayVariantContext';
import { useBookshelfQuickAction } from '../../contexts/BookshelfQuickActionContext';
import { useConversionMode, useReplaceRules } from '../../hooks/useConversionMode';
import { useTheme } from '../../contexts/ThemeContext';
import { useUiFont } from '../../contexts/UiFontContext';
import {
  API_OPTIONS,
  BOOK_DISPLAY_VARIANT_OPTIONS,
  BOOKSHELF_QUICK_ACTION_OPTIONS,
  UI_FONT_MODE_OPTIONS,
  ZH_CONVERSION_OPTIONS,
} from '../../utils/constants';
import { ROUTES } from '../../utils/navigation';
import { loadAllWebFonts } from '../../utils/fontLoader';
import { filterAvailableFonts } from '../../utils/fontDetect';

const ApiOptionRow = styled.span`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  min-width: 0;
`;

const ThemeOptionRow = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 8px;
`;

const StatusLink = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  margin-top: 4px;
  padding: 10px 12px;
  text-align: left;
  font-size: 13px;
  font-family: inherit;
  color: var(--text-color-secondary);
  background: var(--background-color);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-sm);
  cursor: pointer;
  transition: var(--transition-default);

  svg {
    flex-shrink: 0;
    color: var(--accent-color);
  }

  @media (hover: hover) {
    &:hover {
      background: var(--hover-background-color);
      color: var(--accent-color);
      border-color: var(--border-strong);
    }
  }
`;

const THEME_OPTIONS = [
  { value: 'system', label: '跟隨系統', icon: Monitor },
  { value: 'light', label: '淺色模式', icon: Sun },
  { value: 'dark', label: '深色模式', icon: Moon },
];

function renderThemeOption(opt) {
  const Icon = opt.icon;
  return (
    <ThemeOptionRow>
      <Icon size={16} strokeWidth={2.5} aria-hidden />
      {opt.label}
    </ThemeOptionRow>
  );
}

/**
 * Global settings modal: display options, UI font, API server, zh conversion and
 * replace rules, theme. Each select reads/writes through its own context or hook,
 * which handle persistence; this component only wires them to the controls.
 */
function SettingsModal({ onClose }) {
  const navigate = useNavigate();
  const [apiBase, handleApiChange] = useApiBase();
  const statusByApi = useApiStatus();
  const { variant, setVariant } = useBookDisplayVariant();
  const { enabled: bookshelfQuickAction, setEnabled: setBookshelfQuickAction } = useBookshelfQuickAction();
  const [conversionMode, setConversionMode] = useConversionMode();
  const { replaceRules } = useReplaceRules();
  const [replaceRulesOpen, setReplaceRulesOpen] = useState(false);
  const { themeMode, setTheme } = useTheme();
  const { mode: uiFontMode, setMode: setUiFontMode } = useUiFont();

  // The UI font picker previews every option in its own face.
  useEffect(() => {
    loadAllWebFonts();
  }, []);

  const apiOptions = API_OPTIONS.map((opt) => ({
    ...opt,
    status: statusByApi[opt.value],
  }));

  // Swap in the replace-rules modal instead of stacking it, so only one modal is
  // ever open; its "back" button returns here.
  if (replaceRulesOpen) {
    return <ReplaceRulesModal onClose={() => setReplaceRulesOpen(false)} />;
  }

  return (
    <Modal onClose={onClose} maxWidth="420px">
      <ModalTitleBar title="設定" onClose={onClose} />
      <ModalBody>
        <Section>
          <SectionHeader>
            <BookImage size={16} strokeWidth={2.5} aria-hidden />
            <span>顯示</span>
          </SectionHeader>
          <SelectField>
            <SelectDropdown
              options={BOOK_DISPLAY_VARIANT_OPTIONS}
              value={variant}
              onChange={setVariant}
              attachedLabel="書名與封面"
              ariaLabel="選擇書名與封面版本"
              {...MODAL_SELECT_PROPS}
            />
          </SelectField>
          <SelectField>
            <SelectDropdown
              options={BOOKSHELF_QUICK_ACTION_OPTIONS}
              value={bookshelfQuickAction}
              onChange={setBookshelfQuickAction}
              attachedLabel="書架快捷操作"
              ariaLabel="選擇書架快捷操作"
              {...MODAL_SELECT_PROPS}
            />
          </SelectField>
        </Section>

        <Section>
          <SectionHeader>
            <Type size={16} strokeWidth={2.5} aria-hidden />
            <span>介面字型</span>
          </SectionHeader>
          <SelectField>
            {/* Hides system fonts not installed on this device (see utils/fontDetect.js). */}
            <SelectDropdown
              options={filterAvailableFonts(UI_FONT_MODE_OPTIONS)}
              value={uiFontMode}
              onChange={setUiFontMode}
              ariaLabel="選擇介面字型"
              {...MODAL_SELECT_PROPS}
              renderOption={(opt) => (
                <span style={opt.fontFamily ? { fontFamily: opt.fontFamily } : undefined}>{opt.label}</span>
              )}
              renderValue={(opt) => (
                <span style={opt.fontFamily ? { fontFamily: opt.fontFamily } : undefined}>{opt.label}</span>
              )}
            />
          </SelectField>
          <ModalText>影響按鈕、選單與標題等介面文字。正文請在閱讀頁調整字型。</ModalText>
        </Section>

        <Section>
          <SectionHeader>
            <Globe size={16} strokeWidth={2.5} aria-hidden />
            <span>API 服務</span>
          </SectionHeader>
          <SelectField>
            <SelectDropdown
              options={apiOptions}
              value={apiBase}
              onChange={handleApiChange}
              ariaLabel="選擇 API 服務"
              {...MODAL_SELECT_PROPS}
              renderOption={(opt) => (
                <ApiOptionRow>
                  <span>{opt.label}</span>
                  {opt.status && <ApiOverallBadge status={opt.status} compact />}
                </ApiOptionRow>
              )}
              renderValue={(opt) => (
                <ApiOptionRow>
                  <span>{opt.label}</span>
                  {opt.status && <ApiOverallBadge status={opt.status} compact />}
                </ApiOptionRow>
              )}
            />
          </SelectField>
          <StatusLink
            type="button"
            onClick={() => {
              onClose();
              navigate(ROUTES.status);
            }}
          >
            <Activity size={16} strokeWidth={2.5} aria-hidden />
            API 狀態
          </StatusLink>
        </Section>

        <Section>
          <SectionHeader>
            <Languages size={16} strokeWidth={2.5} aria-hidden />
            <span>繁簡轉換</span>
          </SectionHeader>
          <SelectField>
            <SelectDropdown
              options={ZH_CONVERSION_OPTIONS}
              value={conversionMode}
              onChange={setConversionMode}
              ariaLabel="選擇繁簡轉換"
              {...MODAL_SELECT_PROPS}
            />
          </SelectField>
          <ModalText>僅影響書名、正文、評論等內容，不影響介面。</ModalText>
          <StatusLink type="button" onClick={() => setReplaceRulesOpen(true)}>
            <Replace size={16} strokeWidth={2.5} aria-hidden />
            自訂替換{replaceRules.length > 0 ? `（${replaceRules.length} 條）` : ''}
          </StatusLink>
        </Section>

        <Section>
          <SectionHeader>
            <Moon size={16} strokeWidth={2.5} aria-hidden />
            <span>主題</span>
          </SectionHeader>
          <SelectField>
            <SelectDropdown
              options={THEME_OPTIONS}
              value={themeMode}
              onChange={setTheme}
              ariaLabel="選擇主題"
              {...MODAL_SELECT_PROPS}
              renderOption={renderThemeOption}
              renderValue={renderThemeOption}
            />
          </SelectField>
        </Section>

      </ModalBody>
    </Modal>
  );
}

export default SettingsModal;
