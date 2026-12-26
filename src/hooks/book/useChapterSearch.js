import { useDeferredValue, useMemo, useState } from 'react';
import { getChapterTitle } from '../../utils/chapter-helpers';
import { maybeConvert } from '../../utils/text/zh-convert';
import { useReplaceRules } from '../useConversionMode';

/**
 * Chapter search by title, as shown or in the original simplified text, or by chapter number.
 * `results` is null while the box is empty; an exact chapter number comes first.
 */
export function useChapterSearch(itemDataList, conversionMode) {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const { replaceRulesRevision } = useReplaceRules();
  const active = deferredQuery !== '';

  // Converting thousands of titles is only worth it once someone searches.
  const index = useMemo(() => {
    if (!active) return [];
    return (itemDataList ?? []).map((item) => {
      const title = getChapterTitle(item);
      return { item, text: `${title}\n${maybeConvert(title, conversionMode)}`.toLowerCase() };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- maybeConvert reads the replace rules
  }, [active, itemDataList, conversionMode, replaceRulesRevision]);

  const results = useMemo(() => {
    if (!active) return null;
    const matches = index.filter(({ text }) => text.includes(deferredQuery)).map(({ item }) => item);
    const numbered = /^\d+$/.test(deferredQuery) ? index[Number(deferredQuery) - 1]?.item : null;
    return numbered ? [numbered, ...matches.filter((item) => item !== numbered)] : matches;
  }, [active, index, deferredQuery]);

  return { query, setQuery, results };
}
