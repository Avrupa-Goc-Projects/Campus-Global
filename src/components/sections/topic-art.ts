// Topic illustration for a page: public/illu/<key>-<colour>.svg, hand-drawn Open Doodles (CC0)
// recoloured to CG (user 2026-11-05: the earlier gradient art "looked like AI"). Used by TopicArt
// (calm hero side) and the RelatedCards V2/V3 previews. The colour is teal by default; preview builds
// show a Teal / Mercan switch (illu-switch.ts).
export type IlluKey = 'uni' | 'yl' | 'dil' | 'yaz' | 'wt' | 'basvuru' | 'kabul' | 'tip' | 'lise' | 'veli';

export function topicArtFor(line: string | undefined, path: string): IlluKey {
  // Parents, and the warm "come and talk to us" pages (offices, contact).
  if (/veli|cocugumu|\/ofisler\/|\/iletisim\//.test(path)) return 'veli';
  if (/\/tip\/|tip-lisans|dis-hekim/.test(path)) return 'tip';
  // Paperwork pages (requirements, documents, visa, blocked account, insurance, tax code, costs)
  // before the celebration art, so "kabul-sartlari" reads as requirements, not acceptance.
  if (/sartli|sartlar|sartlari|basvuru|uygunluk|belge|denklik|diploma|vize|bloke-hesap|sigorta|codice-fiscale|yasam-maliyeti/.test(path) && !/sartli-kabul/.test(path)) return 'basvuru';
  if (/kabul|teklif/.test(path)) return 'kabul';
  return ({ dil: 'dil', uni: 'uni', yl: 'yl', yaz: 'yaz', wt: 'wt', ws: 'wt', lise: 'lise', sertifika: 'yl', sinav: 'tip' } as Record<string, IlluKey>)[line ?? ''] ?? 'uni';
}

/** Empty space under each drawing as a % of its width (viewBox 0 0 1024 768, measured with getBBox,
 *  2026-11-05). Lets a doodle stand exactly on a line, e.g. the question form's top edge. */
export const ILLU_FOOT: Record<IlluKey, number> = {
  uni: 3, yl: 8.6, dil: 2.9, yaz: 2.2, wt: 7.5, basvuru: 0, kabul: 4.4, tip: 3.9, lise: 3.6, veli: 8.1,
};

/** Default colour variant of the illustrations. */
export const ILLU_COLOR = 'teal';

export const illuSrc = (key: IlluKey, color: string = ILLU_COLOR): string => `/illu/${key}-${color}.svg`;
