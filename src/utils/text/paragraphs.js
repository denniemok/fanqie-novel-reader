import { maybeConvert } from './zh-convert';

/**
 * Chapter text as the reader shows it: converted, one string per paragraph.
 * Saved reading positions are indexes into this list, so every user of them must split here.
 */
export function splitChapterParagraphs(content, title, conversionMode) {
  const paragraphs = maybeConvert(content, conversionMode)
    .split('\n')
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  // Some sources repeat the chapter title as the first line; the heading already shows it.
  if (title && paragraphs[0] === title) paragraphs.shift();
  return paragraphs;
}
