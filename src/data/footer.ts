// Footer data (mock C18). Labels and copy are copied from mock C index.html lines 1198-1261.
// Paths are planned routes (D1 Option B); every link goes through resolveLink() in nav.ts.
// The mock's Rehberler hrefs map to their new paths through report 04 Appendix B.
import type { NavEntry } from '@/data/nav';

/** One-line description under the logo. */
export const footerBlurb =
  'Yurtdışında dil okulu, üniversite ve yüksek lisans için başvurudan varışa aynı ekip.';

/** "Programlar" column (10 links in the mock; Teach in USA waits for its Phase 2 route, Q12). */
export const footerPrograms: readonly NavEntry[] = [
  { label: 'Dil okulları', line: 'dil', program: true },
  { label: 'Üniversite', line: 'uni', program: true },
  { label: 'Yüksek lisans', line: 'yl', program: true },
  { label: 'Yurtdışında lise', line: 'lise', program: true },
  { label: 'Yaz okulu', line: 'yaz', program: true },
  { label: 'Work & Study', line: 'ws' },
  { label: 'Work & Travel', line: 'wt', program: true },
  { label: 'Diploma & sertifika', line: 'sertifika' },
  { label: 'Teach in USA', path: '/teach-in-usa/', onlyIfBuilt: true },
  { label: 'Sınav hazırlık', line: 'sinav' },
];

/**
 * "Rehberler" column. Mock targets and their Option B paths:
 * dil-okullari/ingiltere/ (ayni), universite/almanya/ (ayni), dil-okullari/ielts-kurs/ ->
 * /sinavlar/ielts/, yuksek-lisans/abd/ -> /yuksek-lisans/amerika/. A fifth row links the country index; the last row is the parent
 * link, rendered by Footer.astro.
 */
export const footerGuides: readonly NavEntry[] = [
  // UX pass A13: the label says what the target is (the price page is gated); the application link
  // goes to the application guide when it is built, else to the Germany page.
  { label: 'İngiltere’de dil okulu', path: '/dil-okullari/ingiltere/' },
  { label: 'Almanya’da üniversite başvurusu', path: '/universite/almanya/basvuru/', onlyIfBuilt: true, fallback: '/universite/almanya/' },
  { label: 'IELTS sınav hazırlığı', path: '/sinavlar/ielts/' },
  { label: 'ABD’de yüksek lisans başvurusu', path: '/yuksek-lisans/amerika/' },
  // Country pillars index (content-clusters plan 4.1/4.2, Wire stage 2026-11-05); dropped by resolveLink()
  // while /ulkeler/ is gated in production (line-confirmation).
  { label: 'Ülke rehberleri', path: '/ulkeler/' },
];

/** "Şubeler" rows, in the mock's order (offices collection slugs). */
export const footerBranchOrder = ['istanbul', 'ankara', 'izmir', 'bursa', 'antalya', 'adana'] as const;

/**
 * The office whose address the footer prints. The live footer and mock C print the Ankara
 * address (report 04 section 5.1); no office is marked as headquarters yet (TODO(client)).
 */
export const footerAddressOffice = 'ankara';

/** Social profiles in the mock's order; a link renders only when site.social has a URL. */
export const footerSocial = [
  { key: 'instagram', label: 'Instagram', gapLabel: 'Instagram hesabı' },
  { key: 'youtube', label: 'YouTube', gapLabel: 'YouTube kanalı' },
  { key: 'tiktok', label: 'TikTok', gapLabel: 'TikTok hesabı' },
] as const;
