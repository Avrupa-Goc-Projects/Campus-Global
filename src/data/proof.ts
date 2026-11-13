// Sample proof data ported from the mock C generator (gen-c/proof.py). Every figure, name and quote
// here is INVENTED and carries `isSample: true`. None of it is a client fact.
//
// Rules (plan decision D5, invariant 6):
// - Preview builds render it with the mock's discreet "örnek" label.
// - Production builds drop every block that is fed only by sample data (see src/lib/gates.ts,
//   showSamples() and withoutSamples()).
// - No Review or AggregateRating JSON-LD is ever emitted from this data.
//
// WP-06 only reads this file. Photo keys are the `sample-<key>.jpg` files in src/assets/samples;
// resolve them with samplePhoto().
import type { ImageMetadata } from 'astro';

export type StripKey = 'dil' | 'uni' | 'yl' | 'lise' | 'yaz' | 'sertifika' | 'ws' | 'wt' | 'iletisim';

export interface SampleFlag {
  /** ISO alpha-2 flag code, lowercase (matches public/flags/*.svg and the mock `fi-xx` classes). */
  flag: string;
}

export interface TickerItem extends SampleFlag {
  isSample: true;
  initials: string;
  /** Avatar colour class index, `cg-av-1` to `cg-av-5`. */
  colorIndex: 1 | 2 | 3 | 4 | 5;
  name: string;
  text: string;
  /** Phone variant of `text` (`.cg-res-s`). */
  shortText: string;
  /** Phone photo avatar (key of src/assets/samples). */
  photo: string;
  /** When it happened, for the bottom-left social proof notification ("2 gün önce"). Sample. */
  ago?: string;
}

export interface ReviewItem {
  isSample: true;
  initials: string;
  colorIndex: 1 | 2 | 3 | 4 | 5;
  name: string;
  city: string;
  program: string;
  quote: string;
  /** One-line quote shown on phones (`.cgp-rev-qs`). */
  shortQuote: string;
  when: string;
  photo: string;
  /** CSS object-position for the phone photo crop, null = centred. */
  photoPosition: string | null;
}

export interface ProofCounter {
  isSample: true;
  value: number;
  /** "+" suffix, "%" prefix or none, exactly as the mock formats them. */
  kind: '+' | '%' | 'plain';
  decimals?: number;
}

export interface StripResult extends SampleFlag {
  who: string;
  what: string;
}

export interface StripData {
  isSample: true;
  title: string;
  stats: { value: number; kind: '+' | '%'; label: string }[];
  results: StripResult[];
}

// Source of the section 5.2 sample counters of the home proof panel and mini bar.
export const homeCounters = {
  students: { isSample: true, value: 12500, kind: '+' },
  acceptance: { isSample: true, value: 96, kind: '%' },
  googleRating: { isSample: true, value: 4.9, kind: 'plain', decimals: 1 },
  googleReviews: { isSample: true, value: 1240, kind: 'plain' },
} as const satisfies Record<string, ProofCounter>;

export const ticker: TickerItem[] = [
  { isSample: true, initials: 'EK', colorIndex: 1, flag: 'de', name: 'Ece K.', text: 'TU München kabulü', shortText: 'TU München', ago: '2 gün önce', photo: 'de1' },
  { isSample: true, initials: 'MA', colorIndex: 2, flag: 'gb', name: 'Mert A.', text: 'İngiltere yüksek lisans kabulü', shortText: 'İngiltere', ago: '3 gün önce', photo: 'gb1' },
  { isSample: true, initials: 'ZT', colorIndex: 3, flag: 'mt', name: 'Zeynep T.', text: 'Malta dil okulu kaydı', shortText: 'Malta', ago: '5 gün önce', photo: 'mt1' },
  { isSample: true, initials: 'CD', colorIndex: 4, flag: 'gb', name: 'Can D.', text: 'İngiltere öğrenci vizesi onayı', shortText: 'İngiltere vizesi', ago: '1 hafta önce', photo: 'gb1' },
  { isSample: true, initials: 'ES', colorIndex: 5, flag: 'nl', name: 'Elif S.', text: 'Hollanda lisans kabulü', shortText: 'Hollanda', ago: '1 hafta önce', photo: 'nl1' },
  { isSample: true, initials: 'BY', colorIndex: 1, flag: 'ie', name: 'Burak Y.', text: 'İrlanda dil okulu kaydı', shortText: 'İrlanda', ago: '2 hafta önce', photo: 'ie1' },
  { isSample: true, initials: 'AH', colorIndex: 3, flag: 'us', name: 'Ayşe H. (veli)', text: 'ABD yaz programı kaydı', shortText: 'ABD yaz', ago: '2 hafta önce', photo: 'us3' },
  { isSample: true, initials: 'DA', colorIndex: 2, flag: 'it', name: 'Deniz A.', text: 'İtalya lisans kabulü', shortText: 'İtalya', ago: '3 hafta önce', photo: 'su1' },
  { isSample: true, initials: 'SB', colorIndex: 4, flag: 'us', name: 'Selin B.', text: 'ABD yüksek lisans kabulü', shortText: 'ABD', ago: '3 hafta önce', photo: 'us3' },
  { isSample: true, initials: 'OK', colorIndex: 5, flag: 'de', name: 'Onur K.', text: 'Almanya öğrenci vizesi onayı', shortText: 'Almanya vizesi', ago: '1 ay önce', photo: 'de1' },
];

export const reviews: ReviewItem[] = [
  {
    isSample: true, initials: 'EK', colorIndex: 1, name: 'Ece K.', city: 'İzmir', program: 'Almanya, lisans',
    quote: 'Her adımı anneme ve bana sırayla gösterdiler. Hangi belge ne zaman lazım, tahmin etmedim.',
    shortQuote: 'Her adım netti.', when: '3 hafta önce', photo: 'de1', photoPosition: null,
  },
  {
    isSample: true, initials: 'MA', colorIndex: 2, name: 'Mert A.', city: 'Ankara', program: 'İngiltere, yüksek lisans',
    quote: 'İlk görüşmede kalemleri tek tek yazdılar. Neyi ne için ödediğimi baştan bildim.',
    shortQuote: 'Maliyet baştan açıktı.', when: '1 ay önce', photo: 'gb1', photoPosition: null,
  },
  {
    isSample: true, initials: 'AH', colorIndex: 3, name: 'Ayşe H.', city: 'Bursa', program: 'Yaz okulu, veli',
    quote: 'Kızım ilk kez gidiyordu. Varış günü bile mesajıma döndüler, içim rahat etti.',
    shortQuote: 'İçim rahat etti.', when: '2 ay önce', photo: 'pa1', photoPosition: null,
  },
  {
    isSample: true, initials: 'BY', colorIndex: 4, name: 'Burak Y.', city: 'Antalya', program: 'Malta, dil okulu',
    quote: 'Okulu tek başıma seçmedim, birlikte seçtik. Sorularım cevapsız kalmadı.',
    shortQuote: 'Birlikte seçtik.', when: '2 ay önce', photo: 'mt1-rev', photoPosition: null,
  },
  {
    isSample: true, initials: 'ES', colorIndex: 5, name: 'Elif S.', city: 'Adana', program: 'Hollanda, lisans',
    quote: 'Vize günü elimdeki liste sayesinde evraklarım tamamdı. Kimseye sormam gerekmedi.',
    shortQuote: 'Evraklarım tamamdı.', when: '3 ay önce', photo: 'nl1', photoPosition: null,
  },
];

// Inner-page proof strip per program (proof.py STRIP). Keys follow lines.json ids; `iletisim` is the
// contact page strip (proof.py STRIP_BY_PATH). lines.json `mockKey` documents the mock key of each id.
export const strips: Record<StripKey, StripData> = {
  dil: {
    isSample: true, title: 'Dil okulu yolundan örnek sonuçlar',
    stats: [{ value: 3400, kind: '+', label: 'dil okulu kaydı' }, { value: 99, kind: '%', label: 'okul kaydı onayı' }],
    results: [{ flag: 'mt', who: 'Zeynep T.', what: 'Malta dil okulu kaydı' }, { flag: 'ie', who: 'Burak Y.', what: 'İrlanda dil okulu kaydı' }],
  },
  uni: {
    isSample: true, title: 'Üniversite yolundan örnek sonuçlar',
    stats: [{ value: 2100, kind: '+', label: 'üniversite başvurusu' }, { value: 93, kind: '%', label: 'kabul oranı' }],
    results: [{ flag: 'de', who: 'Ece K.', what: 'TU München kabulü' }, { flag: 'nl', who: 'Elif S.', what: 'Hollanda lisans kabulü' }],
  },
  yl: {
    isSample: true, title: 'Yüksek lisans yolundan örnek sonuçlar',
    stats: [{ value: 1800, kind: '+', label: 'yüksek lisans başvurusu' }, { value: 91, kind: '%', label: 'kabul oranı' }],
    results: [{ flag: 'gb', who: 'Mert A.', what: 'İngiltere yüksek lisans kabulü' }, { flag: 'us', who: 'Selin B.', what: 'ABD yüksek lisans kabulü' }],
  },
  lise: {
    isSample: true, title: 'Lise yolundan örnek sonuçlar',
    stats: [{ value: 640, kind: '+', label: 'lise yerleştirmesi' }, { value: 97, kind: '%', label: 'vize onayı' }],
    results: [{ flag: 'us', who: 'Ayşe H. (veli)', what: 'ABD lise kabulü' }, { flag: 'ca', who: 'Cem R.', what: 'Kanada lise kaydı' }],
  },
  yaz: {
    isSample: true, title: 'Yaz okulu yolundan örnek sonuçlar',
    stats: [{ value: 1200, kind: '+', label: 'yaz okulu kaydı' }, { value: 98, kind: '%', label: 'vize ve giriş onayı' }],
    results: [{ flag: 'gb', who: 'Defne M.', what: 'İngiltere yaz okulu kaydı' }, { flag: 'us', who: 'Ayşe H. (veli)', what: 'ABD yaz programı kaydı' }],
  },
  sertifika: {
    isSample: true, title: 'Sertifika yolundan örnek sonuçlar',
    stats: [{ value: 520, kind: '+', label: 'sertifika kaydı' }, { value: 96, kind: '%', label: 'kayıt onayı' }],
    results: [{ flag: 'ca', who: 'Tuna E.', what: 'Kanada sertifika kaydı' }, { flag: 'gb', who: 'Ece Y.', what: 'İngiltere sertifika kaydı' }],
  },
  ws: {
    isSample: true, title: 'Work & Study yolundan örnek sonuçlar',
    stats: [{ value: 380, kind: '+', label: 'work & study başvurusu' }, { value: 95, kind: '%', label: 'vize onayı' }],
    results: [{ flag: 'mt', who: 'Kaan P.', what: 'Malta work & study kaydı' }, { flag: 'ie', who: 'Nehir G.', what: 'İrlanda work & study kaydı' }],
  },
  wt: {
    isSample: true, title: 'Work & Travel yolundan örnek sonuçlar',
    stats: [{ value: 2600, kind: '+', label: 'work & travel katılımcısı' }, { value: 94, kind: '%', label: 'işveren eşleşmesi' }],
    results: [{ flag: 'us', who: 'Berk T.', what: 'ABD yaz işi eşleşmesi' }, { flag: 'us', who: 'İrem D.', what: 'ABD vize randevusu onayı' }],
  },
  iletisim: {
    isSample: true, title: 'Bizi tanıyanlardan örnek rakamlar',
    stats: [{ value: 12500, kind: '+', label: 'öğrenci yola çıktı' }, { value: 96, kind: '%', label: 'başvuruda kabul' }],
    results: [{ flag: 'de', who: 'Ece K.', what: 'TU München kabulü' }, { flag: 'mt', who: 'Zeynep T.', what: 'Malta dil okulu kaydı' }],
  },
};

// The strip always adds the sample Google rating (mock strip_for). Kept in one place.
export const stripGoogleRating = homeCounters.googleRating;

/** Strip for a line id (null when the line has none, e.g. sinav, rehber, arac). */
export function stripFor(key: string | null | undefined): StripData | null {
  return key && key in strips ? strips[key as StripKey] : null;
}

// ---------------------------------------------------------------------------
// Sample photos: `sample-<key>.jpg` in src/assets/samples (720x1280; mt1-thumb, mt1-card and
// mt1-rev are mt1 pre-cropped on the mock focal point, see the README there). Resolve by key; unknown keys throw so a typo fails the build.
// ---------------------------------------------------------------------------
const sampleModules = import.meta.glob<{ default: ImageMetadata }>('/src/assets/samples/sample-*.jpg', { eager: true });

export function samplePhoto(key: string): ImageMetadata {
  const mod = sampleModules[`/src/assets/samples/sample-${key}.jpg`];
  if (!mod) throw new Error(`samplePhoto(): no sample photo "sample-${key}.jpg"`);
  return mod.default;
}
