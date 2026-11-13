// Shared shape of one "Eksikler" item (panel v2, contract item 5). Used by the insights CLI
// (scripts/panel/insights.mjs) and by the panel module (server/panel/eksikler.mjs), so it must stay
// dependency-free: only node:crypto.
//
// Item: { id, section, kind, severity, page, file, title, detail, editHref, family, hash, pages?, families? }
//   id        stable across runs for "the same thing" (a page, a fact, a key family on a page)
//   hash      changes when what the item says changes; an ignored item shows again when its hash moves
//   pages     optional, for items that cover several pages: [{ path, file, editHref }]
//   families  with `pages`: the page families those pages belong to (for the filter)
import { createHash } from 'node:crypto';

export const INSIGHTS_VERSION = 1;
export const SEVERITIES = ['yüksek', 'orta', 'düşük'];
export const SECTIONS = [
  { id: 'icerik', title: 'İçerik boşlukları' },
  { id: 'rakamlar', title: 'Rakamlar' },
  { id: 'sss', title: 'SSS' },
  { id: 'video', title: 'Video' },
  { id: 'seo', title: 'SEO' },
  { id: 'hikayeler', title: 'Hikâyeler' },
  { id: 'kurulum', title: 'Kurulum eksikleri' },
];

/** Page families: the folder under src/content/pages, with a Turkish label for the filter. */
export const FAMILY_LABELS = {
  rehber: 'Rehber',
  uni: 'Üniversite',
  yl: 'Yüksek lisans',
  dil: 'Dil okulları',
  okullar: 'Okul ve kampüs sayfaları',
  pillars: 'Ülke sayfaları',
  'lise-yaz': 'Lise ve yaz okulu',
  fiyatlar: 'Fiyat sayfaları',
  araclar: 'Araçlar',
  core: 'Genel sayfalar',
  offices: 'Ofisler',
  site: 'Tüm site',
  diger: 'Diğer',
};

export const EDITOR_PATH = '/yonetim/icerik/duzenle';

/** Editor link for a repo file the content editor can open (page Markdown files), else null. */
export function editHrefFor(file) {
  if (!file || !/^src\/content\/pages\/.+\.md$/.test(file)) return null;
  return `${EDITOR_PATH}?file=${encodeURIComponent(file)}`;
}

/** Family of a page: its content folder when the file is known, else from the site path. */
export function familyOf(file, path) {
  const m = /^src\/content\/pages\/([^/]+)\//.exec(file ?? '');
  if (m && FAMILY_LABELS[m[1]]) return m[1];
  if (m) return 'diger';
  if (!path) return 'site';
  const first = path.split('/')[1] ?? '';
  const byPrefix = { rehber: 'rehber', universite: 'uni', 'yuksek-lisans': 'yl', 'dil-okullari': 'dil', ulkeler: 'pillars', lise: 'lise-yaz', 'yaz-okulu': 'lise-yaz', araclar: 'araclar', ofisler: 'offices' };
  return byPrefix[first] ?? 'core';
}

/** Short content hash of what the item says (severity, title, detail, pages). */
export function itemHash({ severity, title, detail, pages }) {
  const basis = JSON.stringify([severity, title, detail ?? '', (pages ?? []).map((p) => p.path)]);
  return createHash('sha256').update(basis).digest('hex').slice(0, 16);
}

/** Builds a complete item with defaults, family, editHref and hash. */
export function makeItem({ id, section, kind, severity, page = null, file = null, title, detail = '', editHref, pages, family }) {
  if (!SEVERITIES.includes(severity)) throw new Error(`bad severity "${severity}" for ${id}`);
  const item = {
    id,
    section,
    kind,
    severity,
    page,
    file,
    title,
    detail,
    editHref: editHref === undefined ? editHrefFor(file) : editHref,
    family: family ?? familyOf(file, page),
  };
  if (pages?.length) {
    item.pages = pages.map((p) => ({ path: p.path ?? null, file: p.file ?? null, editHref: p.editHref ?? editHrefFor(p.file) }));
    // The page-family filter also matches an item through any page it covers.
    item.families = [...new Set(item.pages.map((p) => familyOf(p.file, p.path)))].sort();
  }
  item.hash = itemHash(item);
  return item;
}

const SEV_RANK = { yüksek: 0, orta: 1, düşük: 2 };
export const bySeverity = (a, b) => SEV_RANK[a.severity] - SEV_RANK[b.severity] || String(a.page ?? '').localeCompare(String(b.page ?? '')) || a.id.localeCompare(b.id);

/** `{ total, bySeverity: {yüksek, orta, düşük}, bySection: { id: { total, yüksek, orta, düşük } } }`. */
export function summarize(sections) {
  const zero = () => ({ total: 0, yüksek: 0, orta: 0, düşük: 0 });
  const out = { total: 0, bySeverity: { yüksek: 0, orta: 0, düşük: 0 }, bySection: {} };
  for (const s of sections) {
    const c = zero();
    for (const i of s.items) {
      c.total++;
      c[i.severity]++;
      out.bySeverity[i.severity]++;
    }
    out.total += c.total;
    out.bySection[s.id] = c;
  }
  return out;
}
