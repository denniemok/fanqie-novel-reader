import { API_SERVICE_KEY, API_OPTIONS, REQUEST_TIMEOUT_MS, RATE_LIMIT_RPM } from '../utils/constants';
import { httpErrorFromResponse } from '../utils/errors';
import { safeGetItem, safeSetItem, setLastReadChapter } from '../utils/storage';
import { directoryCache, chapterCache, detailCache } from '../utils/cache';

/*
 * Client for the fanqietc backend. Book data goes through `/proxy`, which forwards
 * to the API mirror chosen in settings (`api` query param); discover lists, status
 * and announcements hit backend routes directly. Every request passes the shared
 * client-side rate limiter and timeout, and the backend wraps payloads as `{ data }`.
 */

/** Backend base URL (VITE_BACKEND_URL). */
const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL ?? '').trim().replace(/\/$/, '');
// Optional, sent as X-API-Token. VITE_* values are bundled into the client JS, so
// this identifies the frontend to the backend; it is not a secret.
const API_TOKEN = import.meta.env.VITE_API_TOKEN ?? '';
const DEFAULT_API_SERVICE = API_OPTIONS[0].value;

/**
 * Selected API mirror id. A stored id no longer in API_OPTIONS (e.g. a removed
 * mirror) falls back to the default instead of sending an unknown `api` param.
 */
export function getApiService() {
  const raw = safeGetItem(API_SERVICE_KEY) ?? DEFAULT_API_SERVICE;
  return API_OPTIONS.some((o) => o.value === raw) ? raw : DEFAULT_API_SERVICE;
}

export function setApiService(apiId) {
  safeSetItem(API_SERVICE_KEY, apiId);
}

function getApiUrl(path) {
  return `${BACKEND_URL}${path}`;
}

function withApiAuthHeaders(options = {}) {
  if (!API_TOKEN) return options;
  return {
    ...options,
    headers: {
      ...options.headers,
      'X-API-Token': API_TOKEN,
    },
  };
}

function buildProxyUrl(action, params) {
  const api = getApiService();
  const q = new URLSearchParams({ api, action });
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v != null && v !== '') q.set(k, String(v));
  });
  return getApiUrl(`/proxy?${q.toString()}`);
}

// ── Rate limiting ────────────────────────────────────────────────────────────
// Sliding window: at most RATE_LIMIT_RPM requests per rolling 60s across the
// whole tab, so heavy use (e.g. bulk chapter downloads) is throttled here instead
// of being rejected by the backend's own rate limit. Callers queue on one promise
// chain, so they are released in call order.
const RATE_LIMIT_WINDOW_MS = 60_000;
let rateLimitTail = Promise.resolve();
const rateLimitTimestamps = [];

function trimOldTimestamps(cutoff) {
  let i = 0;
  while (i < rateLimitTimestamps.length && rateLimitTimestamps[i] <= cutoff) i++;
  rateLimitTimestamps.splice(0, i);
}

async function waitForRateLimit() {
  rateLimitTail = rateLimitTail.then(async () => {
    const now = Date.now();
    trimOldTimestamps(now - RATE_LIMIT_WINDOW_MS);
    while (rateLimitTimestamps.length >= RATE_LIMIT_RPM) {
      const oldest = rateLimitTimestamps[0];
      // Sleep until the oldest request leaves the window (+1ms so it is trimmed).
      const waitMs = Math.max(0, oldest + RATE_LIMIT_WINDOW_MS - Date.now() + 1);
      await new Promise((r) => setTimeout(r, waitMs));
      trimOldTimestamps(Date.now() - RATE_LIMIT_WINDOW_MS);
    }
    rateLimitTimestamps.push(Date.now());
  });
  await rateLimitTail;
}

/**
 * fetch with a timeout, also honouring the caller's AbortSignal. A timeout is
 * rethrown as a plain Error so callers that silently ignore AbortError (user
 * cancellation) still surface it.
 */
async function fetchWithTimeout(fetchUrl, options = {}, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  if (options.signal) {
    if (options.signal.aborted) {
      clearTimeout(timeoutId);
      throw new DOMException('The operation was aborted.', 'AbortError');
    }
    options.signal.addEventListener('abort', () => {
      clearTimeout(timeoutId);
      controller.abort();
    });
  }

  try {
    const res = await fetch(fetchUrl, { ...options, signal: controller.signal });
    clearTimeout(timeoutId);
    return res;
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      if (timedOut) {
        throw new Error(`Request timed out after ${timeoutMs / 1000}s`);
      }
      throw err;
    }
    throw err;
  }
}

/** Rate-limited, authenticated GET that unwraps the backend's `{ data }` envelope. */
async function fetchJson(url, options = {}) {
  await waitForRateLimit();
  const res = await fetchWithTimeout(url, withApiAuthHeaders(options));
  if (!res.ok) throw await httpErrorFromResponse(res);
  let json;
  try {
    json = await res.json();
  } catch {
    throw new Error('Invalid response from server');
  }
  if (json?.data === undefined) {
    throw new Error('Invalid response from server');
  }
  return json.data;
}

async function fetchDiscoverBookList(path, { signal } = {}) {
  const data = await fetchJson(getApiUrl(path), { signal });
  return data.books ?? [];
}

/** On forceRefresh, also bypass the browser HTTP cache, not just our IndexedDB cache. */
function withFetchOptions({ forceRefresh = false, signal } = {}) {
  return {
    ...(forceRefresh && { cache: 'no-store' }),
    ...(signal && { signal }),
  };
}

export async function fetchHomepageBookList(section, { signal } = {}) {
  return fetchDiscoverBookList(`/recommend?section=${section}`, { signal });
}

export async function fetchRankBookList(board, { signal } = {}) {
  return fetchDiscoverBookList(`/rank?board=${board}`, { signal });
}

export async function fetchSearchBooks(query, { signal } = {}) {
  const params = new URLSearchParams({ query });
  return fetchDiscoverBookList(`/search?${params}`, { signal });
}

// ── Book data (IndexedDB-cached) ─────────────────────────────────────────────
// Detail, directory and chapter responses are cached in IndexedDB (utils/cache.js)
// with no expiry; pass `forceRefresh` to refetch and overwrite the cached copy.

export async function fetchBookDetail(bookId, { forceRefresh = false, signal } = {}) {
  if (!forceRefresh) {
    const cached = await detailCache.get(bookId);
    if (cached) return cached;
  }

  const url = buildProxyUrl('detail', { book_id: bookId });
  const result = await fetchJson(url, { signal });
  await detailCache.set(bookId, result);
  return result;
}

export async function fetchBookDirectory(bookId, { forceRefresh = false, signal } = {}) {
  if (!forceRefresh) {
    const cached = await directoryCache.get(bookId);
    if (cached) {
      // Opening a book's directory adds it to reading history (the bookshelf) if
      // missing; an existing entry and its last-read chapter are left untouched.
      await setLastReadChapter(bookId, null);
      return cached;
    }
  }

  const url = buildProxyUrl('directory', { book_id: bookId });
  const data = await fetchJson(url, withFetchOptions({ forceRefresh, signal }));
  await directoryCache.set(bookId, data);
  await setLastReadChapter(bookId, null);
  return data;
}

/** `bookId` is optional for most mirrors, but type 4 ones can't serve a chapter without it. */
export async function fetchItem(itemId, { bookId, forceRefresh = false, signal } = {}) {
  if (!forceRefresh) {
    const cached = await chapterCache.get(itemId);
    // `!= null` so an empty-string chapter still counts as cached.
    if (cached != null) {
      return { content: cached };
    }
  }

  const url = buildProxyUrl('content', { book_id: bookId, item_id: itemId });
  const data = await fetchJson(url, { signal });
  const content = data.content ?? '';
  await chapterCache.set(itemId, content);
  return { content };
}

export async function fetchComments(bookId, { page = 1, signal } = {}) {
  const url = buildProxyUrl('comment', { book_id: bookId, page });
  return fetchJson(url, { signal });
}

export async function fetchApiStatus({ signal } = {}) {
  return fetchJson(getApiUrl('/status'), { signal });
}

export async function fetchAnnouncements({ signal } = {}) {
  return fetchJson(getApiUrl('/announcements'), { cache: 'no-store', signal });
}
