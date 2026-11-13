// Video wall data. Files: public/videos/stories/<id>.mp4 (540x960 H.264, faststart) with <id>.webp
// poster (540x960), <id>-m.webp (360 px wide) and <id>-sq.webp (compact square) poster variants (run
// node scripts/poster-variants.mjs after adding a video) and <id>-t.webp thumb (168x168).
// - Campus Global's own Instagram reels (@campusgloball, @campus.italya), added 2026-11-10; source
//   list and shoot list: _bmad-output/planning-artifacts/astro-build/70-instagram-videolar-2026-11-10.md.
//   Titles come from the reel caption or what the speaker says; nothing is added.
// - Campus Global's YouTube channel (@campusglobaltürkiye), added 2026-11-12: the 1080x1920 copies
//   of reels the archive only had at 360x640, ids are YouTube ids; doc 71
//   (_bmad-output/planning-artifacts/astro-build/71-youtube-videolar-2026-11-12.md). Three Italy
//   clips have no better copy and stay 360x640 (never upscaled).
// - Five Avrupa Göç story videos (user decision 2026-11-05), copied from avrupagoc.com assets/v7/stories
//   (titles from its ag-story.js): DXkL5Hcgla2, DaLPxATGQ8d, DYfRb2fFFLO, DZ0LdR8khr0, DWwsuhzApnt.
import type { LineId } from '@/data/nav';

export interface VideoStory {
  id: string;
  title: string;
  line: LineId;
  /** Country id (src/data/countryPriority.ts ids), '' for a video about no single country. */
  country: string;
  /** Who speaks: our student (default, "Gerçek öğrenci" badge), our team, or someone we do not
   *  claim as ours (a student abroad, a presenter): no badge. */
  kind?: 'student' | 'team' | 'info';
  /** Page paths where this video leads the wall. */
  pages?: readonly string[];
  /** Only on `pages` (and explicit lists): kept out of the line and country walls. */
  pinnedOnly?: boolean;
  /** Upload date (YYYY-MM-DD; Instagram, or YouTube for YouTube ids), for VideoObject.uploadDate. */
  uploaded?: string;
  /** Length in whole seconds, for VideoObject.duration and the card's length label. */
  seconds?: number;
  /** Programme the speaker studies, when the video names one more precisely than the line
   *  ("Tıp"); the card line otherwise shows the line's level (VideoWall.astro). */
  program?: string;
}

const italyCities = ['/universite/italya/roma/', '/universite/italya/milano/', '/universite/italya/torino/', '/universite/italya/bologna/', '/universite/italya/padova/'];

export const videoStories: VideoStory[] = [
  // Italy
  { id: 'DeL_pZbx8j5', title: 'YKS’den sonra 3 ay IMAT’a çalıştı, Roma’da tıp okuyor', line: 'uni', country: 'italya', pages: ['/universite/italya/tip/', '/sinavlar/imat/'], uploaded: '2026-10-07', seconds: 25, program: 'Tıp' },
  { id: 'DePaPbAxQ_y', title: 'İtalya’da İngilizce tıp okumak', line: 'uni', country: 'italya', kind: 'team', pages: ['/universite/italya/tip/', '/sinavlar/imat/'], uploaded: '2026-10-08', seconds: 16, program: 'Tıp' },
  { id: 'DeKTuoGxmb1', title: 'ALES’siz İtalya’da yüksek lisans', line: 'yl', country: 'italya', kind: 'team', pages: ['/yuksek-lisans/italya/'], uploaded: '2026-10-06', seconds: 14 },
  { id: 'DepeDTXxhTI', title: 'İtalya’da devlet bursuyla okumak', line: 'uni', country: 'italya', kind: 'team', pinnedOnly: true, pages: ['/universite/italya/dsu-bursu/', '/ulkeler/italya/burslar/'], uploaded: '2026-10-18', seconds: 16 },
  { id: 'Ddt2J0rCay2', title: 'IMAT sınavı zor mu?', line: 'uni', country: 'italya', kind: 'team', pages: ['/sinavlar/imat/', '/universite/italya/tip/'], uploaded: '2026-09-25', seconds: 22 },
  { id: 'DM-tuthCUb4', title: 'İtalya’da okumak için İtalyanca şart mı?', line: 'yl', country: 'italya', kind: 'team', uploaded: '2025-08-05', seconds: 21 },
  { id: 'DS3JCDiAi0-', title: 'İtalya’da hangi şehirde okumalı?', line: 'uni', country: 'italya', kind: 'info', pinnedOnly: true, pages: [...italyCities, '/ulkeler/italya/'], uploaded: '2025-12-29', seconds: 38 },
  { id: 'DSdJO2Ggt5V', title: 'İtalya’ya varınca ilk yapılacak 3 iş', line: 'rehber', country: 'italya', kind: 'info', pinnedOnly: true, pages: ['/ulkeler/italya/', '/ulkeler/italya/codice-fiscale/', '/ulkeler/italya/vize/'], uploaded: '2025-12-19', seconds: 23 },
  { id: 'DSQFnPcAn4r', title: 'LUISS’te işletme: grup projeleri ve firma araştırmaları', line: 'uni', country: 'italya', kind: 'info', pages: ['/universite/italya/ozel-universiteler/'], uploaded: '2025-12-14', seconds: 14 },
  { id: 'DPjsUcfAsRp', title: 'İtalya’da İngilizce mühendislik okunabilir mi?', line: 'uni', country: 'italya', kind: 'team', pages: ['/universite/italya/muhendislik/', '/sinavlar/tolc-cent-s/'], uploaded: '2025-10-08', seconds: 8 },
  { id: 'DOi_Koogn8K', title: 'İtalya’da mezun olduktan sonra iş aramak', line: 'uni', country: 'italya', kind: 'team', pinnedOnly: true, pages: ['/ulkeler/italya/ogrenciyken-calismak/', '/rehber/mezuniyet-sonrasi-calisma-izni/'], uploaded: '2025-09-13', seconds: 13 },
  // Germany, university
  { id: 'DYDMggjxo5j', title: 'YKS’de kazandı, 1 yıldır Almanya’da', line: 'uni', country: 'almanya', pages: ['/universite/almanya/'], uploaded: '2026-05-07', seconds: 23 },
  { id: 'DaYH7yVDR8U', title: 'İki kurumdan kabul aldı, Almanya’yı anlatıyor', line: 'uni', country: 'almanya', uploaded: '2026-07-04', seconds: 22 },
  { id: 'DaqL7zvAg41', title: 'Antalya’dan Almanya’ya, endüstri mühendisliği', line: 'uni', country: 'almanya', pages: ['/ulkeler/almanya/'], uploaded: '2026-07-11', seconds: 28 },
  { id: 'DXpiO2ujCUU', title: 'Adana’dan Almanya’ya, hedefi informatik', line: 'uni', country: 'almanya', uploaded: '2026-04-27', seconds: 29 },
  { id: 'DYKw5r5gUQ6', title: 'Aydın’dan Almanya’ya, iki üniversiteden kabul', line: 'uni', country: 'almanya', uploaded: '2026-05-10', seconds: 11 },
  { id: 'DXKjuVtEVNC', title: '7 aydır Almanya’da, informatik okuyacak', line: 'uni', country: 'almanya', uploaded: '2026-04-15', seconds: 19 },
  { id: 'DXcYXk1jDaK', title: 'Hep Almanya’da okumak istemişti', line: 'uni', country: 'almanya', uploaded: '2026-04-22', seconds: 12 },
  { id: 'PLjzkV7JFog', title: 'Aydın’dan Dortmund’a: iki kabul, şimdi dil kursunda', line: 'uni', country: 'almanya', pages: ['/universite/almanya/sartli-kabul/', '/universite/almanya/dortmund/'], uploaded: '2026-05-05', seconds: 34 },
  { id: 'XKv0enjEJFA', title: 'Almancayı sertifika için değil, zevk alarak öğren', line: 'uni', country: 'almanya', pages: ['/sinavlar/testdaf-dsh/', '/sinavlar/telc/'], uploaded: '2026-05-14', seconds: 23 },
  { id: 'DXkL5Hcgla2', title: 'YKS’de kazandı, Almanya’da okuyor', line: 'uni', country: 'almanya', seconds: 13 },
  { id: 'DaLPxATGQ8d', title: 'Almanya’da 3 farklı üniversiteden kabul aldı', line: 'uni', country: 'almanya', seconds: 19 },
  { id: 'DYfRb2fFFLO', title: '18 yaşında Almanya’ya geldi', line: 'uni', country: 'almanya', seconds: 30 },
  { id: 'DNdsuz3M-X1', title: 'Almanya’daki öğrencilerimizle buluşma', line: 'uni', country: 'almanya', kind: 'team', uploaded: '2025-08-17', seconds: 54 },
  { id: 'DYnRblvD0Mj', title: 'Türk-Alman Üniversitesi’nden Duisburg-Essen’e', line: 'uni', country: 'almanya', kind: 'info', uploaded: '2026-05-21', seconds: 16 },
  { id: 'DZkoCzJggiz', title: 'YKS ile Almanya: bir öğrencinin tavsiyesi', line: 'uni', country: 'almanya', kind: 'info', uploaded: '2026-06-14', seconds: 13 },
  { id: 'DXkMd5LjHA3', title: 'Almanya’ya gelmek isteyenlere tavsiye', line: 'uni', country: 'almanya', kind: 'info', uploaded: '2026-04-25', seconds: 11 },
  { id: 'DU3kmfqDH3M', title: 'Constructor Üniversitesi kampüs turu', line: 'uni', country: 'almanya', kind: 'info', pinnedOnly: true, pages: ['/universite/almanya/ozel-universiteler/'], uploaded: '2026-02-17', seconds: 60 },
  // Germany, master's
  { id: 'DY-f-3xCsso', title: 'A1 Almanca ile üç üniversiteden master kabulü', line: 'yl', country: 'almanya', pages: ['/yuksek-lisans/almanya/'], uploaded: '2026-05-30', seconds: 10 },
  { id: 'DZ8EJBlgEHS', title: 'Fuarda tanıştık, şimdi Almanya’da', line: 'yl', country: 'almanya', uploaded: '2026-06-23', seconds: 9 },
  { id: 'DYSmWe0Ab6E', title: 'Atacan Almanya’da master’a başladı', line: 'yl', country: 'almanya', uploaded: '2026-05-13', seconds: 15 },
  { id: 'DZ0LdR8khr0', title: 'Almanya’da dil şartsız yüksek lisans', line: 'yl', country: 'almanya', seconds: 12 },
  { id: 'DWwsuhzApnt', title: 'Antalya’dan Almanya’ya yüksek lisansa', line: 'yl', country: 'almanya', seconds: 18 },
  // Poland, Czechia, Austria
  { id: 'DV4Gf3JjKzU', title: 'Polonya’da üniversite kabul şartları', line: 'uni', country: 'polonya', kind: 'team', uploaded: '2026-03-14', seconds: 25 },
  { id: 'DaOIDAZDr8O', title: 'Polonya’da okurken çalışma hakkı', line: 'uni', country: 'polonya', kind: 'team', uploaded: '2026-06-30', seconds: 19 },
  { id: 'DU_XW38DCcB', title: 'Çekya: Prag’da üniversite', line: 'uni', country: 'cekya', kind: 'team', uploaded: '2026-02-20', seconds: 17 },
  // Austria students (YouTube copies): Ege and Batuhan are ours (captions: "öğrencimiz",
  // "danışanımız"; their second videos show the same person), Atilla and Kerem are not claimed.
  { id: '6sLfcNwXYkw', title: 'Bir yıl Türkiye’de okudu, şimdi Avusturya’da yapay zekâ', line: 'uni', country: 'avusturya', pages: ['/universite/turkiye-uni-yurtdisi/', '/rehber/yurtdisinda-okumak-icin-yks-sart-mi/'], uploaded: '2026-02-04', seconds: 13 },
  { id: 'yZwMNmSygvQ', title: 'Yıldız Teknik’i bıraktı, Avusturya’da yapay zekâ okuyor', line: 'uni', country: 'avusturya', pages: ['/universite/turkiye-uni-yurtdisi/'], uploaded: '2026-02-06', seconds: 11 },
  { id: 'OUCVBwqht_8', title: 'Yeşil pasaportla geldi, vizeye Avusturya’da başvurdu', line: 'uni', country: 'avusturya', uploaded: '2026-02-12', seconds: 11 },
  { id: 'TVKTVBVVK1s', title: 'Avusturya’da en çok güvenliğe şaşırdı', line: 'uni', country: 'avusturya', uploaded: '2026-03-01', seconds: 11 },
  { id: 'l0pTt9I8WEk', title: 'Yeditepe’de bir yıl okudu, Avusturya’ya başvurdu', line: 'uni', country: 'avusturya', kind: 'info', pages: ['/universite/turkiye-uni-yurtdisi/'], uploaded: '2026-02-07', seconds: 11 },
  { id: 'hZvnWYmAEtw', title: 'Açık öğretimden Avusturya’ya, yapay zekâ okuyor', line: 'uni', country: 'avusturya', kind: 'info', pages: ['/universite/turkiye-uni-yurtdisi/'], uploaded: '2026-02-04', seconds: 21 },
  { id: 'OZ8dB3c865I', title: 'Avusturya’da önce yurtta kaldı, şimdi evde', line: 'uni', country: 'avusturya', kind: 'info', uploaded: '2026-02-09', seconds: 15 },
  { id: 'DWzZDuACEuN', title: 'Avusturya’da üniversite şartları', line: 'uni', country: 'avusturya', kind: 'team', uploaded: '2026-04-06', seconds: 21 },
  { id: 'DVbnqcKjlmN', title: 'Avusturya başvurusunda hangi belgeler?', line: 'uni', country: 'avusturya', kind: 'info', uploaded: '2026-03-03', seconds: 7 },
  { id: 'DV1ehX_juVQ', title: 'Avusturya’da en çok neyi sevdi?', line: 'uni', country: 'avusturya', kind: 'info', uploaded: '2026-03-13', seconds: 6 },
  // Several countries
  { id: '6quyFjWpJVc', title: 'İngilizce ve uygun bütçe: İtalya, Çekya, Polonya', line: 'uni', country: '', kind: 'team', pages: ['/ulkeler/yurtdisinda-en-ucuz-universite/', '/ulkeler/polonya-macaristan-cekya-karsilastirma/'], uploaded: '2026-05-09', seconds: 26 },
  // Work and study, general
  { id: 'DWmXiecjLz-', title: 'Malta’da hem İngilizce hem iş', line: 'ws', country: 'malta', kind: 'team', uploaded: '2026-04-01', seconds: 13 },
  { id: 'DceIP4agShW', title: 'İlk üç karar: bölüm, bütçe, dil', line: 'uni', country: '', kind: 'team', pages: ['/ulkeler/'], uploaded: '2026-08-25', seconds: 42 },
  { id: 'DX7qX6Ts1Nb', title: 'Kabulden sonra: konaklama ve resmî işlemler', line: 'uni', country: '', kind: 'team', pages: ['/ulkeler/'], uploaded: '2026-05-04', seconds: 25 },
];

/** Home proof panel (ProofPanel.astro): three of our own students. */
export const homeVideoIds = ['DeL_pZbx8j5', 'DYDMggjxo5j', 'DaYH7yVDR8U'] as const;

/** A video a page needs and none of the reels covers (shoot list, doc 70). Preview shows a marked
 *  slot in the wall; production shows nothing and records `video.<id>` as a gap. */
export interface VideoGap {
  id: string;
  /** What the video should show, as the slot's caption. */
  title: string;
  pages: readonly string[];
}

export const videoGaps: VideoGap[] = [
  { id: 'dil-ogrenci', title: 'Dil okulundaki öğrencimiz anlatıyor', pages: ['/dil-okullari/', '/topluluk/referanslar-dil/'] },
  { id: 'ingiltere-dil', title: 'Londra’da dil okulu: bir gün', pages: ['/dil-okullari/ingiltere/', '/ulkeler/ingiltere/'] },
  { id: 'lise', title: 'Yurtdışında lise: öğrenci ve veli anlatıyor', pages: ['/lise/'] },
  { id: 'yaz-okulu', title: 'Yaz okulundan dönen öğrencimiz', pages: ['/yaz-okulu/'] },
  { id: 'macaristan-tip', title: 'Macaristan’da tıp okuyan öğrencimiz', pages: ['/universite/macaristan/', '/ulkeler/macaristan/'] },
  { id: 'polonya-ogrenci', title: 'Polonya’da okuyan öğrencimiz', pages: ['/universite/polonya/', '/ulkeler/polonya/'] },
  { id: 'cekya-ogrenci', title: 'Prag’da okuyan öğrencimiz', pages: ['/universite/cekya/', '/ulkeler/cekya/'] },
  { id: 'italya-yl', title: 'İtalya’da yüksek lisans yapan öğrencimiz', pages: ['/yuksek-lisans/italya/'] },
  { id: 'italya-vize', title: 'İtalya öğrenci vizesi: randevudan pasaporta', pages: ['/ulkeler/italya/vize/', '/rehber/italya-ogrenci-vizesi-randevusu/'] },
  { id: 'almanya-vize', title: 'Almanya öğrenci vizesi: randevudan vizeye', pages: ['/ulkeler/almanya/vize/'] },
  { id: 'amerika', title: 'Amerika’daki öğrencimiz anlatıyor', pages: ['/ulkeler/amerika/'] },
];

/** Planned video slots for a page (empty for pages no gap names). */
export function videoGapsFor(path: string): VideoGap[] {
  return videoGaps.filter((g) => g.pages.includes(path));
}

/** "Hangisi sana benziyor?" under the video wall (user 2026-11-05). Two taps: who is looking
 *  (the student or a parent: in Turkey the family decides together, and parents read these pages
 *  too), then the stage. The answer shows the students at that stage (their videos above) and two
 *  of our real pages; a parent also gets the parent guide. Pages a gate hides are dropped. The
 *  pages are about Germany, so only our students in Germany count as peers. */
export const videoMatch = {
  country: 'almanya',
  stages: [
    { id: 'lise', self: 'Lisedeyim', parent: 'Lisede', line: 'uni' as LineId, next: ['/araclar/yks-ile-almanya-tercih-robotu/', '/universite/almanya/sartlar/'] },
    { id: 'mezun', self: 'Üniversitedeyim ya da mezunum', parent: 'Üniversitede ya da mezun', line: 'yl' as LineId, next: ['/yuksek-lisans/almanya/sartlar/', '/yuksek-lisans/almanya/basvuru/'] },
  ],
  parentGuide: '/rehber/almanya-veli-rehberi/',
};

/** Cards per wall: one desktop row (line-art.css, 5 columns). */
export const WALL_MAX = 5;

// Stable per-page start, so pages of the same line and country show different videos.
function rotate<T>(list: readonly T[], seed: string): T[] {
  if (list.length < 2) return [...list];
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const k = h % list.length;
  return [...list.slice(k), ...list.slice(0, k)];
}

// Hubs: one video per country in turn, in the data order, so a hub shows its spread.
function byCountry(list: readonly VideoStory[]): VideoStory[] {
  const groups = new Map<string, VideoStory[]>();
  for (const v of list) groups.set(v.country, [...(groups.get(v.country) ?? []), v]);
  const out: VideoStory[] = [];
  for (let i = 0; out.length < list.length; i++) for (const g of groups.values()) if (g[i]) out.push(g[i]);
  return out;
}

/** Videos for a page. An explicit id list wins. Otherwise: videos pinned to the page first; a hub
 *  shows its line across countries; a line page about a country shows that line's videos for the
 *  country and up to 2 of the country's other lines (so "Hangisi sana benziyor?" gets both stages),
 *  and nothing when the line has none there; a country page (no line) shows the country's videos.
 *  At most WALL_MAX. */
export function videosFor(opts: { ids?: readonly string[]; line?: LineId; country?: string; isHub?: boolean; path?: string }): VideoStory[] {
  if (opts.ids && opts.ids.length > 0) return opts.ids.map((id) => videoStories.find((v) => v.id === id)).filter((v): v is VideoStory => !!v);
  const path = opts.path ?? '';
  const pinned = path ? videoStories.filter((v) => v.pages?.includes(path)) : [];
  const pool = videoStories.filter((v) => !v.pinnedOnly && !pinned.includes(v));
  let own: VideoStory[] = [];
  let near: VideoStory[] = [];
  if (opts.isHub && opts.line) own = byCountry(pool.filter((v) => v.line === opts.line));
  else if (opts.country) {
    const here = pool.filter((v) => v.country === opts.country);
    own = rotate(opts.line ? here.filter((v) => v.line === opts.line) : here, path);
    near = opts.line && own.length > 0 ? rotate(here.filter((v) => v.line !== opts.line), path) : [];
  }
  const nearQuota = Math.min(2, near.length);
  const ownQuota = Math.max(0, WALL_MAX - pinned.length - nearQuota);
  const out = [...pinned, ...own.slice(0, ownQuota), ...near.slice(0, nearQuota)];
  for (const v of [...own.slice(ownQuota), ...near.slice(nearQuota)]) if (out.length < WALL_MAX) out.push(v);
  return out.slice(0, WALL_MAX);
}
