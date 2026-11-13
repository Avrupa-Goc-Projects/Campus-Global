// Per-source settings of the figure watcher ("Rakam bekçisi"), decided by a person who opened the source. Read by
// scripts/watch/manifest.mjs, which puts the setting of each fact into the watch manifest as `watch`, so the server
// (which has no source tree) uses the same settings as the CLI.
//
// A rule matches a fact by `fact` ("topic.key"), by `url` (the fact's sourceUrl exactly) or by `host` / `prefix` of
// the sourceUrl; a fact rule wins over a url rule, a url rule over a prefix rule, a prefix rule over a host rule.
// Settings:
//   mode: 'manual', reason   a person checks it by hand ("elle kontrol"): the host refuses plain requests from this
//                            client, or the page builds its text by script and no readable official copy exists.
//                            Not fetched; never counted as changed or unreachable; never in the alert e-mail; listed
//                            once per source in the panel and the CLI. `reason` is shown to the office (Turkish).
//   read                     an official machine-readable copy (same publisher) that the watcher reads instead of
//                            sourceUrl, whose page shows the figure only through a script or a download link. The
//                            stored quote must stand in that copy. The visitor still sees sourceUrl.
//   parts                    the quote is assembled from several places of the source joined by this separator
//                            (a range from two table rows); each part must stand on its own.
//   pdfLayout: false         read the PDF in reading order instead of the column layout (a two-column table cell).
//
// When a rule no longer fits (the host opens up, a better URL appears), delete it: the fact is then checked normally.

const BLOCKED = 'Site otomatik istekleri engelliyor (bot doğrulaması veya 403); kaynağı tarayıcıda açıp elle kontrol edin';
const NODE_TLS = 'Sunucunun sertifika zinciri eksik (ara sertifika gönderilmiyor); sunucudaki kontrol bağlanamıyor, tarayıcıda açıp elle kontrol edin';
const NODE_BLOCKED = 'Site sunucudaki kontrolün isteğini reddediyor (tarayıcıda açılıyor); elle kontrol edin';
const SCRIPT_ONLY = 'Sayfa içeriğini script ile yüklüyor, okunabilir resmî kopyası yok; tarayıcıda açıp elle kontrol edin';

export const WATCH_RULES = [
  // Hosts that refuse plain requests from everyone (Cloudflare or AWS WAF challenge, or a 403 for the whole site).
  ...[
    'www.daad.de',
    'www.topuniversities.com',
    'whc.unesco.org',
    'www.calstate.edu',
    'nso.gov.mt',
    'travel.state.gov',
    'www.ox.ac.uk',
    'www.rtu.lv',
    'english.swps.pl',
    'www12.statcan.gc.ca',
    'valutazioni-afam.mur.gov.it',
    'tfgm.com',
  ].map((host) => ({ host, mode: 'manual', reason: BLOCKED })),
  { prefix: 'https://www.census.gov/quickfacts/', mode: 'manual', reason: BLOCKED },
  // Hosts a browser and curl read, but the watcher's Node client cannot.
  { host: 'www.ua.gov.tr', mode: 'manual', reason: NODE_TLS },
  { host: 'www.cimea.it', mode: 'manual', reason: NODE_TLS },
  { host: 'dokuman.osym.gov.tr', mode: 'manual', reason: `${NODE_BLOCKED} (ÖSYM "Erişim Engellendi" sayfası gösteriyor)` },
  { host: 'randevu.nvi.gov.tr', mode: 'manual', reason: `${NODE_BLOCKED} (bağlantıyı kesiyor)` },
  { host: 'www.utoronto.ca', mode: 'manual', reason: `${NODE_BLOCKED} (CloudFront 403)` },
  { url: 'https://www.ets.org/toefl/test-takers/ibt/register/fees.html', mode: 'manual', reason: `${NODE_BLOCKED} (yanıt başlıkları çok büyük)` },
  // Pages whose figures are not in the text a plain GET gets.
  { url: 'https://opintopolku.fi/konfo/en/sivu/application-periods', mode: 'manual', reason: `${SCRIPT_ONLY} (arkadaki JSON dosyasının adresi her yayında değişiyor)` },
  {
    url: 'https://www.britishcouncil.org.tr/exam/ielts/dates-fees-locations',
    mode: 'manual',
    reason: 'Sınav tarihi ve ücret listesi script ile yükleniyor ve her alıntı tek bir sınav tarihine bağlı (tarih geçince listeden düşüyor); tarayıcıda ücretlere bakın',
  },
  {
    url: 'https://ielts.idp.com/turkey/test-dates/istanbul',
    mode: 'manual',
    reason: 'Oturum listesi tarihe bağlı ve kâğıtla yazma oturumları düz sayfada listelenmiyor; tarayıcıda "Writing on Paper" filtresiyle ücrete bakın',
  },
  ...['https://www.osym.gov.tr/2026-yds2-kilavuz-ve-basvuru-bilgileri', 'https://www.osym.gov.tr/yokdil2-kilavuz-ve-basvuru-bilgileri-20260624105822135', 'https://www.osym.gov.tr/2026elektronik-yabanci-dil-sinavi-2026-eyds-kilavuzu'].map(
    (url) => ({ url, mode: 'manual', reason: 'Sayfada yalnız belge bağlantıları var; rakamlar kılavuz PDF’inde ve dokuman.osym.gov.tr sunucudaki kontrolü engelliyor; kılavuzu tarayıcıda açıp elle kontrol edin' }),
  ),

  // Official machine-readable copies behind a landing page or a script-built table.
  ...['02-bundeslaender', 'Archiv/GVAuszugJ/31122025_Auszug_GV', '05-staedte'].map((name) => ({
    url: `https://www.destatis.de/DE/Themen/Laender-Regionen/Regionales/Gemeindeverzeichnis/Administrativ/${name}.html`,
    read: `https://www.destatis.de/DE/Themen/Laender-Regionen/Regionales/Gemeindeverzeichnis/Administrativ/${name}.xlsx?__blob=publicationFile`,
  })),
  ...['13948', '21510', '24138'].map((no) => ({
    url: `https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=${no}&MevzuatTur=7&MevzuatTertip=5`,
    read: `https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.${no}.pdf`,
  })),
  {
    url: 'https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1710014801',
    read: 'https://www150.statcan.gc.ca/t1/wds/rest/getDataFromVectorByReferencePeriodRange?vectorIds=%221589858367%22,%221589887692%22,%221589878032%22,%221589917707%22,%221589908737%22,%221589930472%22,%221589911152%22,%221589898732%22,%221589873202%22,%221589888037%22,%221589888727%22,%221589863197%22,%221589918397%22&startRefPeriod=2025-01-01&endReferencePeriod=2025-01-01',
  },
  {
    url: 'https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1710015501',
    read: 'https://www150.statcan.gc.ca/t1/wds/rest/getDataFromVectorByReferencePeriodRange?vectorIds=%221592182684%22&startRefPeriod=2024-01-01&endReferencePeriod=2025-01-01',
  },
  { fact: 'barcelona-sehir-bilgileri.population-2025', read: 'https://servicios.ine.es/wstempus/js/ES/DATOS_SERIE/DPOP2665?nult=1' },
  { fact: 'salamanca-sehir-bilgileri.population-2025', read: 'https://servicios.ine.es/wstempus/js/ES/DATOS_SERIE/DPOP16879?nult=1' },
  { url: 'https://drive.google.com/file/d/1t3RVK3qVFvKFItzDfiC6TDmiUY2rAQ1a/view', read: 'https://drive.google.com/uc?export=download&id=1t3RVK3qVFvKFItzDfiC6TDmiUY2rAQ1a' },

  // Quotes that are verbatim but not in one piece.
  { fact: 'bristol-sehir-rehberi.uob-halls-selfcatered', parts: ' / ' },
  { fact: 'bristol-sehir-rehberi.uob-halls-catered', parts: ' / ' },
  { url: 'https://english.nye.hu/sites/english.nye.hu/files/Tuition%20fee%20discounts%20for%20applicants%20and%20students%20-%20valid%20from%202027-2028.pdf', pdfLayout: false },
];

const hostOf = (url) => {
  try {
    return new URL(url).host;
  } catch {
    return '';
  }
};

/**
 * The watcher setting of one fact (`{ topic, key, sourceUrl }`), or null. Keys of the result: mode, reason, read,
 * parts, pdfLayout (only those the rule sets).
 */
export function watchRuleFor(fact, rules = WATCH_RULES) {
  const id = `${fact.topic}.${fact.key}`;
  const host = hostOf(fact.sourceUrl);
  const rank = (r) => (r.fact ? (r.fact === id ? 4 : 0) : r.url ? (r.url === fact.sourceUrl ? 3 : 0) : r.prefix ? (fact.sourceUrl.startsWith(r.prefix) ? 2 : 0) : r.host === host ? 1 : 0);
  let best = null;
  let bestRank = 0;
  for (const r of rules) {
    const n = rank(r);
    if (n > bestRank) [best, bestRank] = [r, n];
  }
  if (!best) return null;
  const { fact: _f, url: _u, prefix: _p, host: _h, ...setting } = best;
  return setting;
}
