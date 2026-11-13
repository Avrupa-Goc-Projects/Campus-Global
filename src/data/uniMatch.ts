// Eligibility check ("Hangi üniversite bana uygun?"): data and rules of /araclar/uygunluk-kontrolu/.
//
// Origin: a port of the live UniMatchTool island (https://campusglobal.com.tr/_astro/UniMatchTool.BwbrVygQ.js,
// read 2026-11-04). The filter rules (YKS, health, budget band, GPA, language gate) are the live ones.
// What changed on 2026-11-04 (register R066, overnight run):
//  - the country order follows COUNTRY_PRIORITY (İtalya, Almanya, Polonya, Macaristan, Çekya,
//    İngiltere, Amerika, then the rest); a language only reorders the countries outside that list;
//  - every job and residence claim was removed from the 36 country texts and the notes (education
//    only); the UK Graduate Route line is the one dated information line, worded from gov.uk;
//  - the Poland, Hungary and Czechia language-of-instruction notes were rewritten from the
//    Study in Poland, Stipendium Hungaricum and Study in Czechia pages;
//  - "şartlı kabul" is no longer presented as a programme or a promise.
//
// The rules are pure functions (no DOM). tests/eligibility.test.ts pins the new behaviour;
// tests/wp15-tools.test.ts still compares the filter outcome (country set, badge) with the live oracle.
//
// TODO(client) Q10: an advisor must review the rules and the 36 country texts below before launch.
// ELIGIBILITY_REVIEWED stays false until then; the tool page records the `eligibility-review` gap.

import { COUNTRY_PRIORITY } from './countryPriority';

export const ELIGIBILITY_REVIEWED = false;

/** Order of the answers. A step is shown only when the earlier ones are answered (see stepsFor). */
export type StepId = 'education' | 'scores' | 'dept' | 'lang' | 'level' | 'budget' | 'calculate';

export interface Answers {
  education: string;
  yks: string;
  gpa: string;
  dept: string;
  lang: string;
  level: string;
  budget: string;
}

export const emptyAnswers: Readonly<Answers> = Object.freeze({
  education: '',
  yks: '',
  gpa: '',
  dept: '',
  lang: '',
  level: '',
  budget: '',
});

export interface Choice {
  value: string;
  label: string;
  hint?: string;
}

export const EDUCATION: readonly Choice[] = [
  { value: 'lise_okuyor', label: 'Lise okuyorum' },
  { value: 'lise_mezunu_yks_var', label: "Lise mezunuyum (YKS'ye girdim)" },
  { value: 'lise_mezunu_yks_yok', label: "Lise mezunuyum (YKS'ye girmedim)" },
  { value: 'on_lisans_okuyor', label: 'Ön lisans okuyorum' },
  { value: 'on_lisans_mezunu', label: 'Ön lisans mezunuyum' },
  { value: 'lisans_okuyor', label: 'Lisans okuyorum' },
  { value: 'lisans_mezunu', label: 'Lisans mezunuyum' },
];

export const YKS: readonly Choice[] = [
  { value: 'yerlesti', label: '4 yıllık bir bölüme yerleştim' },
  { value: 'baraj', label: 'Barajı geçtim / kazanamadım / tercih yapmadım' },
];

export const HIGH_SCHOOL_GPA: readonly Choice[] = [
  { value: 'low', label: '50 – 70 arası' },
  { value: 'mid', label: '70 – 85 arası' },
  { value: 'high', label: '85 ve üzeri' },
];

export const UNIVERSITY_GPA: readonly Choice[] = [
  { value: 'low', label: '2.5 altı' },
  { value: 'mid', label: '2.5 – 3.0 arası' },
  { value: 'high', label: '3.0 ve üzeri' },
];

export const DEPARTMENTS: readonly Choice[] = [
  { value: 'saglik', label: 'Sağlık', hint: 'Tıp, hemşirelik, psikoloji, veterinerlik' },
  { value: 'sayisal', label: 'Sayısal', hint: 'Mühendislik, finans' },
  { value: 'sozel', label: 'Sözel', hint: 'İletişim, tarih, tercümanlık' },
];

export const LANGUAGES: readonly Choice[] = [
  { value: 'en', label: 'İngilizce' },
  { value: 'de', label: 'Almanca' },
  { value: 'fr', label: 'Fransızca' },
  { value: 'es', label: 'İspanyolca' },
  { value: 'it', label: 'İtalyanca' },
  { value: 'ru', label: 'Rusça' },
  { value: 'other', label: 'Diğer' },
  { value: 'none', label: 'Hiçbiri / sadece Türkçe (hazırlık okumak istiyorum)' },
];

export const LEVELS: readonly Choice[] = [
  { value: 'low', label: 'A1 – A2', hint: 'Başlangıç / temel' },
  { value: 'mid', label: 'B1', hint: 'Orta' },
  { value: 'high', label: 'B2 – C2', hint: 'İyi ve ileri' },
];

export const BUDGETS: readonly Choice[] = [
  { value: '5_10', label: '5.000$ – 10.000$ / yıllık' },
  { value: '10_20', label: '10.000$ – 20.000$ / yıllık' },
  { value: '20_40', label: '20.000$ – 40.000$ / yıllık' },
  { value: '40_plus', label: '40.000$ ve üzeri / yıllık' },
];

/** Education answers that count as "already placed" (no YKS question, live list `U`). */
const UNIVERSITY_LEVEL = ['lisans_okuyor', 'lisans_mezunu', 'on_lisans_mezunu', 'on_lisans_okuyor'];

/** countries.json id of every country in the destination priority (COUNTRY_PRIORITY), by display name. */
export const PRIORITY_COUNTRY_ID: Readonly<Record<string, string>> = {
  İtalya: 'italya', Almanya: 'almanya', Polonya: 'polonya', Macaristan: 'macaristan', Çekya: 'cekya',
  İngiltere: 'ingiltere', Amerika: 'amerika',
};

/** Display names of the priority countries, in priority order (user decision 2026-11-04). */
export const PRIORITY_NAMES: readonly string[] = COUNTRY_PRIORITY.map(
  (id) => Object.keys(PRIORITY_COUNTRY_ID).find((name) => PRIORITY_COUNTRY_ID[name] === id) as string,
);

/** Default order: the priority countries first, then the other countries in their authored order. */
export const COUNTRY_ORDER = [
  ...PRIORITY_NAMES,
  'Hollanda', 'İspanya', 'İrlanda', 'Avustralya', 'Kanada', 'Fransa', 'Güney Kore', 'Letonya', 'Litvanya', 'Rusya', 'Ukrayna',
] as const;

/** ISO 3166 alpha-2 code for the flag-icons class (live tool used emoji). */
export const COUNTRY_FLAG: Readonly<Record<string, string>> = {
  Almanya: 'de', İngiltere: 'gb', İtalya: 'it', Polonya: 'pl', Hollanda: 'nl', Amerika: 'us', Kanada: 'ca',
  Macaristan: 'hu', Çekya: 'cz', Avustralya: 'au', Fransa: 'fr', 'Güney Kore': 'kr', İrlanda: 'ie',
  İspanya: 'es', Letonya: 'lv', Litvanya: 'lt', Rusya: 'ru', Ukrayna: 'ua',
};

/** Upper bound the live tool uses for "no ceiling" budget bands and country floors. */
export const NO_CEILING = 999999;

type YksNeed = 'yerlesti' | 'baraj' | 'yok';

interface BachelorEntry {
  name: string;
  /** `yerlesti`: only with a placement; `baraj`: needs the threshold passed; `yok`: no YKS rule. */
  yks: YksNeed;
  minBudget: number;
  desc: string;
}

interface MasterEntry {
  name: string;
  minBudget: number;
  desc: string;
}

// 18 bachelor entries. minBudget is the live floor in USD per year (client-owned estimate, not an
// official figure; it only decides which budget band a country appears in). The descriptions were
// rewritten on 2026-11-04: education facts only, no job or residence claims, and every public fact
// traces to a page listed in sources of src/content/pages/araclar/uygunluk-kontrolu.md. Where no
// official page was opened the text stays general ("kuralları resmî sayfadan teyit edin").
export const BACHELOR: readonly BachelorEntry[] = [
  { name: 'İtalya', yks: 'baraj', minBudget: 10000, desc: "Devlet üniversitelerinde İngilizce ve İtalyanca programlar arasından seçim yapılır. Ön kayıt ve giriş koşulları her yıl resmî portalda yayımlanır; bazı bölümlerde ulusal giriş sınavı gerekir. Bölgesel burs (DSU) imkanları bölgeye ve gelire göre değişir." },
  { name: 'Almanya', yks: 'yerlesti', minBudget: 12000, desc: "Türk lise diplomasıyla başvuruda YKS yerleştirme sonucu belgesi istenir (uni-assist). Programlar Almanca ya da İngilizce olabilir; dil belgesi programa göre değişir. Devlet üniversitelerinde ücret uygulaması eyalete göre farklıdır, güncel durumu üniversiteden teyit edin." },
  { name: 'Polonya', yks: 'yok', minBudget: 8000, desc: "Devlet ve özel üniversitelerde İngilizce programlar bulunur. Study in Poland'a göre yabancı dilde yürütülen programlar devlet üniversitelerinde bile ücretli olabilir; ücreti üniversite belirler. Lehçe programlardaki ücretsiz okuma hakkı belirli gruplarla sınırlıdır, Türkiye'den başvuranlar için üniversiteye sorun." },
  { name: 'Macaristan', yks: 'yok', minBudget: 11000, desc: "İngilizce programlar sunan üniversiteler vardır. Stipendium Hungaricum gibi devlet bursları resmî sayfaya göre eğitim ücretini ve konaklamayı destekler; yalnızca Macaristan ile işbirliği anlaşması olan ülkelerin başvuruları ve ülkenin atadığı kurum üzerinden kabul edilir. Güncel takvimi resmî sayfadan kontrol edin." },
  { name: 'Çekya', yks: 'yok', minBudget: 10000, desc: "Çekçe yürütülen programlar kamu üniversitelerinde uyruğa bakılmadan ücretsizdir (Study in Czechia); çoğu programda B2 düzeyinde Çekçe istenir. İngilizce programların ücreti ve dil koşulu üniversiteye göre değişir. Önceki eğitimin tanınması (nostrifikasyon) gerekebilir." },
  { name: 'İngiltere', yks: 'yok', minBudget: 35000, desc: "Lisans başvuruları UCAS üzerinden yapılır; uluslararası başvurular için vize, İngilizce testi ve giriş koşulları UCAS'ta özetlenir. Dil düzeyi yetersizse Foundation ve pre-sessional programlar bir yol olabilir. Graduate Route: gov.uk'a göre süre, 31 Aralık 2026'ya kadar yapılan başvurularda 2 yıl, 1 Ocak 2027 ve sonrasında 18 aydır; bu bilgi amaçlıdır, çalışma vaadi değildir." },
  { name: 'Amerika', yks: 'yok', minBudget: 38000, desc: "Araştırma üniversiteleri, liberal arts kolejleri ve community college gibi farklı kurum türleri vardır. Başvuru dosyası genellikle lise notlarını, İngilizce yeterlilik belgesini ve yazılı başvuru metinlerini içerir. Bütçeyi kurum türü ve burs belirler." },
  { name: 'Hollanda', yks: 'yok', minBudget: 20000, desc: "İngilizce programların yaygın olduğu bir ülkedir. Çoğu bölüm İngilizce yeterlilik belgesi ister; kontenjan ve başvuru takvimi bölüme göre değişir." },
  { name: 'Kanada', yks: 'yok', minBudget: 48000, desc: "İngilizce (bazı eyaletlerde Fransızca) eğitim veren üniversite ve kolejler vardır. Ücretler kuruma ve programa göre geniş aralıkta değişir; başvuruda not ortalaması ve dil belgesi aranır." },
  { name: 'Avustralya', yks: 'yok', minBudget: 60000, desc: "İngilizce eğitim veren üniversiteler vardır. Ücretler ve yaşam maliyeti yüksek olduğundan bütçe planı belirleyicidir; başvuruda dil belgesi ve not ortalaması aranır." },
  { name: 'Fransa', yks: 'yerlesti', minBudget: 12000, desc: "Fransızca ve İngilizce programlar bulunur. Devlet üniversitelerinde ücretler programa ve öğrencinin durumuna göre değişir; güncel tutarı kurumdan teyit edin." },
  { name: 'Güney Kore', yks: 'yok', minBudget: 14000, desc: "İngilizce ve Korece programlar ile devlet burs programları bulunur. Burs koşulları ve takvimi her yıl duyurulur; başvurudan önce resmî sayfadan teyit edin." },
  { name: 'İrlanda', yks: 'yok', minBudget: 27000, desc: "İngilizce eğitim veren üniversiteler vardır. Ücretler kuruma ve programa göre değişir; başvuruda İngilizce yeterlilik belgesi istenir." },
  { name: 'İspanya', yks: 'yok', minBudget: 11000, desc: "İspanyolca ve bazı İngilizce programlar bulunur. İspanyolca düzeyiniz yetersizse önce dil kursuyla hazırlanabilirsiniz." },
  { name: 'Letonya', yks: 'yok', minBudget: 11000, desc: "İngilizce programlar sunan üniversiteler vardır. Ücret ve kabul koşulları kuruma göre değişir; başvurudan önce üniversiteden teyit edin." },
  { name: 'Litvanya', yks: 'yok', minBudget: 8500, desc: "İngilizce programlar sunan üniversiteler vardır. Ücret ve kabul koşulları kuruma göre değişir; başvurudan önce üniversiteden teyit edin." },
  { name: 'Rusya', yks: 'yok', minBudget: 6000, desc: "Mühendislik, tıp ve temel bilimlerde köklü üniversiteler vardır; hazırlık sınıflarında Rusça öğrenilerek başlanabilir. Güncel kabul ve ödeme koşullarını başvurudan önce danışmanla netleştirin." },
  { name: 'Ukrayna', yks: 'yok', minBudget: 0, desc: "Güncel koşullar nedeniyle program, kabul ve ülkeye gidiş koşullarını başvurudan önce resmî kaynaklardan ve danışmanla netleştirmeniz gerekir." },
];

// 18 master entries. Shown only for "Lisans mezunuyum". Same rules as BACHELOR: education facts only.
export const MASTER: readonly MasterEntry[] = [
  { name: 'İtalya', minBudget: 10000, desc: "İngilizce ve İtalyanca yüksek lisans programları vardır. Başvuru ve ön kayıt kuralları her yıl resmî portalda yayımlanır; bölgesel burs (DSU) imkanları bölgeye ve gelire göre değişir." },
  { name: 'Almanya', minBudget: 15000, desc: "İngilizce ve Almanca yüksek lisans programları vardır. Başvuru ve belge koşulları üniversiteye göre değişir; uni-assist birçok üniversite adına başvuruları değerlendirir. Ücret uygulaması eyalete ve programa göre farklıdır, güncel durumu üniversiteden teyit edin." },
  { name: 'Polonya', minBudget: 8000, desc: "İngilizce yüksek lisans programları bulunur. Study in Poland'a göre yabancı dilde yürütülen programlar devlet üniversitelerinde bile ücretli olabilir; ücreti üniversite belirler." },
  { name: 'Macaristan', minBudget: 9000, desc: "İngilizce yüksek lisans programları vardır. Stipendium Hungaricum gibi devlet bursları resmî sayfaya göre eğitim ücretini ve konaklamayı destekler; yalnızca Macaristan ile işbirliği anlaşması olan ülkelerin başvuruları kabul edilir. Güncel takvimi resmî sayfadan kontrol edin." },
  { name: 'Çekya', minBudget: 9000, desc: "Çekçe yürütülen programlar kamu üniversitelerinde ücretsizdir (Study in Czechia); çoğu programda B2 düzeyinde Çekçe istenir. İngilizce programların ücreti ve koşulları üniversiteye göre değişir." },
  { name: 'İngiltere', minBudget: 39000, desc: "Yüksek lisans programları çoğunlukla bir yıl sürer, bu da toplam eğitim süresini kısaltır. Graduate Route: gov.uk'a göre süre, 31 Aralık 2026'ya kadar yapılan başvurularda 2 yıl, 1 Ocak 2027 ve sonrasında 18 aydır; bu bilgi amaçlıdır, çalışma vaadi değildir." },
  { name: 'Amerika', minBudget: 47000, desc: "Programlar üniversiteye göre farklı başvuru dosyası ister: genellikle lisans notları, dil belgesi, referans mektupları ve niyet mektubu. Bazı programlarda asistanlık ve burs seçenekleri bulunur; koşulları bölümden öğrenin." },
  { name: 'Hollanda', minBudget: 30000, desc: "İngilizce yüksek lisans programlarının yaygın olduğu bir ülkedir. Programlar önceki lisans alanına ve dil belgesine göre değerlendirilir; kontenjan ve takvim programa göre değişir." },
  { name: 'Kanada', minBudget: 27000, desc: "Araştırma ve ders tabanlı yüksek lisans programları vardır. Ücretler kuruma göre değişir; başvuruda lisans notları ve dil belgesi aranır." },
  { name: 'Avustralya', minBudget: 34500, desc: "Ders tabanlı yüksek lisans programları sunan üniversiteler vardır. Ücretler yüksek olabilir; başvuruda lisans notları ve dil belgesi aranır." },
  { name: 'Fransa', minBudget: 12500, desc: "Fransızca ve İngilizce yüksek lisans programları vardır. Devlet üniversitelerinde ücretler programa göre değişir; güncel tutarı kurumdan teyit edin." },
  { name: 'Güney Kore', minBudget: 19000, desc: "İngilizce programlar ve devlet burs programları bulunur. Burs koşulları ve takvimi her yıl duyurulur; başvurudan önce resmî sayfadan teyit edin." },
  { name: 'İrlanda', minBudget: 27500, desc: "Bir yıllık yoğun yüksek lisans programları sunan üniversiteler vardır. Başvuruda lisans notları ve İngilizce yeterlilik belgesi aranır." },
  { name: 'İspanya', minBudget: 12500, desc: "Bir yıllık yüksek lisans programları ve İspanyolca ya da İngilizce seçenekler vardır. Başvuru koşulları üniversiteye göre değişir." },
  { name: 'Letonya', minBudget: 7000, desc: "İngilizce yüksek lisans programları sunan üniversiteler vardır. Ücret ve kabul koşulları kuruma göre değişir; başvurudan önce üniversiteden teyit edin." },
  { name: 'Litvanya', minBudget: 8000, desc: "İngilizce yüksek lisans programları sunan üniversiteler vardır. Ücret ve kabul koşulları kuruma göre değişir; başvurudan önce üniversiteden teyit edin." },
  { name: 'Rusya', minBudget: 5200, desc: "Temel bilimler ve mühendislikte köklü üniversiteler vardır; hazırlık sınıflarıyla dil öğrenilerek başlanabilir. Güncel kabul ve burs koşullarını başvurudan önce danışmanla netleştirin." },
  { name: 'Ukrayna', minBudget: 3800, desc: "Güncel koşullar nedeniyle program, kabul ve ülkeye gidiş koşullarını başvurudan önce resmî kaynaklardan ve danışmanla netleştirmeniz gerekir." },
];

/** Master countries a "low" university GPA removes (live `Te`) and a "mid" GPA removes (live `Me`). */
const MASTER_GPA_LOW_EXCLUDES = ['Almanya', 'Amerika', 'İngiltere', 'Kanada', 'Hollanda', 'İrlanda', 'Avustralya', 'Fransa', 'İtalya', 'İspanya', 'Çekya', 'Güney Kore'];
const MASTER_GPA_MID_EXCLUDES = ['Kanada', 'Güney Kore'];

// ---------------------------------------------------------------------------
// Steps
// ---------------------------------------------------------------------------

export interface ScoreStep {
  /** Heading of the score question group. */
  label: string;
  gpaOptions: readonly Choice[];
  /** Only "Lise mezunuyum (YKS'ye girdim)" is asked for the YKS outcome. */
  askYks: boolean;
}

/** Live `ee`: which score questions follow an education answer (null for a high school student). */
export function scoreStep(education: string): ScoreStep | null {
  if (!education || education === 'lise_okuyor') return null;
  if (education === 'lise_mezunu_yks_var') {
    return { label: 'YKS durumunuz ve lise ortalamanız', gpaOptions: HIGH_SCHOOL_GPA, askYks: true };
  }
  if (UNIVERSITY_LEVEL.includes(education)) {
    return { label: 'Üniversite not ortalamanız', gpaOptions: UNIVERSITY_GPA, askYks: false };
  }
  return { label: 'Lise not ortalamanız', gpaOptions: HIGH_SCHOOL_GPA, askYks: false };
}

/** Live `pe`: the score step is complete (YKS answered where asked, and a GPA band). */
export function scoresDone(a: Answers): boolean {
  const step = scoreStep(a.education);
  if (!step || (step.askYks && !a.yks)) return false;
  return !!a.gpa;
}

/** Live `we`: the steps that are open for the current answers, in order. */
export function stepsFor(a: Answers): StepId[] {
  const steps: StepId[] = ['education'];
  if (!a.education) return steps;
  if (a.education === 'lise_okuyor') return [...steps, 'calculate'];
  steps.push('scores');
  if (!scoresDone(a)) return steps;
  steps.push('dept');
  if (!a.dept) return steps;
  steps.push('lang');
  if (!a.lang) return steps;
  if (a.lang === 'none') {
    steps.push('budget');
  } else {
    steps.push('level');
    if (!a.level) return steps;
    steps.push('budget');
  }
  if (a.budget) steps.push('calculate');
  return steps;
}

/** True when the step has an answer (live `ce`). */
export function stepDone(step: StepId, a: Answers): boolean {
  switch (step) {
    case 'education': return !!a.education;
    case 'scores': return scoresDone(a);
    case 'dept': return !!a.dept;
    case 'lang': return !!a.lang;
    case 'level': return !!a.level;
    case 'budget': return !!a.budget;
    default: return false;
  }
}

/**
 * Answers after one choice. Changing an earlier answer clears the later ones, as the live tool does
 * (education resets everything, yks and gpa keep education and the other score answer).
 */
export function applyChoice(a: Answers, step: string, value: string): Answers {
  switch (step) {
    case 'education': return { ...emptyAnswers, education: value };
    case 'yks': return { ...a, yks: value, dept: '', lang: '', level: '', budget: '' };
    case 'gpa': return { ...a, gpa: value, dept: '', lang: '', level: '', budget: '' };
    case 'dept': return { ...a, dept: value, lang: '', level: '', budget: '' };
    case 'lang': return { ...a, lang: value, level: '', budget: '' };
    case 'level': return { ...a, level: value, budget: '' };
    case 'budget': return { ...a, budget: value };
    default: return a;
  }
}

// ---------------------------------------------------------------------------
// Result
// ---------------------------------------------------------------------------

export interface Callout {
  tone: 'warning' | 'advantage';
  text: string;
}

export interface CountryResult {
  name: string;
  /** countries.json id for the priority countries (the view links the country page), '' otherwise. */
  id: string;
  flag: string;
  badge: 'LİSANS' | 'YÜKSEK LİSANS' | 'LİSANS & YÜKSEK LİSANS';
  bachelorCallouts: Callout[];
  bachelorBody: string;
  masterBody: string;
  languageNote: string;
}

export type EligibilityResult =
  | { kind: 'early' }
  | { kind: 'empty' }
  | { kind: 'list'; countries: CountryResult[] };

/** Live `Pe`: upper end of the yearly budget band; the last band has no ceiling. */
export function budgetCeiling(budget: string): number {
  return budget === '5_10' ? 10000 : budget === '10_20' ? 20000 : budget === '20_40' ? 40000 : NO_CEILING;
}

/** Live `ue`: Hollanda and İtalya need a sufficient level in a language they teach in. */
function languageAllows(country: string, lang: string, sufficient: boolean): boolean {
  if (country === 'Hollanda') return lang === 'en' && sufficient;
  if (country === 'İtalya') return (lang === 'en' || lang === 'it') && sufficient;
  return true;
}

const ENGLISH_SPEAKING = ['İngiltere', 'Amerika', 'Kanada', 'İrlanda', 'Avustralya'];
const ENGLISH_PREP = ['Letonya', 'Litvanya'];

/** Live `x`: the bold marker the live view turns into <strong>. */
function mark(phrase: string, text: string): string {
  return text.replace(phrase, `**${phrase}**`);
}

/**
 * One sentence about the language route in a country. `**x**` marks a phrase the view renders in
 * bold. Returns "" for an unknown country (the live code does the same). Almanya, Polonya, Macaristan
 * and Çekya were rewritten on 2026-11-04 (language of instruction, no promises); the rest keep the live rules.
 */
export function languageNote(country: string, lang: string, sufficient: boolean, mid: boolean): string {
  if (country === 'Almanya') {
    if (lang === 'de' && sufficient) return 'Almanca seviyeniz Almanca programlara başvurmak için yeterli olabilir; gereken düzey ve belge programa göre değişir.';
    if (lang === 'en' && sufficient) return 'İngilizce seviyeniz yeterli. İngilizce yürütülen programlara başvurabilirsiniz; not ve belge koşulları programa göre değişir.';
    return mark('dil hazırlığı', "Almanca seviyeniz henüz yeterli değil, önce dil hazırlığı gerekir. Bazı üniversiteler dil belgesinin kayıttan önce tamamlanması koşuluyla kabul verebilir; bu ayrı bir program değil, kabule giden yollardan biridir ve hangi yolun açık olduğunu üniversite belirler.");
  }
  if (ENGLISH_SPEAKING.includes(country)) {
    if (lang === 'en' && sufficient) return 'İngilizce seviyeniz doğrudan eğitime başlamak için yeterlidir.';
    if (lang === 'en' && mid) return 'Orta seviye İngilizceniz ile Pre-sessional veya kısa süreli hazırlık okuyarak başlayabilirsiniz.';
    return mark('İngilizce Hazırlık (Foundation/ESL)', 'İngilizce seviyeniz doğrudan giriş için yetersiz. Üniversite bünyesinde veya özel kurumlarda İngilizce Hazırlık (Foundation/ESL) okuyarak eğitiminize başlayabilirsiniz.');
  }
  if (country === 'Polonya') {
    if (lang === 'en' && sufficient) return mark('ücretli olabilir', 'İngilizce seviyeniz İngilizce programlara başvurmak için yeterli. Yabancı dilde yürütülen programlar devlet üniversitelerinde bile ücretli olabilir; ücreti üniversite belirler.');
    return mark('hazırlık kursu', 'İngilizce seviyeniz yetersizse üniversitenin hazırlık kursu sunup sunmadığını sorun. Lehçe programlar için Lehçe düzeyini ve ücret koşulunu da ayrıca teyit edin.');
  }
  if (country === 'Macaristan') {
    if (lang === 'en' && sufficient) return mark('Stipendium Hungaricum', "İngilizce seviyeniz İngilizce programlar için yeterli. Ücret ve konaklama desteği için Stipendium Hungaricum gibi burslar var; Türkiye'nin kapsamda olup olmadığını ve güncel takvimi resmî sayfadan kontrol edin.");
    return mark('hazırlık', 'İngilizce seviyeniz yetersizse üniversitelerin hazırlık programlarına ve dil kurslarına bakabilirsiniz; hazırlık yılı sunup sunmadığını üniversiteden teyit edin.');
  }
  if (ENGLISH_PREP.includes(country)) {
    if (lang === 'en' && sufficient) return 'İngilizce seviyeniz bu ülkede İngilizce eğitim almak için yeterlidir.';
    return mark('İngilizce Hazırlık', 'İngilizceniz yetersizse üniversitelerin sunduğu İngilizce Hazırlık programlarına bakabilirsiniz; programın olup olmadığını üniversiteden teyit edin.');
  }
  if (country === 'Çekya') {
    if (lang === 'en' && sufficient) return mark('Çekçe yürütülen programlar', 'İngilizce seviyeniz İngilizce programlar için yeterli olabilir; bunların ücreti üniversiteye göre değişir. Çekçe yürütülen programlar kamu üniversitelerinde ücretsizdir.');
    return mark('hazırlık (foundation) programları', 'Çoğu Çekçe programda B2 düzeyinde Çekçe istenir. Yaklaşık bir yıl süren hazırlık (foundation) programları yoğun Çekçe ile alan hazırlığını ve giriş sınavı çalışmasını birleştirir. Çekçe yürütülen programlar kamu üniversitelerinde ücretsizdir.');
  }
  if (country === 'Hollanda') {
    if (lang === 'en' && sufficient) return 'İngilizce seviyeniz doğrudan başvuru için yeterlidir.';
    return "Hollanda'da İngilizce hazırlık seçenekleri çok kısıtlıdır. İlgili bölümler için mutlaka İngilizce yeterlilik (min IELTS 6.0) belgesine ihtiyacınız olacak.";
  }
  if (country === 'İtalya') {
    if ((lang === 'en' || lang === 'it') && sufficient) return "Dil seviyeniz İtalya'daki programlara başvuru için yeterlidir.";
    return "İtalya'da genellikle B2 seviyesinde dil (İngilizce/İtalyanca) talep edilir. Aksi durumda dil belgenizi almanız gerekecektir.";
  }
  if (country === 'Fransa') {
    if ((lang === 'fr' || lang === 'en') && sufficient) return "Dil seviyeniz Fransa'daki Fransızca veya İngilizce programlara başvurmak için yeterlidir.";
    return mark('dil okuluna', "Fransa'da öncelikle dil okuluna kayıt olup dilinizi geliştirerek eğitime başlayabilirsiniz.");
  }
  if (country === 'İspanya') {
    if ((lang === 'es' && (sufficient || mid)) || (lang === 'en' && sufficient)) return "Dil seviyeniz İspanya'da eğitim almak için yeterlidir.";
    return mark('dil okulu', "İspanya'da öncelikle dil okulu ile İspanyolca öğrenerek üniversiteye geçiş yapabilirsiniz.");
  }
  if (country === 'Rusya' || country === 'Ukrayna') {
    if (lang === 'ru' && sufficient) return 'Rusça seviyeniz yeterli, doğrudan bölüme başlayabilirsiniz.';
    return mark('Hazırlık (Podfak)', 'İlk yıl sıfırdan Hazırlık (Podfak) okuyarak eğitime başlarsınız. Önceden dil bilmenize gerek yoktur.');
  }
  if (country === 'Güney Kore') {
    if (lang === 'en' && sufficient) return 'İngilizce seviyenizle İngilizce programlara başvurabilirsiniz.';
    if (lang === 'ko' && (sufficient || mid)) return 'Korece seviyeniz eğitime başlamak için uygundur.';
    return mark('Korece hazırlık', 'Üniversitelerin sunduğu Korece hazırlık programlarıyla eğitiminize başlayıp sonrasında bölüme geçebilirsiniz.');
  }
  return '';
}

/** Notes for an associate-degree (ön lisans) student. `inProgress` = still studying. No outcome promises. */
export function associateCallouts(country: string, inProgress: boolean): Callout[] {
  const out: Callout[] = [];
  if (inProgress) {
    out.push({
      tone: 'warning',
      text: 'Kredi transferi veya lisans tamamlama yapabilmek için ön lisans eğitiminizden mezun olmanız gerekmektedir. Beraber erkenden planlamanızı yapabiliriz.',
    });
  }
  if (country === 'Almanya') {
    out.push({ tone: 'advantage', text: "Ön lisans eğitiminiz, Almanya'daki lisans başvurusunda değerlendirilen eğitim geçmişinizin parçasıdır; derslerin sayılması ve kabul kararı üniversiteye aittir." });
  } else if (country === 'İngiltere' || country === 'İrlanda') {
    out.push({ tone: 'advantage', text: 'Bazı üniversiteler top-up programlarında ön lisans kredilerinizi sayarak lisansı kısaltabilir; kredilerin sayılması üniversitenin kararına bağlıdır.' });
  } else if (country === 'Amerika' || country === 'Kanada') {
    out.push({ tone: 'advantage', text: 'Transfer öğrenci olarak başvurup ön lisans derslerinizin bir kısmının sayılmasını isteyebilirsiniz; ders sayılması kurumdan kuruma değişir.' });
  } else {
    out.push({ tone: 'advantage', text: 'Ön lisans eğitiminiz akademik geçmişinizin parçasıdır. Bazı üniversiteler aldığınız kredilerin bir kısmını sayabilir; karar üniversiteye aittir.' });
  }
  return out;
}

/**
 * Country order. The priority countries always come first, in priority order. A language only
 * reorders the other countries: French leads with Fransa, Spanish with İspanya, Russian with
 * Rusya and Ukrayna (the live tool put the language-matching country first, also inside the priority group).
 */
export function countryOrder(lang: string): string[] {
  const rest = COUNTRY_ORDER.slice(PRIORITY_NAMES.length) as string[];
  const lead = (head: string[]) => [...PRIORITY_NAMES, ...head, ...rest.filter((c) => !head.includes(c))];
  switch (lang) {
    case 'fr': return lead(['Fransa']);
    case 'es': return lead(['İspanya']);
    case 'ru': return lead(['Rusya', 'Ukrayna']);
    default: return lead([]);
  }
}

/** Live `Be`: the result for a set of answers. */
export function evaluate(a: Answers): EligibilityResult {
  if (a.education === 'lise_okuyor') return { kind: 'early' };
  if (!a.education || !a.dept || !a.lang || !a.budget) return { kind: 'empty' };
  if (a.lang !== 'none' && !a.level) return { kind: 'empty' };

  const education = a.education;
  const sufficient = a.level === 'high';
  const mid = a.level === 'mid';
  const ceiling = budgetCeiling(a.budget);
  let yks: YksNeed | string = 'yok';
  if (UNIVERSITY_LEVEL.includes(education)) yks = 'yerlesti';
  else if (a.yks) yks = a.yks;

  const bachelor = BACHELOR.filter(
    (r) =>
      !(
        (r.yks === 'yerlesti' && yks !== 'yerlesti') ||
        (r.yks === 'baraj' && education === 'lise_mezunu_yks_yok') ||
        (a.dept === 'saglik' && r.name === 'Almanya') ||
        r.minBudget > ceiling ||
        !languageAllows(r.name, a.lang, sufficient)
      ),
  );
  const master =
    education === 'lisans_mezunu'
      ? MASTER.filter(
          (r) =>
            !(
              (a.dept === 'saglik' && r.name === 'Almanya') ||
              (a.gpa === 'low' && MASTER_GPA_LOW_EXCLUDES.includes(r.name)) ||
              (a.gpa === 'mid' && MASTER_GPA_MID_EXCLUDES.includes(r.name)) ||
              r.minBudget > ceiling ||
              !languageAllows(r.name, a.lang, sufficient)
            ),
        )
      : [];

  const associate = education === 'on_lisans_mezunu' || education === 'on_lisans_okuyor';
  const byName = new Map<string, { name: string; bachelorCallouts: Callout[]; bachelorBody: string; masterBody: string }>();
  for (const r of bachelor) {
    byName.set(r.name, {
      name: r.name,
      bachelorCallouts: associate ? associateCallouts(r.name, education === 'on_lisans_okuyor') : [],
      bachelorBody: r.desc,
      masterBody: '',
    });
  }
  for (const r of master) {
    const found = byName.get(r.name);
    if (found) found.masterBody = r.desc;
    else byName.set(r.name, { name: r.name, bachelorCallouts: [], bachelorBody: '', masterBody: r.desc });
  }

  const order = countryOrder(a.lang);
  const rank = (name: string) => {
    const i = order.indexOf(name);
    return i === -1 ? 999 : i;
  };
  const countries: CountryResult[] = [...byName.values()]
    .map((r) => {
      const hasBachelor = !!r.bachelorBody;
      const hasMaster = !!r.masterBody;
      return {
        ...r,
        id: PRIORITY_COUNTRY_ID[r.name] ?? '',
        flag: COUNTRY_FLAG[r.name] ?? '',
        badge: (hasBachelor && hasMaster ? 'LİSANS & YÜKSEK LİSANS' : hasBachelor ? 'LİSANS' : 'YÜKSEK LİSANS') as CountryResult['badge'],
        languageNote: languageNote(r.name, a.lang, sufficient, mid),
      };
    })
    .sort((x, y) => rank(x.name) - rank(y.name));
  return countries.length === 0 ? { kind: 'empty' } : { kind: 'list', countries };
}

// ---------------------------------------------------------------------------
// Summary for the lead (`calc`)
// ---------------------------------------------------------------------------

const labelOf = (list: readonly Choice[], value: string) => (value ? (list.find((c) => c.value === value)?.label ?? value) : '');

/** Live `Fe`: multi-line answer summary the live tool sent as `not`. */
export function summarize(a: Answers, result: EligibilityResult | null): string {
  const gpaList = UNIVERSITY_LEVEL.includes(a.education) ? UNIVERSITY_GPA : HIGH_SCHOOL_GPA;
  const lines = [
    `Eğitim: ${labelOf(EDUCATION, a.education) || '-'}`,
    a.yks ? `YKS: ${labelOf(YKS, a.yks)}` : '',
    a.gpa ? `Not: ${labelOf(gpaList, a.gpa)}` : '',
    a.dept ? `Alan: ${labelOf(DEPARTMENTS, a.dept)}` : '',
    a.lang ? `Dil: ${labelOf(LANGUAGES, a.lang)}` : '',
    a.level ? `Seviye: ${labelOf(LEVELS, a.level)}` : '',
    a.budget ? `Bütçe: ${labelOf(BUDGETS, a.budget)}` : '',
  ].filter(Boolean);
  if (result?.kind === 'early') lines.push('Sonuç: lise öğrencisi, erken planlama');
  else if (result?.kind === 'empty') lines.push('Sonuç: standart rota yok');
  else if (result?.kind === 'list') lines.push(`Ülkeler: ${result.countries.map((c) => c.name).join(', ')}`);
  return lines.join('\n');
}

/** The `calc` object written into the lead form (plain JSON, plan 11.5). */
export function calcPayload(a: Answers, result: EligibilityResult): Record<string, unknown> {
  return {
    tool: 'eligibility',
    version: 1,
    answers: { ...a },
    result: result.kind === 'list' ? { kind: 'list', countries: result.countries.map((c) => c.name) } : { kind: result.kind },
    summary: summarize(a, result),
  };
}
