// Default section copy ported verbatim from mock C (index.html, gen-c/lib.py, gen-c/mobile.py).
// HomePage (WP-07) and the kitchen sink pass these to the section components; inner templates
// pass their own frontmatter data instead. Nothing here is a new client fact:
// - Service promises in the process chat and the parent guarantees are mock copy that the client
//   still has to confirm (TODO(client) Q9).
// - `heroCards` are invented sample people (isSample, preview only, D5).
// - Unknown values are gap keys rendered through <Ph> (decision U1), never filled in.
import type { IconName } from '@/data/icons';
import type { LineId } from '@/data/nav';
import { site } from '@/data/site';

export interface GapRef {
  key: string;
  label: string;
}

/** One home lane (C11 poll option). `program` is the LineId; the DOM carries its mock key. */
export interface Lane {
  program: LineId;
  icon: IconName;
  name: string;
  hint: string;
  detail: string;
  /** Countries line under the detail; a gap renders the amber chip on preview. */
  places: string | GapRef;
}

export const homeLanes: Lane[] = [
  {
    program: 'dil', icon: 'languages', name: 'Dil okulu', hint: 'Dil öğrenip yeni bir şehirde yaşamak istiyorum',
    detail: 'Genel ya da akademik İngilizce, IELTS ve TOEFL odaklı yoğun kurslar. Konaklamayı aile yanı, yurt ya da stüdyo olarak seçersin; vize adımlarını birlikte takip ederiz.',
    places: '12 ülke: Malta, İngiltere, İrlanda, Kanada, Amerika, Avustralya ve diğerleri',
  },
  {
    program: 'uni', icon: 'graduation-cap', name: 'Üniversite (lisans)', hint: 'Liseden sonra lisansı yurtdışında okumak istiyorum',
    detail: 'Her ülkenin takvimi ve dil şartı farklı: Almanya’da Studienkolleg ya da doğrudan giriş, İngiltere’de UCAS, Hollanda’da Studielink. Bütçeni ve belgelerini ülke ülke tablo hâlinde görürsün.',
    places: 'İtalya, Almanya, Polonya, Macaristan, Çekya, İngiltere, Amerika',
  },
  {
    program: 'yl', icon: 'book-open', name: 'Yüksek lisans', hint: 'MSc, MBA ya da doktora için başvuracağım',
    detail: 'Program uyumu, essay ve mülakat için birkaç tur geri bildirim, burs ve asistanlık seçenekleri. IELTS, TOEFL ya da GRE / GMAT planın başvuru takvimine bağlanır.',
    places: 'İtalya, Almanya, Polonya, Macaristan, Çekya, İngiltere, Amerika',
  },
  {
    program: 'lise', icon: 'school', name: 'Yurtdışında lise', hint: 'Liseyi yurtdışında okumak istiyorum',
    detail: 'Ülke, okul ve konaklama seçeneklerini aileyle birlikte, aynı masada konuşuruz.',
    places: { key: 'lane.lise.countries', label: 'lise programı ülkeleri' },
  },
  {
    program: 'yaz', icon: 'sun', name: 'Yaz okulu', hint: 'Yazı dil öğrenerek, yeni arkadaşlarla geçirmek istiyorum',
    detail: 'Yaz dönemine özel okul programları. Yaşa ve ülkeye göre seçenekleri birlikte tartarız.',
    places: { key: 'lane.yaz.countries', label: 'yaz okulu ülkeleri ve yaş aralığı' },
  },
  {
    program: 'wt', icon: 'plane', name: 'Work & Travel', hint: 'Yazın Amerika’da çalışıp gezmek istiyorum',
    detail: 'Yaz döneminde Amerika’da çalışma ve seyahat programı. Başvuru koşullarını ve takvimi ilk görüşmede netleştiririz.',
    places: { key: 'lane.wt.conditions', label: 'başvuru koşulları ve tarihleri' },
  },
];

/** "Başka bir yol mu arıyorsun?" links under the home poll. Paths come from lines.json. */
export interface MoreLink {
  label: string;
  line?: LineId;
  path?: string;
  /** Text after the link, e.g. the exam list. */
  suffix?: string;
  /** Render only when the route is built (Teach in USA, Q12). */
  onlyIfBuilt?: boolean;
}

export const homeMore: MoreLink[] = [
  { label: 'Work & Study', line: 'ws' },
  { label: 'Diploma & sertifika', line: 'sertifika' },
  { label: 'Teach in USA', path: '/teach-in-usa/', onlyIfBuilt: true },
  { label: 'sınav hazırlığı', line: 'sinav', suffix: ' (IELTS, TOEFL iBT, SAT, GRE / GMAT)' },
];

/** Process step (same shape as the `pages` collection `sections.process.steps`). */
export interface ProcessStep {
  label: string;
  studentQ: string;
  studentA: string;
  parentQ: string;
  parentA: string;
  output?: string;
}

// Home process (C13 full). TODO(client) Q9: the answers describe service promises.
export const homeProcessSteps: ProcessStep[] = [
  {
    label: 'Ön görüşme',
    studentQ: 'Nereden başlayacağımı bilmiyorum, bütçem de net değil.',
    studentA: 'Normal, herkes buradan başlıyor. İlk görüşmede bütçeni, dil seviyeni, hedef ülkeni ve takvimini birlikte yazıyoruz. Ofiste ya da online, ücretsiz.',
    parentQ: 'Çocuğumuz için doğru karar olduğundan nasıl emin olacağız?',
    parentA: 'İlk görüşmeye birlikte gelin. Bütçeyi, dil seviyesini ve hedefi aynı masada konuşur, takvimi yazılı olarak veririz.',
    output: 'Yazılı ön plan',
  },
  {
    label: 'Ülke ve okul seçimi',
    studentQ: 'Ya yanlış okulu seçersem?',
    studentA: 'Kısa listeyi senin önceliklerine göre puanlıyoruz, tek taraflı yönlendirme yok. Her seçeneğin toplam maliyeti kalem kalem önünde.',
    parentQ: 'Okulu ve konaklamayı nasıl değerlendireceğiz?',
    parentA: 'Kısa listeyi önceliklerinize göre puanlarız. Her okulun koşullarını ve konaklama seçeneklerini yazılı paylaşırız; tek taraflı yönlendirme yok.',
    output: 'Kısa liste ve maliyet tablosu',
  },
  {
    label: 'Başvuru ve kabul',
    studentQ: 'Motivasyon mektubu, transkript, referans... Gözüm korkuyor.',
    studentA: 'Adım adım bir evrak listesi alırsın. Mektubunu birkaç turda birlikte yazarız; kabul gelene kadar takip bizde.',
    parentQ: 'Ödeme, iptal ve erteleme koşulları ne olacak?',
    parentA: 'Sözleşme, iptal ve erteleme koşullarını imzadan önce yazılı isteyin; birlikte okuyalım. Her ücret kaleminin neyi kapsadığını sorabilirsiniz.',
    output: 'Başvuru takip dosyası',
  },
  {
    label: 'Vize',
    studentQ: 'Vize reddedilirse ne olacak?',
    studentA: 'Kararı konsolosluk verir; bizim işimiz dosyanın eksiksiz ve zamanında gitmesi. Randevu, biyometri ve sigorta için hatırlatma, eksik evrak için uyarı alırsın.',
    parentQ: 'Vize sürecinde bize ne düşüyor?',
    parentA: 'Sizden istenecek mali belgeleri baştan söyleriz. Randevu ve eksik evrak hatırlatmaları düzenli gelir.',
    output: 'Vize evrak kontrolü',
  },
  {
    label: 'Varış ve sonrası',
    studentQ: 'Oraya gidince yalnız kalır mıyım?',
    studentA: 'Kalmazsın. Havalimanı, yurt teslimi, banka ve SIM kart için hazır bir yol haritan olur; dönem boyunca da bize ulaşabileceğin bir hat açık kalır.',
    parentQ: 'Oraya vardığında nasıl haber alacağız?',
    parentA: 'Havalimanından yurda kadar ilk günler planlıdır. Dönem boyunca ulaşabileceğiniz bir iletişim hattı açık kalır.',
    output: 'Varış rehberi ve destek hattı',
  },
];

/** The closing student bubble of the full process (TODO(client) Q9: unconfirmed, preview only). */
export const processAssure = {
  strong: 'Baştan yazılı, sonradan sürpriz yok.',
  text: 'Sözleşme, iptal ve erteleme koşullarını önceden yazılı paylaşıyoruz; bütçede her ücret kalemi ayrı satırda durur.',
};

/** "Veliler için güvenceler" (TODO(client) Q9). Items flagged `pending` are service commitments the
 * client has not confirmed yet: they render on preview only and are dropped in production. No ICEF
 * line (user 2026-11-10): the top bar and the home proof panel carry it. */
export const parentGuarantees: { icon: IconName; text: string; pending?: true }[] = [
  { icon: 'file-text', text: 'Sözleşme, iptal ve erteleme koşulları imzadan önce yazılı olarak elinizde.', pending: true },
  { icon: 'receipt', text: 'Bütçe kalem kalem çıkarılır; gizli kalem, sürpriz fatura yok.', pending: true },
  { icon: 'map-pin', text: `${site.officeCount} şehirde yüz yüze görüşme: İstanbul, Ankara, İzmir, Bursa, Antalya, Adana.` },
];

/** Home destination tiles (C15): one tile per country, `hrefLine` picks the linked page. */
export interface DestinationTile {
  country: string;
  lines: LineId[];
  hrefLine: LineId;
}

export const homeDestinations: DestinationTile[] = [
  { country: 'almanya', lines: ['dil', 'uni', 'yl'], hrefLine: 'uni' },
  { country: 'ingiltere', lines: ['dil', 'uni', 'yl'], hrefLine: 'dil' },
  { country: 'malta', lines: ['dil'], hrefLine: 'dil' },
  { country: 'irlanda', lines: ['dil', 'yl'], hrefLine: 'dil' },
  { country: 'kanada', lines: ['dil', 'yl'], hrefLine: 'dil' },
  { country: 'amerika', lines: ['dil', 'yl', 'wt'], hrefLine: 'yl' },
  { country: 'hollanda', lines: ['uni', 'yl'], hrefLine: 'uni' },
  { country: 'italya', lines: ['dil', 'uni', 'yl'], hrefLine: 'uni' },
  { country: 'polonya', lines: ['uni', 'yl'], hrefLine: 'uni' },
  { country: 'macaristan', lines: ['uni', 'yl'], hrefLine: 'uni' },
  { country: 'cekya', lines: ['uni', 'yl'], hrefLine: 'uni' },
  { country: 'avustralya', lines: ['dil', 'yl'], hrefLine: 'dil' },
  { country: 'dubai', lines: ['dil'], hrefLine: 'dil' },
  { country: 'fransa', lines: ['dil'], hrefLine: 'dil' },
  { country: 'ispanya', lines: ['dil'], hrefLine: 'dil' },
  { country: 'guney-afrika', lines: ['dil'], hrefLine: 'dil' },
];

/** Home filter chips, in mock order. Counts are computed from the rendered tiles. */
export const homeFilters: { line: LineId | 'all'; label: string }[] = [
  { line: 'all', label: 'Hepsi' },
  { line: 'dil', label: 'Dil okulu' },
  { line: 'uni', label: 'Üniversite' },
  { line: 'yl', label: 'Yüksek lisans' },
];

/** Phone hero photo cards (`.cg-hv`, mobile.py _CARDS). Invented sample people: preview only. */
export const heroCards: { isSample: true; name: string; place: string; photo: string; position?: string }[] = [
  { isSample: true, name: 'Ece K.', place: 'TU München', photo: 'de1' },
  // mt1-card: mt1 pre-cropped on the mock's Unsplash focal point (0.72/0.66) for the 240x300 card.
  { isSample: true, name: 'Zeynep T.', place: 'Malta', photo: 'mt1-card' },
  { isSample: true, name: 'Aslı M.', place: 'Londra', photo: 'gb1' },
  { isSample: true, name: 'Elif S.', place: 'Hollanda', photo: 'nl1' },
];

/** Home hero copy (mock index.html lines 580-592). */
export const homeHeroCopy = {
  eyebrow: 'Yurtdışı eğitim danışmanlığı',
  h1: 'Gidenlerden dinle, sonra kendi planını yap.',
  leadLead: 'Dil okulu, üniversite ya da yüksek lisans fark etmez. ',
  lead: 'Önce bizimle yola çıkanların hikâyelerini izle; sonra bütçeni, okulunu ve vize adımlarını birlikte yazalım.',
  railTitle: 'Bizimle gidenlerin hikâyeleri',
};
