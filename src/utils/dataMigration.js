import {
  CANONICAL_SITE_URL,
  DATA_BACKUP_VERSION,
  DATA_BACKUP_EXTENSION,
  DIRECTORY_CACHE_KEY,
  CHAPTER_CACHE_KEY,
  DETAIL_CACHE_KEY,
  READING_HISTORY_KEY,
  COLLECTIONS_KEY,
  REPLACE_RULES_KEY,
} from './constants';
import { getAllStoreEntries, getStoreItem, importStoreEntries } from './cache';
import { triggerFileDownload } from './export/downloadFile';

export function summarizeBackupData(indexedDB = {}) {
  const keys = Object.keys(indexedDB);
  return {
    totalKeys: keys.length,
    chapters: keys.filter((k) => k.startsWith(`${CHAPTER_CACHE_KEY}-`)).length,
    directories: keys.filter((k) => k.startsWith(`${DIRECTORY_CACHE_KEY}-`)).length,
    details: keys.filter((k) => k.startsWith(`${DETAIL_CACHE_KEY}-`)).length,
  };
}

function buildBackupFilename() {
  const date = new Date().toISOString().slice(0, 10);
  return `fanqietc-backup-${date}${DATA_BACKUP_EXTENSION}`;
}

function downloadJsonBackup(payload) {
  const json = JSON.stringify(payload);
  return triggerFileDownload(json, buildBackupFilename());
}

export async function exportUserData() {
  const indexedDB = await getAllStoreEntries();
  const payload = {
    version: DATA_BACKUP_VERSION,
    app: 'fanqietc',
    exportedAt: new Date().toISOString(),
    origin: typeof window !== 'undefined' ? window.location.origin : CANONICAL_SITE_URL,
    indexedDB,
  };
  const byteLength = downloadJsonBackup(payload);
  const summary = summarizeBackupData(indexedDB);
  return { ...summary, byteLength };
}

function validateBackupIndexedDB(indexedDB) {
  const history = indexedDB[READING_HISTORY_KEY];
  if (history !== undefined && !Array.isArray(history)) {
    throw new Error('備份檔中的閱讀紀錄格式無效，無法匯入。');
  }
  const collections = indexedDB[COLLECTIONS_KEY];
  if (collections !== undefined && !Array.isArray(collections)) {
    throw new Error('備份檔中的收藏夾格式無效，無法匯入。');
  }
}

// Lists kept as one stored value each, with the field that identifies an item.
const LIST_ID_FIELDS = {
  [READING_HISTORY_KEY]: 'bookId',
  [COLLECTIONS_KEY]: 'id',
  [REPLACE_RULES_KEY]: 'from',
};

/** The backup wins for items in both; items only on this device are kept after them. */
async function mergeWithLocalLists(indexedDB) {
  const merged = { ...indexedDB };
  for (const [key, idField] of Object.entries(LIST_ID_FIELDS)) {
    const local = await getStoreItem(key);
    if (Array.isArray(indexedDB[key]) && Array.isArray(local)) {
      const ids = new Set(indexedDB[key].map((item) => item[idField]));
      merged[key] = [...indexedDB[key], ...local.filter((item) => !ids.has(item[idField]))];
    }
  }
  return merged;
}

function parseBackupFile(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`檔案格式無效，請確認上傳的是 ${DATA_BACKUP_EXTENSION} 備份檔。`);
  }
  if (data?.app !== 'fanqietc' || typeof data.indexedDB !== 'object') {
    throw new Error('此檔案不是有效的番閱備份。');
  }
  if (data.version !== DATA_BACKUP_VERSION) {
    throw new Error(`不支援的備份版本（${data.version ?? '未知'}）。請更新網站後再試。`);
  }
  validateBackupIndexedDB(data.indexedDB);
  return data;
}

function hasBackupExtension(filename) {
  return filename?.toLowerCase().endsWith(DATA_BACKUP_EXTENSION) ?? false;
}

export { hasBackupExtension };

export async function importUserData(file) {
  if (!file) throw new Error('請選擇備份檔案。');
  if (!hasBackupExtension(file.name)) {
    throw new Error(`請選擇 ${DATA_BACKUP_EXTENSION} 備份檔，不接受其他副檔名。`);
  }

  const text = await file.text();
  const data = parseBackupFile(text);
  const indexedCount = await importStoreEntries(await mergeWithLocalLists(data.indexedDB));
  const summary = summarizeBackupData(data.indexedDB);
  return {
    ...summary,
    indexedCount,
    exportedAt: data.exportedAt,
    origin: data.origin,
  };
}
