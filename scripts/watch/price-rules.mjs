// Per-campus settings of the price-list watcher (scripts/watch/prices.mjs), decided by a person who opened the school's
// list. Read by scripts/watch/manifest.mjs, which puts the setting of each campus into the watch manifest as `watch`,
// so the server (which has no source tree) uses the same settings as the CLI.
//
// A rule matches by `campus` (campus id) or by `url` (the campus pricesUrl exactly); a campus rule wins.
// Settings:
//   mode: 'manual', reason   a person checks the list by hand: the school's address cannot be read by a plain GET
//                            (blocked, script-built, an image). Not fetched, never e-mails; shown in the panel with
//                            `reason` (Turkish).
//   also: [url, ...]         further addresses of the school's own list that the sheet was read from (a second PDF,
//                            the accommodation page); an amount counts as found when it stands in any of them.
//   noProbe: true            do not try the pricesUrl with the next year in it (the address has the year for
//                            another reason).
//
// When a rule no longer fits, delete it: the campus is then checked normally.

const IMAGE_ONLY = 'Okulun listesi metin değil görüntü olarak yayımlanıyor; tutarlar otomatik okunamıyor, listeyi tarayıcıda açıp elle karşılaştırın';

export const PRICE_RULES = [
  // Lists a plain GET cannot read as text.
  {
    url: 'https://www.bayswater.ac/en/2027-global-price-list-updates',
    mode: 'manual',
    reason: `${IMAGE_ONLY} (sayfadaki "Price List" bağlantısı playbook.com görüntüleyicisine gidiyor)`,
  },
  { campus: 'gateway-school-of-english-st-julians', mode: 'manual', reason: `${IMAGE_ONLY} (PDF sayfaları resim, pdftotext metin çıkarmıyor)` },
  {
    url: 'https://universitylanguageschool.com/courses/general-english-course/',
    mode: 'manual',
    reason: 'Site bu kontrolün bağlantısını kesiyor (UND_ERR_SOCKET, iki çalıştırmada da); fiyat sayfasını tarayıcıda açıp elle karşılaştırın',
  },

  // The sheet was read from more than one page or file of the school.
  ...['atlas-language-school-dublin', 'atlas-language-school-liverpool', 'atlas-language-school-st-julians'].map((campus) => ({ campus, also: ['https://atlaslanguageschool.com/course-fees/'] })),
  { campus: 'frances-king-londra', also: ['https://francesking.com/school-of-english-london/next-year-accommodation-prices/', 'https://francesking.com/school-of-english-london/next-year-other-prices/'] },
  { campus: 'international-house-london-londra', also: ['https://www.ihlondon.com/new-price-list/accommodation/'] },
  ...['navitas-brisbane', 'navitas-gold-coast'].map((campus) => ({ campus, also: ['https://www.navitasenglish.edu.au/wp-content/uploads/GELI-HomestayFees.pdf'] })),
  // Not the shared fees page: its 2027 block is the Griffith (Brisbane, Gold Coast) list, not Sydney and Perth.
  ...['navitas-perth', 'navitas-sydney'].map((campus) => ({ campus, also: ['https://www.navitasenglish.edu.au/wp-content/uploads/homestay-acc-service-fees2026.pdf'] })),
  { campus: 'delfin-english-school-dublin', also: ['https://delfinschool.com/wp-content/uploads/2026/10/Price-List-New.pdf'] },

  // The school's price page that links the PDF we read: a newer year's list shows up there first.
  { url: 'https://www.englishpath.com/media/vryonry5/ep_price_list_2026-v9i.pdf', also: ['https://www.englishpath.com/pricelist/'] },
  { campus: 'eurospeak-reading', also: ['https://eurospeak.ac.uk/home/price-list/reading-price-list/'] },
  { campus: 'eurospeak-southampton', also: ['https://eurospeak.ac.uk/home/price-list/southampton-price-list/'] },
  { url: 'https://gvenglish.com/wp-content/uploads/2025/12/GV-Fees-Booklet.pdf', also: ['https://gvenglish.com/tuition-fees-policies/'] },
  { campus: 'cork-english-college-cork', also: ['https://corkenglishcollege.com/fees/'] },
];

/** The setting of one campus (`{ campus, pricesUrl }`), or null. */
export function priceRuleFor(campus, rules = PRICE_RULES) {
  const byCampus = rules.find((r) => r.campus === campus.campus);
  const byUrl = rules.find((r) => !r.campus && r.url && r.url === campus.pricesUrl);
  const best = byCampus ?? byUrl;
  if (!best) return null;
  const { campus: _c, url: _u, ...setting } = best;
  return setting;
}
