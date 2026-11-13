// Budget calculator presets (X3, /araclar/butce-hesaplama/, R067).
//
// Rule of this file: a number is here ONLY when an official page (university, ministry, consulate,
// DAAD, gov.uk) printed it and a person opened that page on the access date. Everything else
// (rent, food, transport, flights, insurance for most countries) is typed by the visitor and starts empty.
// The presets are shown as labelled reference figures with a fill button; nothing is filled silently.
// Derived values (a sum or a product of two printed numbers) say so in `derived`.
//
// The page is gated (`dataGaps: [line-confirmation, cost-data]`) and BUDGET_REVIEWED stays false until
// an advisor has reviewed every row (same pattern as ELIGIBILITY_REVIEWED in uniMatch.ts).

export const BUDGET_REVIEWED = false;

/** Access date of every source below (all pages were opened on this day). */
export const BUDGET_ACCESSED = '2026-11-04';

export type BudgetCurrency = 'EUR' | 'GBP' | 'USD' | 'PLN';

/** Editable money fields of the calculator, in display order. */
export const FIELD_KEYS = [
  'tuition',
  'fees',
  'board',
  'insurance',
  'flights',
  'rent',
  'food',
  'transport',
  'other',
  'visa',
  'setup',
] as const;
export type FieldKey = (typeof FIELD_KEYS)[number];

/** How often a field is paid: every year, every month abroad, or once (first year only). */
export type FieldPeriod = 'year' | 'month' | 'once';

export interface FieldDef {
  label: string;
  hint: string;
  period: FieldPeriod;
  group: 'education' | 'living' | 'travel';
}

export const FIELDS: Record<FieldKey, FieldDef> = {
  tuition: {
    label: 'Öğrenim ücreti (yıllık)',
    hint: 'Üniversitenin ya da programın ilan ettiği yıllık ücret. Ücretsiz programsa 0 yazın.',
    period: 'year',
    group: 'education',
  },
  fees: {
    label: 'Dönem katkı payı, harç, kitap (yıllık)',
    hint: 'Kayıt harcı, dönemlik katkı payları, kitap ve ders malzemesi toplamı.',
    period: 'year',
    group: 'education',
  },
  board: {
    label: 'Kampüs konaklama ve yemek paketi (yıllık)',
    hint: 'Üniversite konaklamayı ve yemeği yıllık tek tutar olarak veriyorsa buraya yazın; aşağıdaki aylık kira ve yemek alanlarını boş bırakın.',
    period: 'year',
    group: 'living',
  },
  insurance: {
    label: 'Sağlık sigortası (yıllık)',
    hint: 'Zorunlu öğrenci sigortası ya da vize için istenen sağlık sigortası.',
    period: 'year',
    group: 'living',
  },
  flights: {
    label: 'Uçak bileti (yıllık toplam)',
    hint: 'Yıl içinde yapacağınız gidiş-dönüş yolculukların toplamı.',
    period: 'year',
    group: 'travel',
  },
  rent: {
    label: 'Kira ve konaklama (aylık)',
    hint: 'Yurt, paylaşımlı ev ya da stüdyo. Faturalar dahil mi, ilanda kontrol edin.',
    period: 'month',
    group: 'living',
  },
  food: {
    label: 'Yemek (aylık)',
    hint: 'Market ve dışarıda yemek için kendi tahmininiz.',
    period: 'month',
    group: 'living',
  },
  transport: {
    label: 'Ulaşım (aylık)',
    hint: 'Toplu taşıma kartı ya da öğrenci bileti.',
    period: 'month',
    group: 'living',
  },
  other: {
    label: 'Diğer aylık giderler',
    hint: 'Telefon, kişisel harcamalar, sosyal hayat.',
    period: 'month',
    group: 'living',
  },
  visa: {
    label: 'Vize ve oturum izni harçları (bir kez)',
    hint: 'İlk yıla eklenir. Tutarı konsolosluğun güncel sayfasından alın.',
    period: 'once',
    group: 'travel',
  },
  setup: {
    label: 'İlk kurulum giderleri (bir kez)',
    hint: 'Depozito, bloke hesap açılış ücreti, ilk eşya alımı. İlk yıla eklenir.',
    period: 'once',
    group: 'travel',
  },
};

export interface BudgetSource {
  /** Printed name of the page, Turkish. */
  name: string;
  url: string;
}

/** A button that sets some fields to figures taken (or derived) from an official page. */
export interface BudgetFill {
  /** Button text, short. */
  label: string;
  set: Partial<Record<FieldKey, number>>;
}

export interface BudgetFigure {
  id: string;
  /** What the figure is, Turkish. */
  title: string;
  /** The figure as printed, e.g. "992 € / ay". Free text because ranges and non-calculator currencies occur. */
  value: string;
  /** Scope and caveats in one or two sentences. */
  note: string;
  source: BudgetSource;
  /** Present when the figure is a product or sum of printed numbers: how it was derived. */
  derived?: string;
  /** Fill buttons; only when the figure is in the country's budget currency and maps to a field. */
  fills?: BudgetFill[];
}

export interface BudgetProof {
  /** Row label, e.g. "Resmi geçim kanıtı". */
  label: string;
  /** Yearly amount in the budget currency. */
  amount: number;
  detail: string;
  derived?: string;
  source: BudgetSource;
}

export interface BudgetPreset {
  id: 'italya' | 'almanya' | 'polonya' | 'macaristan' | 'cekya' | 'ingiltere' | 'amerika';
  name: string;
  currency: BudgetCurrency;
  /** One sentence that says what the reference figures below are and are not. */
  intro: string;
  figures: BudgetFigure[];
  /** Official proof-of-funds amounts for the student visa (info only), empty when none was confirmed. */
  proof: BudgetProof[];
  /** What is deliberately empty for this country. */
  gaps: string[];
}

const src = (name: string, url: string): BudgetSource => ({ name, url });

const DAAD_FIN = src('DAAD, Almanya’da finansman ve yaşam maliyeti', 'https://www.daad.de/en/studying-in-germany/living-in-germany/finances/');
const DAAD_REQ = src('DAAD, giriş koşulları ve vize için mali kanıt', 'https://www.daad.de/en/studying-in-germany/requirements/overview/');
const DAAD_INS = src('DAAD, Almanya’da sağlık sigortası', 'https://www.daad.de/en/studying-in-germany/living-in-germany/health-insurance/');
const MWK_BW = src(
  'Baden-Württemberg Bilim Bakanlığı, uluslararası öğrenciler için harçlar',
  'https://mwk.baden-wuerttemberg.de/de/hochschulen-studium/studieren-in-bw/studienfinanzierung/gebuehren-fuer-internationale-studierende-und-zweitstudium/tuition-fees-for-international-students',
);
const TU_DO = src('TU Dortmund, uluslararası adaylar için maliyetler', 'https://international.tu-dortmund.de/en/international-applicants/before-the-application/costs/');

const GERMANY: BudgetPreset = {
  id: 'almanya',
  name: 'Almanya',
  currency: 'EUR',
  intro:
    'Almanya’da devlet üniversitelerinin çoğu öğrenim ücreti almaz; ama dönem katkı payı, sigorta ve vize için gösterilecek geçim tutarı bütçeye girer. Aşağıdaki rakamlar DAAD ve üniversite sayfalarından alındı.',
  figures: [
    {
      id: 'de-tuition-bw',
      title: 'Baden-Württemberg: AB dışı öğrenciler için öğrenim ücreti',
      value: '1.500 € / dönem',
      note: 'Yalnızca Baden-Württemberg devlet üniversiteleri; muafiyet kategorileri var. Diğer eyaletlerin çoğunda öğrenim ücreti yoktur, program sayfasından kontrol edin.',
      source: MWK_BW,
      derived: 'Yıllık değer: 1.500 × 2 dönem = 3.000 €.',
      fills: [{ label: 'Yıllık 3.000 € yaz', set: { tuition: 3000 } }],
    },
    {
      id: 'de-tudo',
      title: 'TU Dortmund: öğrenim ücreti ve dönem katkı payı',
      value: '339,70 € / dönem (Kış 2026/27)',
      note: 'Üniversite programların çoğunun ücretsiz olduğunu yazıyor, iki programda ücret var. Katkı payı semester ticket ve üniversite hizmetlerini kapsıyor.',
      source: TU_DO,
      derived: 'Yıllık değer: 339,70 × 2 = 679,40 €. Yaz dönemi tutarı (321 €) farklı olduğu için gerçek yıllık toplam biraz değişir.',
      fills: [{ label: 'Katkı payı 679,40 € yaz', set: { tuition: 0, fees: 679.4 } }],
    },
    {
      id: 'de-contrib',
      title: 'Dönem katkı payı aralığı',
      value: '70 ile 430 € arası / dönem',
      note: 'Üniversiteye göre değişir; ulaşım bileti dahil olabilir.',
      source: DAAD_FIN,
    },
    {
      id: 'de-avg',
      title: 'Öğrencilerin ortalama aylık gideri (2023 anketi)',
      value: 'Toplam 876 € / ay: kira 410, yemek 198, ulaşım 89',
      note: 'DZHW’nin 2023 sosyal anketi; Almanya’daki tüm öğrencilerin ortalaması, yalnızca uluslararası öğrencilerin değil. Sağlık gideri için 100 €, dönem katkı payı için aylık 36 € de aynı listede.',
      source: DAAD_FIN,
      fills: [{ label: 'Ortalamayı yaz (kira, yemek, ulaşım)', set: { rent: 410, food: 198, transport: 89 } }],
    },
    {
      id: 'de-health',
      title: 'Yasal sağlık sigortası, 30 yaş altı öğrenci',
      value: 'Yaklaşık 120 ile 130 € / ay',
      note: 'DAAD’ın verdiği yaklaşık aralık; sigorta şirketine göre değişir.',
      source: DAAD_INS,
      derived: 'Yıllık aralık: 120 × 12 = 1.440 €, 130 × 12 = 1.560 €.',
      fills: [
        { label: 'Alt: 1.440 € yaz', set: { insurance: 1440 } },
        { label: 'Üst: 1.560 € yaz', set: { insurance: 1560 } },
      ],
    },
    {
      id: 'de-blocked-fee',
      title: 'Bloke hesap açılış ücreti',
      value: '70 ile 150 € arası',
      note: 'Bankalar bu aralıkta ücret alıyor.',
      source: DAAD_FIN,
      fills: [{ label: 'Üst değeri (150 €) yaz', set: { setup: 150 } }],
    },
  ],
  proof: [
    {
      label: 'Vize için gösterilecek geçim tutarı',
      amount: 11904,
      detail: 'Ayda 992 €, yılda 11.904 € (1 Ocak 2025 itibarıyla). Ebeveyn geliri belgesi, bloke hesap, banka garantisi ya da tanınmış burs belgesiyle gösterilebilir.',
      source: DAAD_REQ,
    },
  ],
  gaps: ['Konut, market ve ulaşım için kendi şehrinizin tutarlarını yazın.', 'Vize harcı bu araca eklenmedi: Dışişleri Bakanlığı sayfası bu çalışmada açılamadı.'],
};

const ITALY_VISA_PDF = src('İtalya Ankara Büyükelçiliği, öğrenci vizesi (kayıt) belgesi 2026/27', 'https://ambankara.esteri.it/wp-content/uploads/2026/07/01_STUDIO-Immatricolazione_ENG.pdf');
const ITALY_VISA_FEE = src('İtalya İstanbul Başkonsolosluğu, vize ücretleri', 'https://consistanbul.esteri.it/tr/servizi-consolari-e-visti/servizi-per-il-cittadino-straniero/visti/quanto-costa-un-visto-e-come-pagare/');
const UNIPD_FEES = src('Padova Üniversitesi, öğrenim ücretleri 2026/27', 'https://www.unipd.it/en/tuition-fees');
const UNIPD_COURSE = src('Padova Üniversitesi, Applied Child and Adolescent Psychology programı', 'https://apply.unipd.it/courses/course/241-applied-child-and-adolescent-psychology');

const ITALY: BudgetPreset = {
  id: 'italya',
  name: 'İtalya',
  currency: 'EUR',
  intro:
    'İtalya’da devlet üniversitelerinin ücretlerini her üniversite kendisi belirler; aşağıda Padova Üniversitesi’nin 2026/27 AB dışı sabit ücretleri örnek olarak duruyor. Başka bir üniversitenin tutarı farklı olabilir.',
  figures: [
    {
      id: 'it-unipd-fixed',
      title: 'Padova Üniversitesi: AB dışı öğrenciler için sabit ücret (2026/27)',
      value: '2.790 € (A grubu) ile 2.990 € (B grubu) / yıl',
      note: 'İtalya’da ikamet etmeyen AB dışı öğrenciler için sabit, yeniden hesaplanmayan ücret. İlk taksite 192 € bölgesel vergi dahil. Gelişmişlik düzeyi düşük ülkeler için indirimli tutar var; ülke listesini üniversiteden kontrol edin.',
      source: UNIPD_FEES,
      fills: [
        { label: 'A grubu: 2.790 € yaz', set: { tuition: 2790 } },
        { label: 'B grubu: 2.990 € yaz', set: { tuition: 2990 } },
      ],
    },
    {
      id: 'it-unipd-psych',
      title: 'Padova: Applied Child and Adolescent Psychology (yüksek lisans)',
      value: '2.950 € / yıl, 2 yıl',
      note: 'Bir programın ilanı; yüksek lisans ücretleri programa göre değişir.',
      source: UNIPD_COURSE,
      fills: [{ label: '2.950 € yaz', set: { tuition: 2950 } }],
    },
    {
      id: 'it-visa-fee',
      title: 'Ulusal vize (D tipi), öğrenci',
      value: '50 €',
      note: 'Konsolosluk ücreti. Başvuru merkezinin (iDATA) ayrı hizmet bedeli olabilir; güncel tutarı o sayfadan kontrol edin.',
      source: ITALY_VISA_FEE,
      fills: [{ label: '50 € yaz', set: { visa: 50 } }],
    },
    {
      id: 'it-insurance-rule',
      title: 'Seyahat sağlık sigortası şartı',
      value: 'En az 30.000 € teminat',
      note: 'Vize başvurusunda istenen asgari teminat; sigortanın fiyatını sigorta şirketinden öğrenin ve kendiniz yazın.',
      source: ITALY_VISA_PDF,
    },
  ],
  proof: [
    {
      label: 'Vize için gösterilecek geçim tutarı',
      amount: 10179.85,
      detail: 'Konsolosluk belgesinde yılda 10.179,85 € olarak yazıyor (İçişleri Bakanlığı’nın 1 Mart 2000 tarihli direktifindeki tabloya atıfla). Kaynaklar yasal ve izlenebilir olmalı; tek bir aile üyesinin garantisi de kabul ediliyor.',
      source: ITALY_VISA_PDF,
    },
  ],
  gaps: ['Kira, yemek ve ulaşım için şehir bazlı resmî bir tablo bu çalışmada doğrulanmadı; kendi tahmininizi yazın.', 'Bölgesel DSU bursu ve ISEE’ye bağlı indirimler hesaba katılmaz.'],
};

const POLAND_LIVING = src('Study in Poland (study.gov.pl), Polonya’da yaşam maliyeti', 'https://study.gov.pl/cost-living-poland');
const POLAND_FEES = src('Study in Poland (study.gov.pl), öğrenim ücretleri', 'https://study.gov.pl/tuition-fees');
const WROCLAW = src('Wrocław Tıp Üniversitesi, öğrenim ücretleri 2026/27', 'https://admission.umw.edu.pl/tuition-fee');

const POLAND: BudgetPreset = {
  id: 'polonya',
  name: 'Polonya',
  currency: 'PLN',
  intro:
    'Polonya’da tek bir ulusal öğrenim ücreti yoktur; her üniversite kendi ücretini belirler. Bu yüzden aşağıda genel bir aralık yok, yalnızca resmî sayfada görülen örnekler ve yaşam maliyeti için ulusal portalın başlangıç rakamı var. Para birimi: zloti.',
  figures: [
    {
      id: 'pl-no-national-fee',
      title: 'Öğrenim ücreti nasıl belirlenir?',
      value: 'Ulusal tek ücret yok',
      note: 'Ücreti kurum, program, dil ve eğitim şekline göre üniversite belirler. Güncel ücreti ve iade koşullarını doğrudan üniversiteden öğrenin.',
      source: POLAND_FEES,
    },
    {
      id: 'pl-living',
      title: 'Aylık yaşam gideri başlangıç rakamı (2025)',
      value: 'Yaklaşık 1.500 zlotiden başlıyor (yaklaşık 330 €)',
      note: 'Study in Poland portalının verdiği “başlayabilir” rakamı; şehre ve konaklama türüne göre artar. Kalemlere ayrılmış resmî tutar bu çalışmada doğrulanmadı.',
      source: POLAND_LIVING,
    },
    {
      id: 'pl-wum-nursing',
      title: 'Örnek: Wrocław Tıp Üniversitesi, hemşirelik (2026/27)',
      value: '32.700 PLN / yıl',
      note: 'Sağlık alanında bir örnek, Polonya’daki ortalama ücret değildir. Taksitli ödemede ücret %2,5 (iki taksit) ya da %3,5 (dört taksit) artıyor.',
      source: WROCLAW,
      fills: [{ label: '32.700 PLN yaz', set: { tuition: 32700 } }],
    },
    {
      id: 'pl-wum-med',
      title: 'Örnek: Wrocław Tıp Üniversitesi, tıp ve diş hekimliği (2026/27)',
      value: 'Tıp 67.900 PLN, diş hekimliği 78.700 PLN / yıl',
      note: 'Sağlık alanında iki örnek; diğer alanların ücretleri çok daha düşük olabilir, ilgili üniversiteden öğrenin.',
      source: WROCLAW,
      fills: [
        { label: 'Tıp: 67.900 PLN yaz', set: { tuition: 67900 } },
        { label: 'Diş hekimliği: 78.700 PLN yaz', set: { tuition: 78700 } },
      ],
    },
  ],
  proof: [],
  gaps: ['Öğrenci vizesi için gösterilecek geçim tutarını resmî bir sayfadan doğrulayamadık; konsolosluk sayfasından teyit edin.', 'Kira, yemek ve ulaşım tutarlarını kendi şehriniz için siz yazın.'],
};

const SH_ABOUT = src('Stipendium Hungaricum, burs kapsamı', 'https://stipendiumhungaricum.hu/about/');
const DEBRECEN = src('Debrecen Üniversitesi, öğrenim ücretleri 2026/27', 'https://edu.unideb.hu/p/tuition-fee-application-entrance-fee');
const SEMMELWEIS_HOUSING = src('Semmelweis Üniversitesi, konaklama', 'https://semmelweis.hu/admission/life-at/housing/');

const HUNGARY: BudgetPreset = {
  id: 'macaristan',
  name: 'Macaristan',
  currency: 'EUR',
  intro:
    'Macaristan’da iki yol var: devlet bursu Stipendium Hungaricum (öğrenim ücreti muaf) ya da ücretli program. Aşağıdaki Debrecen ücretleri dolar, burs rakamları forint olarak yayımlanıyor; araç euro ile çalıştığı için bu rakamları kendiniz çevirip yazın.',
  figures: [
    {
      id: 'hu-sh',
      title: 'Stipendium Hungaricum burs kapsamı (lisans ve yüksek lisans)',
      value: 'Öğrenim ücreti muaf, aylık harçlık 43.700 HUF',
      note: 'Konaklama için ücretsiz yurt ya da aylık 40.000 HUF katkı, ek sağlık teminatı için yılda 65.000 HUF’ye kadar. Burs yaşam giderinin tamamını karşılamaz; kalanı kendiniz tamamlarsınız.',
      source: SH_ABOUT,
    },
    {
      id: 'hu-debrecen-bsc',
      title: 'Debrecen Üniversitesi: ücretli lisans ve yüksek lisans (2026/27)',
      value: 'Fen programları 6.500 USD, mühendislik 7.000 ile 8.000 USD / yıl',
      note: 'Lisans fen bilimleri 6.500 USD, mühendislik 7.000 ile 7.500 USD; yüksek lisans işletme ve mühendislik 7.500 ile 8.000 USD. Sağlık sigortası, sağlık kontrolü ve öğrenci kartı ücrete dahil. Ayrıca başvuru ücreti 150 USD, giriş sınavı ücreti 350 USD. Euro karşılığını kendiniz hesaplayıp yazın.',
      source: DEBRECEN,
    },
    {
      id: 'hu-debrecen-med',
      title: 'Debrecen Üniversitesi: tıp ve diş hekimliği (2026/27)',
      value: 'Tıp 16.900 USD, diş hekimliği 17.500 USD / yıl',
      note: 'Sağlık alanında örnek; eczacılık 8.000 USD, hemşirelik 7.500 USD. Dolar tutarları euroya çevrilerek yazılmalı.',
      source: DEBRECEN,
    },
    {
      id: 'hu-rent',
      title: 'Budapeşte merkezde özel kira, Semmelweis Üniversitesi sayfası',
      value: 'Oda yaklaşık 300 €, stüdyo yaklaşık 500 € / ay',
      note: 'Merkez ilçeler için yaklaşık fiyatlar; yurt ücreti sayfada yazmıyor, yurt başvurusu Ağustos’ta açılıyor.',
      source: SEMMELWEIS_HOUSING,
      fills: [
        { label: 'Oda: 300 € yaz', set: { rent: 300 } },
        { label: 'Stüdyo: 500 € yaz', set: { rent: 500 } },
      ],
    },
  ],
  proof: [],
  gaps: ['Yemek ve ulaşım için resmî bir tutar doğrulanmadı.', 'Öğrenci vizesi için gösterilecek geçim tutarı resmî sayfadan doğrulanmadı.'],
};

const CZ_LIVING = src('Study in Czechia (studyin.gov.cz), yaşam maliyeti (Mayıs 2026 verileri)', 'https://studyin.gov.cz/get-ready-for-czechia/living-costs');
const CZ_CUNI = src('Karlova Üniversitesi, yabancı dilde programların öğrenim ücretleri', 'https://www.cuni.cz/UKEN-372.html');
const CZ_LF1 = src('Karlova Üniversitesi 1. Tıp Fakültesi, öğrenim ücreti 2026/27', 'https://en.lf1.cuni.cz/the-tuition-fee-for-the-academic-year-20252026');

const CZECHIA: BudgetPreset = {
  id: 'cekya',
  name: 'Çekya',
  currency: 'EUR',
  intro:
    'Çekya’da Çekçe programlar genellikle ücretsiz, İngilizce programlar ücretlidir. Yaşam maliyeti rakamları Study in Czechia portalından, öğrenim ücreti örnekleri Karlova Üniversitesi’nden alındı.',
  figures: [
    {
      id: 'cz-cuni-range',
      title: 'Karlova Üniversitesi: yabancı dilde programların yıllık ücret aralığı',
      value: '40 ile 30.620 € / yıl',
      note: 'Programa göre çok geniş bir aralık; üniversite hangi akademik yıl için geçerli olduğunu bu sayfada belirtmiyor. Kendi programınızın ücretini katalogdan bulun.',
      source: CZ_CUNI,
    },
    {
      id: 'cz-lf1',
      title: 'Karlova 1. Tıp Fakültesi: genel tıp ve diş hekimliği, ilk yıl (2026/27)',
      value: '24.250 € / yıl',
      note: 'Yalnızca ilk yıl öğrencileri için ilan edilen tutar; ödeme euro ile yapılıyor.',
      source: CZ_LF1,
      fills: [{ label: '24.250 € yaz', set: { tuition: 24250 } }],
    },
    {
      id: 'cz-rent',
      title: 'Konaklama (Mayıs 2026)',
      value: 'Paylaşımlı yurt 160 ile 330 €, tek kişilik yurt 250 ile 450 €, paylaşımlı daire odası 250 ile 500 € / ay',
      note: 'Şehir dışında küçük daire 500 ile 900 €, şehir merkezinde 600 ile 1.000 €. Şehre göre değişir.',
      source: CZ_LIVING,
      fills: [
        { label: 'Yurt alt: 160 € yaz', set: { rent: 160 } },
        { label: 'Tek kişilik yurt üst: 450 € yaz', set: { rent: 450 } },
        { label: 'Paylaşımlı daire odası üst: 500 € yaz', set: { rent: 500 } },
      ],
    },
    {
      id: 'cz-food',
      title: 'Yemek (Mayıs 2026)',
      value: 'Yaklaşık 150 ile 230 € / ay',
      note: 'Portalın market ve dışarıda yemek için verdiği aralık.',
      source: CZ_LIVING,
      fills: [
        { label: 'Alt: 150 € yaz', set: { food: 150 } },
        { label: 'Üst: 230 € yaz', set: { food: 230 } },
      ],
    },
    {
      id: 'cz-transport',
      title: 'Ulaşım: öğrenci yıllık toplu taşıma kartı',
      value: 'Yaklaşık 50 ile 100 € / yıl',
      note: 'Aylık değil yıllık bir kart; aylık ulaşım alanına yazarken 12’ye bölün (yaklaşık 4 ile 8 €).',
      source: CZ_LIVING,
    },
    {
      id: 'cz-total',
      title: 'Temel aylık gider toplamı (Mayıs 2026)',
      value: '500 ile 800 € / ay',
      note: 'Portal temel giderler için bu aralığı veriyor; kalemleri üstte ayrı ayrı yazabilirsiniz.',
      source: CZ_LIVING,
    },
  ],
  proof: [],
  gaps: ['Sağlık sigortası tutarı portalda yer almıyor; kendiniz yazın.', 'Öğrenci vizesi harcı ve geçim tutarı resmî sayfadan doğrulanmadı.'],
};

const GOV_MONEY = src('GOV.UK, Student vizesi: gereken para', 'https://www.gov.uk/student-visa/money');
const GOV_APPLY = src('GOV.UK, Student vizesi başvuru ücreti', 'https://www.gov.uk/student-visa/apply');
const GOV_IHS = src('GOV.UK, Immigration Health Surcharge tutarları', 'https://www.gov.uk/healthcare-immigration-application/how-much-pay');
const CAM_FEES = src('Cambridge Üniversitesi, uluslararası lisans ücretleri (2027 girişi)', 'https://www.undergraduate.study.cam.ac.uk/international-students/international-fees-and-costs');

const UK: BudgetPreset = {
  id: 'ingiltere',
  name: 'İngiltere',
  currency: 'GBP',
  intro:
    'İngiltere’de vize ücreti, sağlık ek ücreti (IHS) ve gösterilecek geçim tutarı GOV.UK’de ilan edilir. Öğrenim ücreti üniversiteye göre değişir; aşağıda Cambridge’in 2027 girişi için ilan ettiği tutarlar tek bir örnek olarak duruyor. Not: bu araç göçmenlik danışmanlığı vermez, genel bilgi sunar.',
  figures: [
    {
      id: 'uk-cam',
      title: 'Örnek: Cambridge Üniversitesi, uluslararası lisans öğrenim ücreti (2027 girişi)',
      value: 'Beşeri bilimler 30.798 £, matematik 34.356 £, tasarım ve coğrafya 40.296 £, fen ve mühendislik 46.872 £ / yıl',
      note: 'Tıp ve veterinerlik 70.554 £. Kolej ücretleri ayrıca ve ayrı bir belgede yayımlanıyor, yukarıdaki tutarlara dahil değil. Diğer üniversitelerin ücretleri farklıdır.',
      source: CAM_FEES,
      fills: [
        { label: 'Beşeri bilimler: 30.798 £ yaz', set: { tuition: 30798 } },
        { label: 'Fen ve mühendislik: 46.872 £ yaz', set: { tuition: 46872 } },
      ],
    },
    {
      id: 'uk-visa',
      title: 'Student vizesi başvuru ücreti',
      value: '558 £',
      note: 'Yurt dışından başvuru ve İngiltere içinden uzatma ya da geçiş için aynı tutar yazıyor.',
      source: GOV_APPLY,
      fills: [{ label: '558 £ yaz', set: { visa: 558 } }],
    },
    {
      id: 'uk-ihs',
      title: 'Sağlık ek ücreti (IHS), öğrenci',
      value: '776 £ / yıl',
      note: 'Vize süresine göre orantılı hesaplanır; 1 yıldan uzun ve 18 aya kadar olan sürede yıllık tutar artı yarısı, 18 aydan uzun ve 2 yıldan kısa sürede 2 tam yıl ödenir. Vize süresi kadar ödenecek toplam tutarı vize başvurusunda göreceksiniz.',
      source: GOV_IHS,
      fills: [{ label: 'Bir yıl için 776 £ yaz', set: { insurance: 776 } }],
    },
  ],
  proof: [
    {
      label: 'Vize için gösterilecek geçim tutarı: Londra',
      amount: 13761,
      detail: 'Ayda 1.529 £, en fazla 9 ay. Bunun yanında ilk akademik yılın öğrenim ücretini karşılayacak para da gösterilir.',
      derived: '1.529 × 9 ay = 13.761 £.',
      source: GOV_MONEY,
    },
    {
      label: 'Vize için gösterilecek geçim tutarı: Londra dışı',
      amount: 10539,
      detail: 'Ayda 1.171 £, en fazla 9 ay. Yine ilk yılın öğrenim ücreti ayrıca gösterilir.',
      derived: '1.171 × 9 ay = 10.539 £.',
      source: GOV_MONEY,
    },
  ],
  gaps: ['Kira, yemek ve ulaşım için şehrinizin tutarlarını yazın.', 'Başka üniversitelerin öğrenim ücretleri bu araca eklenmedi.'],
};

const MIT = src('MIT, lisans yıllık öğrenci bütçesi 2026-27', 'https://sfs.mit.edu/undergraduate-students/the-cost-of-attendance/annual-student-budget/');
const BERKELEY = src('UC Berkeley, lisans maliyet tablosu 2026-27', 'https://financialaid.berkeley.edu/cost-of-attendance/');

const USA: BudgetPreset = {
  id: 'amerika',
  name: 'Amerika',
  currency: 'USD',
  intro:
    'Amerika’da maliyet üniversiteden üniversiteye çok değişir. Aşağıdaki iki üniversitenin ilan ettiği tutarlar yalnızca örnektir; ortalama ya da asgari rakam değildir. Vize ve SEVIS harçlarını resmî sayfalardan kendiniz kontrol edip yazın.',
  figures: [
    {
      id: 'us-mit',
      title: 'Örnek: MIT lisans yıllık bütçe (2026-27)',
      value: 'Toplam 92.760 $: öğrenim 66.720, öğrenci hayatı ücreti 420, konaklama 14.090, yemek 8.104, kitap 930, kişisel 2.496',
      note: 'Burs öncesi fiyat; ayrıca konuma göre hesaplanan bir seyahat ödeneği var ve toplama dahil değil.',
      source: MIT,
      derived: 'Konaklama + yemek = 14.090 + 8.104 = 22.194 $. Ücret ve diğer = 420 + 930 + 2.496 = 3.846 $.',
      fills: [{ label: 'MIT örneğini yaz', set: { tuition: 66720, board: 22194, fees: 3846 } }],
    },
    {
      id: 'us-berkeley',
      title: 'Örnek: UC Berkeley, yeni eyalet dışı öğrenci öğrenim ücreti (2026-27)',
      value: 'Öğrenim ve harçlar 18.214 $ artı eyalet dışı ek öğrenim ücreti 39.270 $',
      note: 'Sayfada eyalet dışı öğrencilerin ek ücreti ayrıca yazıyor; ayrı bir uluslararası sütun görmedik. Konaklama 16.640 $, yemek planı 7.000 $, sağlık sigortası 5.066 $ ayrı satırlar olarak listeleniyor.',
      source: BERKELEY,
      derived: 'Öğrenim toplamı: 18.214 + 39.270 = 57.484 $ (iki ilan edilmiş tutarın toplamı, bizim hesabımız).',
      fills: [{ label: 'Öğrenim 57.484 $ yaz', set: { tuition: 57484 } }],
    },
  ],
  proof: [],
  gaps: ['Vize başvuru ücreti ve SEVIS ücreti resmî sayfalar bu çalışmada açılamadığı için eklenmedi.', 'Kira, yemek ve ulaşım için şehrinizin tutarlarını yazın; kampüs paketi sunan üniversitede paketi “kampüs konaklama” alanına yazın.'],
};

/** The seven priority countries in the site's priority order (Italy first). */
export const BUDGET_PRESETS: readonly BudgetPreset[] = [ITALY, GERMANY, POLAND, HUNGARY, CZECHIA, UK, USA];

export type BudgetCountryId = BudgetPreset['id'];

export function presetOf(id: string | null | undefined): BudgetPreset | undefined {
  return BUDGET_PRESETS.find((p) => p.id === id);
}

/** Currency symbol shown next to amounts. */
export const CURRENCY_SYMBOL: Record<BudgetCurrency, string> = { EUR: '€', GBP: '£', USD: '$', PLN: 'zł' };
