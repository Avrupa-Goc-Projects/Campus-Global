// Blog search matching (2026-11-23), shared by the build (search text of each card, country tile counts) and the
// browser (src/scripts/guide-search.ts). Turkish-insensitive: case, İ/I/ı/i, ş/s, ğ/g, ü/u, ö/o, ç/c and other accents
// fold to plain ASCII. A query matches when every one of its words is the start of some word of the text
// ("almanya vize" matches "Almanya öğrenci vizesi"). Chosen over Fuse.js (Apache-2.0): Fuse's fuzzy scoring would
// let "vize" match unrelated words and adds a library to the page, while the need here is exact prefix matching.

const MAP: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };

/** "Almanya’da Öğrenci VİZESİ" -> "almanyada ogrenci vizesi". */
export function foldText(text: string): string {
  return text
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLowerCase()
    .replace(/[çğıöşüâîû]/g, (ch) => MAP[ch] ?? ch)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’'`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Words of a query, folded; empty for a blank query. */
export function queryWords(query: string): string[] {
  const folded = foldText(query);
  return folded ? folded.split(' ') : [];
}

/** Whether every query word starts some word of the (already folded) text. A blank query matches everything. */
export function matchesQuery(words: readonly string[], foldedText: string): boolean {
  if (words.length === 0) return true;
  const textWords = foldedText.split(' ');
  return words.every((w) => textWords.some((t) => t.startsWith(w)));
}

/** Search text of one guide: every field folded and joined. */
export function searchText(fields: ReadonlyArray<string | null | undefined>): string {
  return foldText(fields.filter(Boolean).join(' '));
}
