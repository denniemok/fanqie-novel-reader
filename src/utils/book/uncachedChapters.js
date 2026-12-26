import { getCachedOrFetchDirectory } from '../api-helpers';
import { getUncachedItemIds } from '../storage';

export async function getUncachedChaptersForBook(bookId) {
  const directory = await getCachedOrFetchDirectory(bookId);
  const list = directory?.item_data_list ?? [];
  if (!list.length) {
    return { ok: false, uncachedItemIds: [], uncachedCount: 0 };
  }

  const uncachedItemIds = await getUncachedItemIds(list.map((item) => item.item_id));
  return { ok: true, uncachedItemIds, uncachedCount: uncachedItemIds.length };
}
