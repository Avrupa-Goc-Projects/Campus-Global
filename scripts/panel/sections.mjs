// The sections of the "Eksikler" insights. Each builder is pure: it takes data already read from the repo and the
// dist (scripts/panel/repo.mjs, scripts/panel/dist.mjs) and returns items (scripts/panel/item.mjs). Thresholds
// follow the figure watcher (scripts/watch/core.mjs) and the SEO gate (scripts/check-seo.mjs).
import { familyOfKey, SKIP_KEY } from './gap-families.mjs';
import { bySeverity, makeItem } from './item.mjs';

const DAY = 86_400_000;
export const daysBetween = (fromIso, toIso) => Math.round((Date.parse(`${toIso}T00:00:00Z`) - Date.parse(`${fromIso}T00:00:00Z`)) / DAY);

export const THRESHOLDS = {
  /** A fact is listed this many days before its validUntil (brief: 45). */
  factSoonDays: 45,
  /** A fact whose source was opened longer ago than this is listed as low (same as facts:due). */
  factStaleDays: 120,
  /** A page is listed this many days before its reviewBy. */
  reviewSoonDays: 30,
  /** A price list is listed this many days before its validUntil (scripts/watch/core.mjs PRICE_DUE_DAYS). */
  priceSoonDays: 45,
  /** A fact, review date or price list that ends within this many days (or has ended) is yüksek, later ones orta. */
  urgentDays: 7,
  /** A family missing on more pages than this becomes one item with the page list. */
  sitewidePages: 20,
  /** FAQs a page should list. */
  minFaqs: 3,
  /** HTML size: warn and fail limits of check-seo (KB). */
  htmlWarnKb: 600,
  htmlFailKb: 1536,
  /** "Near the limit": title of 60 and description of 155 characters at most (src/content.config.ts). */
  titleNear: 59,
  descNear: 153,
  titleShort: 30,
  descShort: 75,
};

/** Templates that render an FAQ block and a video wall (src/pages/[...slug].astro). */
export const FAQ_TEMPLATES = new Set(['T02', 'T03', 'T03H', 'T04', 'T05', 'T06', 'T07', 'T08', 'T09']);
export const WALL_TEMPLATES = new Set(['T02', 'T03', 'T03H', 'T04', 'T05', 'T07', 'T08', 'T09']);

const list = (xs, max = 8) => (xs.length > max ? `${xs.slice(0, max).join(', ')} ve ${xs.length - max} tane daha` : xs.join(', '));
const finish = (items) => items.sort(bySeverity);

// ---- 1. İçerik boşlukları ------------------------------------------------------------------------------------------

/**
 * Gap keys grouped by key family and page. Keys come from the dist's _gaps.json (preview build) and the page
 * front matter `dataGaps` (a page with dataGaps is not built in production, so its family is always yüksek).
 * A family missing on more than `sitewidePages` pages becomes one item with the page list; otherwise there is one
 * item per family and page.
 */
export function contentGaps({ pages, gaps }) {
  const byPath = new Map(pages.map((p) => [p.path, p]));
  const keysByPage = new Map();
  const add = (path, key) => {
    if (SKIP_KEY(key)) return;
    if (!keysByPage.has(path)) keysByPage.set(path, new Set());
    keysByPage.get(path).add(key);
  };
  for (const [path, v] of Object.entries(gaps?.pages ?? {})) {
    const page = byPath.get(path);
    if (page?.hidden || /^\/(?:fixture|dev)\//.test(path)) continue;
    for (const k of v.gaps ?? []) add(path, k);
  }
  for (const p of pages) if (!p.hidden) for (const k of p.dataGaps) add(p.path, k);

  // One entry per page and family; entries are then grouped by family and "hidden in production".
  const groups = new Map();
  for (const [path, keys] of [...keysByPage].sort(([a], [b]) => a.localeCompare(b))) {
    const page = byPath.get(path);
    const fmKeys = new Set(page?.dataGaps ?? []);
    const families = new Map();
    for (const k of keys) {
      const f = familyOfKey(k);
      if (!families.has(f.id)) families.set(f.id, { f, keys: [] });
      families.get(f.id).keys.push(k);
    }
    for (const { f, keys: fk } of families.values()) {
      const hidden = fk.some((k) => fmKeys.has(k)) && f.id !== 'taslak';
      const g = `${f.id}|${hidden}`;
      if (!groups.has(g)) groups.set(g, { f, hidden, entries: [] });
      groups.get(g).entries.push({ path, file: page?.file ?? null, keys: fk.sort() });
    }
  }

  const items = [];
  for (const { f, hidden, entries } of groups.values()) {
    const severity = hidden ? 'yüksek' : f.severity;
    const kind = hidden ? 'gap-unpublished' : 'gap';
    const note = hidden ? ' Bu bilgi gelene kadar sayfa yalnız önizlemede görünür.' : '';
    if (entries.length > THRESHOLDS.sitewidePages) {
      // A site-wide chip (menu, footer) or one business answer that unlocks many pages: one item, the page list inside.
      const keys = [...new Set(entries.flatMap((e) => e.keys))].sort();
      items.push(makeItem({
        id: `icerik:${f.id}:${hidden ? 'yayinda-degil' : 'cok-sayfa'}`,
        section: 'icerik',
        kind: `${kind}-many`,
        severity,
        family: 'site',
        pages: entries,
        title: hidden ? `${f.label} bekleniyor: ${entries.length} sayfa yayında değil` : `${f.label} eksik (${entries.length} sayfa)`,
        detail: `${f.provide} Eksik alanlar: ${list(keys, 6)}.${note}`,
      }));
      continue;
    }
    for (const e of entries) {
      items.push(makeItem({
        id: `icerik:${f.id}:${e.path}`,
        section: 'icerik',
        kind,
        severity,
        page: e.path,
        file: e.file,
        title: hidden ? `${f.label} bekleniyor: sayfa yayında değil` : `${f.label} eksik`,
        detail: `${f.provide} Eksik alanlar: ${list(e.keys)}.${note}`,
      }));
    }
  }
  return finish(items);
}

// ---- 2. Rakamlar -------------------------------------------------------------------------------------------------

/**
 * Facts whose validUntil passed or is near, facts whose source was opened long ago, pages whose reviewBy passed or
 * is near, price lists that ended or end soon. `manifest`: scripts/watch/manifest.mjs buildManifest().
 */
export function figureGaps({ manifest, pages, today, sheetFile = () => null }) {
  const items = [];
  const pagesRef = (ps) => (ps ?? []).map((p) => ({ path: p.path, file: p.file }));
  for (const f of manifest?.facts ?? []) {
    const where = f.pages?.length ? ` Basan sayfalar: ${list(f.pages.map((p) => p.path), 5)}.` : ' Henüz hiçbir sayfa basmıyor.';
    const base = { section: 'rakamlar', page: f.pages?.[0]?.path ?? null, file: `src/content/facts/${f.topic}.json`, editHref: null, pages: pagesRef(f.pages) };
    if (f.validUntil) {
      const left = daysBetween(today, f.validUntil);
      if (left < 0 || left <= THRESHOLDS.factSoonDays) {
        items.push(makeItem({
          ...base,
          id: `rakamlar:fact-valid:${f.topic}.${f.key}`,
          kind: left < 0 ? 'fact-expired' : 'fact-expires-soon',
          severity: left <= THRESHOLDS.urgentDays ? 'yüksek' : 'orta',
          title: left < 0 ? `${f.label}: geçerliliği ${f.validUntil} tarihinde bitti` : `${f.label}: geçerliliği ${f.validUntil} tarihinde bitiyor (${left} gün)`,
          detail: `Sitedeki değer: ${f.value}. Resmî kaynağı açıp yeni değeri ve geçerlilik tarihini gir: ${f.sourceName} (${f.sourceUrl}).${where}`,
        }));
        continue;
      }
    }
    if (f.checked && !f.derived) {
      const age = daysBetween(f.checked, today);
      if (age > THRESHOLDS.factStaleDays) {
        items.push(makeItem({
          ...base,
          id: `rakamlar:fact-stale:${f.topic}.${f.key}`,
          kind: 'fact-stale',
          severity: 'düşük',
          title: `${f.label}: kaynağı ${age} gün önce açıldı`,
          detail: `Sitedeki değer: ${f.value}. Son kontrol ${f.checked}. Kaynağı açıp alıntının hâlâ geçerli olduğunu doğrula: ${f.sourceName} (${f.sourceUrl}).${where}`,
        }));
      }
    }
  }
  for (const p of pages) {
    if (p.hidden || !p.reviewBy) continue;
    const left = daysBetween(today, p.reviewBy);
    if (left > THRESHOLDS.reviewSoonDays) continue;
    items.push(makeItem({
      id: `rakamlar:review:${p.path}`,
      section: 'rakamlar',
      kind: left < 0 ? 'review-passed' : 'review-soon',
      severity: left <= THRESHOLDS.urgentDays ? 'yüksek' : 'orta',
      page: p.path,
      file: p.file,
      title: left < 0 ? `Gözden geçirme tarihi ${p.reviewBy} geçti` : `Gözden geçirme tarihi yaklaşıyor: ${p.reviewBy} (${left} gün)`,
      detail: 'Sayfadaki değişebilir bilgileri (vize kuralı, son başvuru tarihi, tutar) resmî kaynaktan yeniden kontrol et, sonra reviewBy tarihini ileri al.',
    }));
  }
  for (const s of manifest?.priceSheets ?? []) {
    const left = daysBetween(today, s.validUntil);
    if (left > THRESHOLDS.priceSoonDays) continue;
    items.push(makeItem({
      id: `rakamlar:price:${s.campus}`,
      section: 'rakamlar',
      kind: left < 0 ? 'price-expired' : 'price-expires-soon',
      severity: left <= THRESHOLDS.urgentDays ? 'yüksek' : 'orta',
      page: s.pages?.[0]?.path ?? null,
      file: sheetFile(s.campus),
      editHref: null,
      pages: pagesRef(s.pages),
      title: left < 0 ? `${s.label}: ${s.validUntil} tarihinde bitti` : `${s.label}: ${s.validUntil} tarihinde bitiyor (${left} gün)`,
      detail: `Okulun yeni fiyat listesini al ve tabloyu güncelle: ${s.pricesUrl}.`,
    }));
  }
  return finish(items);
}

// ---- 3. SSS --------------------------------------------------------------------------------------------------------

/** Unreviewed FAQs per page, pages with fewer than `minFaqs` FAQs, FAQ files no page lists (grouped by folder). */
export function faqGaps({ pages, faqs }) {
  const byId = new Map(faqs.map((f) => [f.id, f]));
  const listed = new Set();
  const items = [];
  for (const p of pages) {
    if (p.hidden) continue;
    for (const id of p.faqs) listed.add(id);
    const unreviewed = p.faqs.map((id) => byId.get(id)).filter((f) => f && !f.reviewed);
    if (unreviewed.length) {
      items.push(makeItem({
        id: `sss:unreviewed:${p.path}`,
        section: 'sss',
        kind: 'faq-unreviewed',
        severity: 'orta',
        page: p.path,
        file: p.file,
        title: `${unreviewed.length} SSS gözden geçirilmedi`,
        detail: `Gözden geçirilmeyen SSS yayında görünmez. Sorular: ${list(unreviewed.map((f) => `"${f.q}"`), 4)}.`,
      }));
    }
    if (FAQ_TEMPLATES.has(p.template) && p.faqs.length < THRESHOLDS.minFaqs) {
      items.push(makeItem({
        id: `sss:few:${p.path}`,
        section: 'sss',
        kind: 'faq-few',
        severity: p.faqs.length === 0 ? 'orta' : 'düşük',
        page: p.path,
        file: p.file,
        title: p.faqs.length === 0 ? 'Sayfada hiç SSS yok' : `Sayfada ${p.faqs.length} SSS var (en az ${THRESHOLDS.minFaqs})`,
        detail: `Bu sayfa için en az ${THRESHOLDS.minFaqs} soru ve cevap ekle; SSS bölümü ve FAQ işaretlemesi bunlardan oluşur.`,
      }));
    }
  }
  const orphans = new Map();
  for (const f of faqs) {
    if (listed.has(f.id)) continue;
    const folder = f.id.includes('/') ? f.id.split('/')[0] : '(kök)';
    if (!orphans.has(folder)) orphans.set(folder, []);
    orphans.get(folder).push(f);
  }
  for (const [folder, fs] of [...orphans].sort(([a], [b]) => a.localeCompare(b))) {
    items.push(makeItem({
      id: `sss:orphan:${folder}`,
      section: 'sss',
      kind: 'faq-orphan',
      severity: 'düşük',
      file: folder === '(kök)' ? 'src/content/faqs/' : `src/content/faqs/${folder}/`,
      editHref: null,
      family: 'site',
      title: `${fs.length} SSS hiçbir sayfada listelenmiyor (${folder})`,
      detail: `Bu dosyalar hiçbir sayfanın SSS listesinde yok: ${list(fs.map((f) => f.id.split('/').pop()), 6)}. Uygun sayfaya ekle ya da sil.`,
    }));
  }
  return finish(items);
}

// ---- 4. Video ------------------------------------------------------------------------------------------------------

/**
 * The shoot list (`videoGaps` of src/data/videoStories.ts) and pages about a country whose wall stays empty
 * (`videosFor` returns nothing). `videos`: `{ videoGaps, videosFor }` from that module.
 */
export function videoGapItems({ pages, videos, countryNames = {}, lineNames = {} }) {
  if (!videos) return [];
  const byPath = new Map(pages.map((p) => [p.path, p]));
  const items = [];
  const planned = new Set();
  for (const g of videos.videoGaps ?? []) {
    for (const p of g.pages) planned.add(p);
    const refs = g.pages.map((path) => ({ path, file: byPath.get(path)?.file ?? null }));
    items.push(makeItem({
      id: `video:gap:${g.id}`,
      section: 'video',
      kind: 'video-shoot',
      severity: 'orta',
      page: g.pages[0] ?? null,
      file: 'src/data/videoStories.ts',
      editHref: null,
      family: refs[0]?.file ? undefined : 'site',
      pages: refs,
      title: `Çekilecek video: ${g.title}`,
      detail: `Bu video şu sayfalarda bekleniyor: ${g.pages.join(', ')}. Çekilip yayınlanınca src/data/videoStories.ts listesine eklenir.`,
    }));
  }
  const empty = new Map();
  for (const p of pages) {
    if (p.hidden || p.dataGaps.length || !WALL_TEMPLATES.has(p.template) || !p.country || planned.has(p.path)) continue;
    const shown = videos.videosFor({ ids: p.videos ?? undefined, line: p.line ?? undefined, country: p.country, isHub: p.template === 'T02', path: p.path });
    if (shown.length > 0) continue;
    const g = `${p.country}|${p.line ?? ''}`;
    if (!empty.has(g)) empty.set(g, []);
    empty.get(g).push(p);
  }
  for (const [g, ps] of [...empty].sort(([a], [b]) => a.localeCompare(b))) {
    const [country, line] = g.split('|');
    const what = `${countryNames[country] ?? country}${line ? `, ${lineNames[line] ?? line}` : ''}`;
    items.push(makeItem({
      id: `video:wall:${g}`,
      section: 'video',
      kind: 'video-wall-empty',
      severity: ps.length >= 5 ? 'orta' : 'düşük',
      page: ps[0].path,
      file: ps[0].file,
      pages: ps.length > 1 ? ps.map((p) => ({ path: p.path, file: p.file })) : undefined,
      title: ps.length > 1 ? `Video yok: ${what} (${ps.length} sayfa)` : `Video yok: ${what}`,
      detail: `${ps.length > 1 ? 'Bu sayfaların' : 'Bu sayfanın'} video duvarı boş: ${what} için yayında öğrenci videosu yok. Bir video çekilip src/data/videoStories.ts listesine eklenince duvarlarda kendiliğinden görünür.`,
    }));
  }
  return finish(items);
}

// ---- 5. SEO ------------------------------------------------------------------------------------------------------

const h1Text = (msg) => {
  let m = /^duplicate H1 hook "(.+)"$/.exec(msg);
  if (m) return [`Aynı H1 kancası birden çok sayfada`, `"${m[1]}" kancası şu sayfalarda aynı; her sayfanın H1 kancası kendine özgü olmalı.`];
  m = /^H1 hook is (\d+) chars \(max (\d+)\)/.exec(msg);
  if (m) return [`H1 kancası uzun (${m[1]} karakter, en fazla ${m[2]})`, 'H1’in iki noktadan sonraki kısmı iki satıra sığmalı; kısalt.'];
  m = /^H1 has no "Kicker: hook" split and is (\d+) chars \(max (\d+)\)/.exec(msg);
  if (m) return [`H1 bölünmemiş ve uzun (${m[1]} karakter)`, `H1’i "Üst başlık: kanca" biçiminde yaz ya da ${m[2]} karaktere indir.`];
  return ['H1 uyarısı', msg];
};

/**
 * SEO items from the dist scan (scripts/panel/dist.mjs), the gate's _seo-report.json, the keyword audit and the H1
 * warnings of check-seo. Only pages that are indexable in production count.
 */
export function seoGaps({ pages, dist, seoReport, keywordAudit, h1Warnings = [] }) {
  if (!dist) return [];
  const byPath = new Map(pages.map((p) => [p.path, p]));
  const fileOf = (path) => byPath.get(path)?.file ?? null;
  const builtInProd = (path) => {
    const p = byPath.get(path);
    return !(p && (p.hidden || p.dataGaps.length)) && !/^\/(?:fixture|dev)\//.test(path) && path !== '/404.html';
  };
  const considered = [...dist.values()].filter((s) => builtInProd(s.path) && s.indexable);
  const sources = [...dist.values()].filter((s) => builtInProd(s.path));
  const inbound = new Map();
  for (const s of sources) {
    for (const [kind, set] of [['main', s.mainLinks], ['any', s.allLinks]]) {
      for (const to of set) {
        if (!inbound.has(to)) inbound.set(to, { main: new Set(), any: new Set() });
        inbound.get(to)[kind].add(s.path);
      }
    }
  }
  const report = new Map((seoReport ?? []).map((r) => [r.path, r]));
  const items = [];
  const nearTitle = [];
  const nearDesc = [];
  for (const s of considered) {
    const r = report.get(s.path) ?? {};
    const titleLen = r.titleLen ?? s.titleLen;
    const descLen = r.descLen ?? s.descLen;
    const kb = r.kb ?? Math.round((s.bytes / 1024) * 10) / 10;
    const file = fileOf(s.path);
    const base = { section: 'seo', page: s.path, file };
    const kw = keywordAudit?.get(s.path);
    if (kw?.hard?.length) {
      items.push(makeItem({ ...base, id: `seo:keyword-hard:${s.path}`, kind: 'keyword-hard', severity: 'yüksek', title: 'Ana anahtar kelime başlıkta, H1’de ya da açıklamada yok', detail: kw.hard.join('; ') }));
    }
    if (kw?.soft?.length) {
      const words = kw.soft.map((m) => /"(.+?)"/.exec(m)?.[1] ?? m);
      items.push(makeItem({ ...base, id: `seo:keyword-soft:${s.path}`, kind: 'keyword-soft', severity: 'orta', title: `${words.length} ikincil anahtar kelime cevapsız`, detail: `Bir ara başlık, SSS sorusu ya da paragrafla cevapla: ${list(words.map((w) => `"${w}"`), 6)}.` }));
    }
    if (titleLen >= THRESHOLDS.titleNear) nearTitle.push({ path: s.path, file });
    else if (titleLen < THRESHOLDS.titleShort) items.push(makeItem({ ...base, id: `seo:title-short:${s.path}`, kind: 'title-short', severity: 'düşük', title: `Başlık kısa (${titleLen} karakter)`, detail: 'Başlık 30-60 karakter arasında olmalı; ana anahtar kelimeyi ve sayfanın sözünü ekle.' }));
    if (descLen >= THRESHOLDS.descNear) nearDesc.push({ path: s.path, file });
    else if (descLen <= THRESHOLDS.descShort) items.push(makeItem({ ...base, id: `seo:desc-short:${s.path}`, kind: 'desc-short', severity: 'düşük', title: `Açıklama kısa (${descLen} karakter)`, detail: 'Açıklama 70-155 karakter arasında olmalı; arama sonucunda tıklatacak bir cümle ekle.' }));
    if (s.path !== '/') {
      const inb = inbound.get(s.path) ?? { main: new Set(), any: new Set() };
      if (inb.any.size === 0) {
        items.push(makeItem({ ...base, id: `seo:orphan:${s.path}`, kind: 'orphan', severity: 'yüksek', title: 'Yetim sayfa: hiçbir sayfa bağlantı vermiyor', detail: 'Yayındaki hiçbir sayfa (menü dahil) bu sayfaya bağlantı vermiyor; yalnız önizlemede duran sayfaların bağlantıları sayılmaz. Google ve ziyaretçi bulamaz: ilgili rehber ya da merkez sayfadan bağlantı ver.' }));
      } else if (inb.main.size <= 1) {
        items.push(makeItem({
          ...base,
          id: `seo:inbound:${s.path}`,
          kind: 'inbound-low',
          severity: inb.main.size === 0 ? 'orta' : 'düşük',
          title: inb.main.size === 0 ? 'Metin içinden hiç bağlantı almıyor' : 'Metin içinden yalnız 1 bağlantı alıyor',
          detail: `Sayfaya yalnız menü veya ortak bölümlerden ulaşılıyor${inb.main.size ? ` (metin içi tek bağlantı: ${[...inb.main][0]})` : ''}. İlgili 2-3 sayfanın metninden bağlantı ver.`,
        }));
      }
    }
    if (kb > THRESHOLDS.htmlWarnKb) {
      items.push(makeItem({ ...base, id: `seo:size:${s.path}`, kind: 'html-size', severity: kb > THRESHOLDS.htmlFailKb ? 'yüksek' : 'orta', title: `Sayfa HTML’i büyük (${kb} KB)`, detail: `Hedef ${THRESHOLDS.htmlWarnKb} KB altı; Google ilk 2 MB’ı okur. Uzun tabloları ya da tekrar eden blokları kısalt.` }));
    }
    if (!s.ogImage) items.push(makeItem({ ...base, id: `seo:og-image:${s.path}`, kind: 'og-image', severity: 'yüksek', title: 'Paylaşım görseli (og:image) yok', detail: 'Sayfa paylaşıldığında görsel çıkmaz.' }));
    if (r.words !== undefined) {
      const tpl = byPath.get(s.path)?.template;
      const min = tpl === 'T09' || tpl === 'T03' ? 1100 : tpl === 'T04' || tpl === 'T07' ? 600 : 0;
      if (min && r.words < min) items.push(makeItem({ ...base, id: `seo:thin:${s.path}`, kind: 'thin', severity: 'düşük', title: `İnce içerik (${r.words} kelime, hedef en az ${min})`, detail: 'Okurun sorusunu tam cevaplayan bölümler ekle (şartlar, maliyet, süreç, örnek).' }));
    }
  }
  // Per-page share images: listed only once the site uses them on some page (schema field `ogImage`).
  if (pages.some((p) => p.ogImage)) {
    for (const s of considered) {
      const p = byPath.get(s.path);
      if (p && !p.ogImage && p.priority === 'P0') items.push(makeItem({ section: 'seo', page: s.path, file: p.file, id: `seo:own-og:${s.path}`, kind: 'own-og-image', severity: 'düşük', title: 'Sayfaya özel paylaşım görseli yok', detail: 'P0 sayfalarında ortak görsel yerine sayfaya özel bir paylaşım görseli (ogImage) kullan.' }));
    }
  }
  if (nearTitle.length) {
    items.push(makeItem({ id: 'seo:title-near-limit', section: 'seo', kind: 'title-near-limit', severity: 'düşük', family: 'site', pages: nearTitle, title: `${nearTitle.length} sayfanın başlığı sınırda (${THRESHOLDS.titleNear}-60 karakter)`, detail: 'Bu başlıklara kelime eklenemez; düzenlerken 60 karakteri aşma (yayın kontrolü geçmez).' }));
  }
  if (nearDesc.length) {
    items.push(makeItem({ id: 'seo:desc-near-limit', section: 'seo', kind: 'desc-near-limit', severity: 'düşük', family: 'site', pages: nearDesc, title: `${nearDesc.length} sayfanın açıklaması sınırda (${THRESHOLDS.descNear}-155 karakter)`, detail: 'Düzenlerken 155 karakteri aşma (yayın kontrolü geçmez).' }));
  }
  for (const [where, msg] of h1Warnings) {
    const paths = where.split(', ').filter((p) => p.startsWith('/'));
    const [title, detail] = h1Text(msg);
    items.push(makeItem({
      id: `seo:h1:${where}`,
      section: 'seo',
      kind: 'h1',
      severity: 'düşük',
      page: paths[0] ?? null,
      file: fileOf(paths[0]),
      pages: paths.length > 1 ? paths.map((path) => ({ path, file: fileOf(path) })) : undefined,
      title,
      detail: paths.length > 1 ? `${detail} Sayfalar: ${paths.join(', ')}.` : detail,
    }));
  }
  return finish(items);
}

// ---- 6. Hikâyeler -------------------------------------------------------------------------------------------------

/** Sample stories still in place and stories without written consent (neither reaches production). */
export function storyGaps({ pages, stories }) {
  const usedOn = new Map();
  for (const p of pages) if (!p.hidden) for (const id of p.stories) usedOn.set(id, [...(usedOn.get(id) ?? []), p]);
  const items = [];
  for (const s of stories) {
    if (!s.isSample && s.consentWritten) continue;
    const on = usedOn.get(s.id) ?? [];
    const page = on[0]?.path ?? (s.homeOrder !== null ? '/' : null);
    const base = { section: 'hikayeler', page, file: s.file, editHref: null, family: on[0]?.file ? undefined : 'site', pages: on.length > 1 ? on.map((p) => ({ path: p.path, file: p.file })) : undefined };
    if (s.isSample) {
      items.push(makeItem({ ...base, id: `hikayeler:sample:${s.id}`, kind: 'story-sample', severity: 'orta', title: `Örnek hikâye hâlâ yerinde: ${s.label}`, detail: 'Örnek hikâyeler yalnız önizlemede görünür. Gerçek bir öğrencinin yazılı onaylı hikâyesi ve fotoğrafıyla değiştir.' }));
    } else {
      items.push(makeItem({ ...base, id: `hikayeler:consent:${s.id}`, kind: 'story-consent', severity: 'yüksek', title: `Yazılı onay yok: ${s.label}`, detail: 'Yazılı onayı olmayan hikâye yayında görünmez. Onay tarihini ve belge numarasını hikâye dosyasına ekle.' }));
    }
  }
  return finish(items);
}
