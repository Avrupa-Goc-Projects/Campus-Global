// Application checklists (plan 30 section 5, tool X7). Pure data plus a few helpers: the Checklist block
// (src/components/blocks/Checklist.astro) renders it with no client JavaScript.
//
// Rules for editing this file:
// - Every item names the official source(s) it comes from (`src` ids that exist in `sources`). An item
//   that no official page we opened supports does not belong here.
// - Money amounts, deadlines and validity periods appear only inside a `note` and only when the cited
//   page prints them; they go stale, so each list has `reviewBy`. Nothing here is a Campus Global claim.
// - User-facing strings are Turkish; keys and comments are English; never the em-dash character.
import type { IconName } from '@/data/icons';

export type ChecklistCountry = 'italya' | 'almanya' | 'polonya' | 'macaristan' | 'cekya';
export type ChecklistLevel = 'lisans' | 'yuksek-lisans';

export const levelLabels: Record<ChecklistLevel, string> = {
  lisans: 'Lisans',
  'yuksek-lisans': 'Yüksek lisans',
};

export interface ChecklistSource {
  /** Short id used by `ChecklistItem.src`. */
  id: string;
  name: string;
  /** Exact official page that was opened. */
  url: string;
  /** ISO date the page was opened. */
  accessed: string;
}

export interface ChecklistItem {
  /** Unique inside the checklist; used for the checkbox id. */
  id: string;
  text: string;
  /** Short clarification under the item (amounts, validity, exceptions). */
  note?: string;
  /** Shown only for these levels; omitted means every level. */
  levels?: ChecklistLevel[];
  /** True for items that apply only to some applicants or programmes. */
  optional?: boolean;
  /** Ids from `Checklist.sources`; at least one. */
  src: string[];
}

export interface ChecklistGroup {
  id: string;
  title: string;
  lead?: string;
  icon: IconName;
  items: ChecklistItem[];
}

export interface Checklist {
  country: ChecklistCountry;
  /** Card head line. */
  title: string;
  /** One sentence on whose list this is. */
  lead: string;
  /** Highlighted line above the groups (cycle deadline and similar), with its own source. */
  deadline?: { text: string; src: string[] };
  groups: ChecklistGroup[];
  sources: ChecklistSource[];
  /** ISO date of the last content check. */
  updated: string;
  /** ISO date by which the list must be re-checked (volatile facts). */
  reviewBy: string;
  /** Plain-language limit of the list, shown under it. */
  disclaimer: string;
}

/** Items visible for a level (all items when `level` is omitted); empty groups are dropped. */
export function groupsForLevel(list: Checklist, level?: ChecklistLevel): ChecklistGroup[] {
  return list.groups
    .map((g) => ({
      ...g,
      items: g.items.filter((i) => !level || !i.levels || i.levels.includes(level)),
    }))
    .filter((g) => g.items.length > 0);
}

/** 1-based citation numbers in source order: `{ ank: 1, ist: 2 }`. */
export function sourceNumbers(list: Checklist): Record<string, number> {
  return Object.fromEntries(list.sources.map((s, i) => [s.id, i + 1]));
}

export function getChecklist(country: string): Checklist | undefined {
  return (checklists as Record<string, Checklist>)[country];
}

export function checklistCountries(): ChecklistCountry[] {
  return Object.keys(checklists) as ChecklistCountry[];
}

// ---------------------------------------------------------------------------------------------
// Italy. Basis: the study (enrolment) visa document lists that the Italian Embassy in Ankara and the
// Consulate General in Istanbul published for Turkish applicants (July 2026 files, opened 2026-11-04),
// plus the embassy pages on the Declaration of Value and on translation and apostille.
// ---------------------------------------------------------------------------------------------
export const italya: Checklist = {
  country: 'italya',
  title: 'İtalya’da üniversite başvurusu ve öğrenci vizesi: belge listesi',
  lead:
    'Liste, Türkiye’den başvuranlar için İtalya Büyükelçiliği Ankara ve İstanbul Başkonsolosluğu’nun yayımladığı kayıt vizesi belge listesine dayanır. Bağlı olduğunuz temsilcilik farklı bir belge isteyebilir, başvurudan önce kendi listesini kontrol edin.',
  deadline: {
    text: 'Resmî listeye göre kayıt vizesi başvuruları en geç 30 Kasım 2026’ya kadar yapılmalıdır. Sonraki dönemlerin tarihi her yıl yeniden duyurulur.',
    src: ['ank', 'ist'],
  },
  updated: '2026-11-04',
  reviewBy: '2027-03-01',
  disclaimer:
    'Bu liste bilgilendirme amaçlıdır; kabul, burs ya da vize anlamına gelmez. Belge listeleri ve tutarlar temsilcilik tarafından güncellenebilir. Son karar üniversite ve konsolosluktadır.',
  groups: [
    {
      id: 'universitaly',
      title: 'Üniversite tarafı',
      lead: 'Vize başvurusundan önce üniversitenin onayı gerekir.',
      icon: 'school',
      items: [
        {
          id: 'preenrolment',
          text: 'Universitaly portalındaki ön kayıt başvurusunun özeti (üniversite tarafından onaylanmış)',
          note: 'Üniversite portalda koşullu kabul durumunu kaldırmazsa vize işlemi yapılamaz.',
          src: ['ank', 'ist'],
        },
        {
          id: 'language-it',
          text: 'Eğitim dili İtalyanca ise: en az B2 düzeyinde İtalyanca belgesi',
          note: 'Belgeyi üniversite, İtalyan kültür enstitüleri veya CLIQ ağındaki okullar verebilir.',
          optional: true,
          src: ['ank', 'ist'],
        },
        {
          id: 'language-en',
          text: 'Eğitim dili İngilizce ise: en az B2 düzeyinde İngilizce belgesi',
          note: 'Uluslararası kabul gören kurumlardan alınır. Üniversitenin kendi verdiği belge, dört becerinin (dinleme, okuma, konuşma, yazma) tamamını B2 olarak gösteriyorsa kabul edilir.',
          optional: true,
          src: ['ank', 'ist'],
        },
      ],
    },
    {
      id: 'education',
      title: 'Eğitim belgeleri',
      lead: 'Diploma ve ilgili belgeler apostilli, İtalyanca çevirili ve çeviri de yeniden apostilli sunulur.',
      icon: 'file-badge',
      items: [
        {
          id: 'diploma-lise',
          text: 'Lise diplomasının onaylı sureti (en az 12 yıllık öğrenim sonrası alınmış)',
          note: 'Apostil, İtalyanca çeviri, ardından çevirinin yeniden apostili. Aslı yalnızca vize ofisi isterse götürülür.',
          levels: ['lisans'],
          src: ['ank', 'ist'],
        },
        {
          id: 'yks',
          text: 'ÖSYM belgesi: bulunulan yıl YKS’ye (TYT ve AYT) girdiğinizi gösterir',
          note: 'YKS’ye önceki yıl girip şu an Türkiye’de bir üniversiteye kayıtlıysanız: TYT ve AYT sonuçları ile apostilli öğrenci belgesi gerekir. Bu öğrenci belgesi Türkçe ya da İngilizce olabilir, İtalyanca çeviri istenmez.',
          levels: ['lisans'],
          src: ['ank', 'ist'],
        },
        {
          id: 'diploma-uni',
          text: 'Üniversite diplomasının onaylı sureti',
          note: 'Apostil, İtalyanca çeviri ve çevirinin yeniden apostili. Aslı yalnızca vize ofisi isterse götürülür.',
          levels: ['yuksek-lisans'],
          src: ['ank', 'ist'],
        },
        {
          id: 'diploma-supplement',
          text: 'Apostilli Diploma Eki (Diploma Supplement)',
          note: 'Üniversiteniz Diploma Eki vermiyorsa, geçilen dersleri gösteren apostilli transkript sunulabilir.',
          levels: ['yuksek-lisans'],
          src: ['ank', 'ist'],
        },
        {
          id: 'cimea-dov',
          text: 'CIMEA denklik ve gerçeklik belgesi ya da Değer Beyanı (Dichiarazione di Valore)',
          note: 'Lisansta istenir. Yüksek lisansta ek olarak isteyip istemediğini üniversitenize sorun. Değer Beyanı gerekiyorsa, bunun için gereken belgeler de vize başvurusuyla birlikte verilir.',
          src: ['ank', 'ist', 'dov'],
        },
        {
          id: 'dov-docs',
          text: 'Değer Beyanı için: imzalı Universitaly ön kayıt başvurusu, pasaport fotokopisi ve apostilli diploma sureti (İtalyanca çeviri dahil)',
          note: 'Yüksek lisans için ayrıca İngilizce transkript ya da Diploma Eki eklenir. Başvuru doğrudan Ankara’daki İtalya Büyükelçiliği’ne yapılır, ücret konsolosluk tarifesine göre alınır.',
          optional: true,
          src: ['dov'],
        },
        {
          id: 'translation-order',
          text: 'Çeviri sırası: yeminli çeviri, noter onayı, apostil',
          note: 'Konsolosluk çeviri yapmaz. Türkiye’de apostil yetkisi valilik ve kaymakamlıktadır.',
          src: ['trn'],
        },
      ],
    },
    {
      id: 'identity',
      title: 'Kimlik ve başvuru formu',
      icon: 'id-card',
      items: [
        {
          id: 'form',
          text: 'Ulusal vize başvuru formu (doldurulmuş, tarihli ve imzalı)',
          note: '37. bölümde ve son sayfada imza gerekir. Başvuran reşit değilse iki ebeveyn de imzalar.',
          src: ['ank', 'ist'],
        },
        {
          id: 'photo',
          text: 'Son zamanlarda çekilmiş 1 adet biyometrik fotoğraf (35 x 40 mm, açık renk fon)',
          src: ['ank', 'ist'],
        },
        {
          id: 'passport',
          text: 'Pasaport: son 10 yıl içinde düzenlenmiş, İtalya’daki kalışın planlanan başlangıcından sonra en az 15 ay geçerli, en az iki boş sayfalı',
          src: ['ank', 'ist'],
        },
        {
          id: 'tc-id',
          text: 'T.C. kimlik numaralı kimlik kartı fotokopisi',
          src: ['ank', 'ist'],
        },
        {
          id: 'edevlet-residence',
          text: 'e-Devlet’ten barkodlu yerleşim yeri (adres geçmişi) belgesi',
          note: 'Başvurudan en fazla bir ay önce alınmış olmalıdır.',
          src: ['ank', 'ist'],
        },
        {
          id: 'edevlet-family',
          text: 'e-Devlet’ten barkodlu aile durum belgesi (hanedeki tüm bireyler)',
          src: ['ank', 'ist'],
        },
        {
          id: 'minor-docs',
          text: 'Başvuran reşit değilse: doğum belgesi (Formül A), noter onaylı ve apostilli muvafakatname, İtalya’da atanan vasiye ait belgeler',
          note: 'Muvafakatname 6 aydan eski olmamalı ve vasinin adı açıkça yazılmalıdır. Vasi ataması Türk hukukuna göre yapılır, apostilli ve yeminli İtalyanca çeviri ile ikametgah belgesiyle birlikte sunulur.',
          optional: true,
          src: ['ank', 'ist'],
        },
      ],
    },
    {
      id: 'funds',
      title: 'Geçim kaynağı, konaklama ve sigorta',
      lead: 'Konsolosluk bu kalemleri tek tek değil, ailenin genel mali durumuna bakarak değerlendirir.',
      icon: 'wallet',
      items: [
        {
          id: 'funds-proof',
          text: 'Geçim kaynaklarını gösteren belgeler: son 6 aylık banka hesap hareketleri, vergi beyannameleri, son 3 aylık maaş bordroları, emekli maaşı belgeleri, SGK dökümü, kira sözleşmeleri, tapu, burs gibi diğer kaynaklar',
          note: 'Banka dökümü banka tarafından kaşelenip imzalanmış olmalıdır. Öğrenci ebeveynine bağımlıysa ebeveyn kendi belgelerini sunar, ayrıca masrafları üstlendiğini belirten imzalı bir taahhüt mektubu ve kimlik fotokopisi verir. İtalyanca, Türkçe ve İngilizce dışındaki dillerdeki belgelere resmî çeviri eklenir.',
          src: ['ank', 'ist'],
        },
        {
          id: 'funds-amount',
          text: 'Gösterilmesi gereken geçim güvencesi: yıllık 10.179,85 euro',
          note: 'Resmî listedeki tutardır (İçişleri Bakanlığı’nın 1 Mart 2000 tarihli yönergesindeki tabloya göre). Kaynak yasal ve izlenebilir olmalıdır. İtalyan devlet bursuna yalnızca başvurmuş olmak ya da uygunluk belgesi almış olmak tek başına yeterli sayılmaz.',
          src: ['ank', 'ist'],
        },
        {
          id: 'funds-return',
          text: 'Ülkeye dönüş için gereken fonun varlığı',
          note: 'Bu tutar, asgari geçim güvencesine ek olarak aranır.',
          src: ['ank', 'ist'],
        },
        {
          id: 'housing',
          text: 'İtalya’da uygun konaklama kanıtı',
          note: 'İlk dönem için geçerli otel rezervasyonu, imzalanmış ve tescil edilmiş kira sözleşmesi, imzalayanın kimlik fotokopisiyle konaklama beyanı ya da üniversite yurdunda yer.',
          src: ['ank', 'ist'],
        },
        {
          id: 'insurance',
          text: 'Seyahat sağlık sigortası: en az 30.000 euro teminat, AB ülkelerinde geçerli',
          note: 'Tedavi, acil durum, hastane ve hastalık ya da ölüm nedeniyle ülkeye nakli kapsamalıdır. Oturma izni başvurusunda da gösterilir.',
          src: ['ank', 'ist'],
        },
        {
          id: 'flight',
          text: 'Gidiş uçak rezervasyonu',
          note: 'Özel araçla karayoluyla gidilecekse güzergah açıklaması istenir.',
          src: ['ank', 'ist'],
        },
        {
          id: 'visa-fee',
          text: 'Vize başvuru ücreti (iDATA ofislerinde ödenir)',
          note: 'D tipi vize başvurusunun yasal işlem süresi 90 gündür.',
          src: ['ank', 'ist'],
        },
      ],
    },
  ],
  sources: [
    {
      id: 'ank',
      name: 'İtalya Büyükelçiliği Ankara, kayıt vizesi için gerekli belgeler (Temmuz 2026)',
      url: 'https://ambankara.esteri.it/wp-content/uploads/2026/07/01_STUDIO-Immatricolazione_ENG.pdf',
      accessed: '2026-11-04',
    },
    {
      id: 'ist',
      name: 'İtalya İstanbul Başkonsolosluğu, kayıt vizesi belge listesi (Temmuz 2026)',
      url: 'https://consistanbul.esteri.it/wp-content/uploads/2026/07/01_STUDIO-Immatricolazione_ITA_CG-ISTANBUL-1.pdf',
      accessed: '2026-11-04',
    },
    {
      id: 'dov',
      name: 'İtalya Büyükelçiliği Ankara, diploma denkliği ve Değer Beyanı',
      url: 'https://ambankara.esteri.it/it/servizi-consolari-e-visti/servizi-per-il-cittadino-straniero/equipollenza-dei-titoli-di-studio-e-dichiarazioni-di-valore/',
      accessed: '2026-11-04',
    },
    {
      id: 'trn',
      name: 'İtalya Büyükelçiliği Ankara, belgelerin çevirisi ve apostil',
      url: 'https://ambankara.esteri.it/it/servizi-consolari-e-visti/servizi-per-il-cittadino-straniero/traduzione-e-legalizzazione-dei-documenti/',
      accessed: '2026-11-04',
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// Germany. Basis: uni-assist (application portal used by many universities), DAAD (admission,
// application, enrolment), the Federal Foreign Office and the German missions in Türkiye (visa).
// Pages opened 2026-11-04. The visa document list itself lives in the Consular Services Portal, which
// returned no readable text; only what the portal-linked official pages state is listed.
// ---------------------------------------------------------------------------------------------
export const almanya: Checklist = {
  country: 'almanya',
  title: 'Almanya’da üniversite başvurusu: belge listesi',
  lead:
    'Liste uni-assist, DAAD ve Alman Dışişleri Bakanlığı’nın resmî sayfalarına dayanır. Her üniversite kendi belge ve dil şartını ayrıca belirler, başvuracağınız programın sayfasındaki liste esastır.',
  updated: '2026-11-04',
  reviewBy: '2027-02-01',
  disclaimer:
    'Bu liste bilgilendirme amaçlıdır; kabul ya da vize anlamına gelmez. Son kararı her zaman üniversite verir. Vize belgelerinin tam listesi Alman Dışişleri Bakanlığı’nın konsolosluk portalında başvuru türüne göre oluşur, burada yalnızca resmî sayfalarda açıkça yazanlar yer alır.',
  groups: [
    {
      id: 'before',
      title: 'Başvurudan önce kontrol edin',
      icon: 'list-checks',
      items: [
        {
          id: 'route',
          text: 'Başvuru yolunu belirleyin: doğrudan üniversite, uni-assist (standart ya da VPD) veya hochschulstart (DoSV)',
          note: 'Seçtiğiniz üniversitenin hangi yolu istediği programın sayfasında yazar.',
          src: ['ua-plan', 'daad-app'],
        },
        {
          id: 'nc',
          text: 'Programda kabul kısıtlaması (NC) olup olmadığına bakın',
          src: ['daad-app'],
        },
        {
          id: 'recognition',
          text: 'Türk lise diplomanızın doğrudan kabul için yeterli sayılıp sayılmadığını DAAD kabul veritabanında ve ilgili üniversitede kontrol edin',
          note: 'Yeterli sayılmazsa Studienkolleg gibi hazırlık yolu gerekebilir. Son kararı üniversite verir.',
          levels: ['lisans'],
          src: ['daad-req'],
        },
        {
          id: 'lead-time',
          text: 'uni-assist’e başvuruyorsanız, son başvuru tarihinden en az 8 hafta önce başlayın',
          note: 'Standart usulde işlem süresi genellikle 4 ila 6 haftadır. Tüm belgeleri başvuru süresi içinde My assist hesabınıza yüklemeniz gerekir.',
          src: ['ua-std'],
        },
      ],
    },
    {
      id: 'education',
      title: 'Eğitim belgeleri',
      lead: 'Belgeler eksiksiz, tüm sayfalarıyla yüklenir; diploma ekini ya da tek bir sayfayı bile atlamayın.',
      icon: 'file-badge',
      items: [
        {
          id: 'lise',
          text: 'Lise diploması (Lise Diploması) ve not dökümü',
          levels: ['lisans'],
          src: ['ua-cert', 'ua-tr'],
        },
        {
          id: 'yks-result',
          text: 'Üniversite giriş sınavı belgesi: ÖSYM’nin YKS yerleştirme sonuç belgesi',
          levels: ['lisans'],
          src: ['ua-cert', 'ua-tr'],
        },
        {
          id: 'uni-diploma',
          text: 'Üniversite diploması ve transkript (tüm sayfalar), diploma eki varsa o da',
          levels: ['yuksek-lisans'],
          src: ['ua-cert'],
        },
        {
          id: 'grading-system',
          text: 'Mezun olduğunuz üniversitenin not sistemini açıklayan belge',
          levels: ['yuksek-lisans'],
          src: ['ua-cert'],
        },
        {
          id: 'previous-uni',
          text: 'Daha önce üniversitede okuduysanız: önceki transkript ve belgeler',
          note: 'Türkiye’deki bir üniversiteden transkript alıyorsanız mümkünse e-Devlet’ten alın.',
          optional: true,
          src: ['ua-cert', 'ua-tr'],
        },
        {
          id: 'school-types',
          text: 'Anadolu Teknik Lisesi, Anadolu İmam Hatip Lisesi ya da Açık Öğretim Lisesi mezunuysanız: son dört yılın ders ve not özeti',
          note: 'Açık öğretim lisesinde 9 ila 11. sınıflara ait önceki okullardan transkriptler de gerekir. e-Okul PDF’leri kabul edilir, ekran görüntüsü edilmez.',
          levels: ['lisans'],
          optional: true,
          src: ['ua-tr'],
        },
        {
          id: 'official',
          text: 'Her belge resmî olmalı: kurumun imzası ve kaşesi, otomatik düzenlendiğini belirten ibare ya da doğrulama kodu',
          src: ['ua-cert'],
        },
        {
          id: 'translation',
          text: 'Belgeleri özgün dilinde ve Almanca ya da İngilizce çevirisiyle birlikte yükleyin',
          note: 'Yeminli tercüman kaşesinde “yeminli tercüman” ibaresi bulunmalıdır. Yalnızca İngilizce ya da Almanca kaşe taşıyan çeviriler kabul edilmez.',
          src: ['ua-cert', 'ua-tr'],
        },
      ],
    },
    {
      id: 'language',
      title: 'Dil belgesi',
      lead: 'Hangi belgenin hangi seviyede kabul edildiğini her üniversiteden ayrıca öğrenin.',
      icon: 'languages',
      items: [
        {
          id: 'german',
          text: 'Almanca programlar için: DSH, TestDaF, Goethe-Institut sertifikası ya da DSD',
          note: 'Bu belgelerin dördü de uni-assist üniversitelerinin hepsinde kabul edilir. Derse katılım belgesi birçok üniversitede dil yeterliliği kanıtı sayılmaz. DAAD’a göre çoğu programda Almanca B2 düzeyi aranır.',
          optional: true,
          src: ['ua-lang', 'daad-req'],
        },
        {
          id: 'english',
          text: 'İngilizce programlar için: IELTS, TOEFL ya da Cambridge sertifikası',
          note: 'Alternatif olarak, eğitim dilinin İngilizce olduğunu gösteren diploma ya da transkript sunulabilir. TOEIC gibi diğer belgeler üniversite bazında değerlendirilir.',
          optional: true,
          src: ['ua-lang'],
        },
      ],
    },
    {
      id: 'other',
      title: 'Diğer başvuru belgeleri',
      lead: 'Hangilerinin istendiği üniversiteye ve programa göre değişir.',
      icon: 'file-text',
      items: [
        {
          id: 'cv',
          text: 'Özgeçmiş: tüm okul ve faaliyetleri boşluksuz, kronolojik sırayla',
          note: 'Okul ya da çalışma olmayan dönemleri “özel bir faaliyet yok” diye belirtin.',
          src: ['ua-other'],
        },
        {
          id: 'motivation',
          text: 'Motivasyon mektubu (istenen programlarda)',
          note: 'Mektubun en üstüne üniversitenin ve programın adını kalın harflerle yazın.',
          optional: true,
          src: ['ua-other'],
        },
        {
          id: 'reference',
          text: 'Tavsiye mektubu (bazı programlarda)',
          optional: true,
          src: ['ua-other'],
        },
        {
          id: 'passport-copy',
          text: 'Pasaportun yalnızca fotoğraflı kimlik sayfasının kopyası',
          src: ['ua-other'],
        },
        {
          id: 'photo',
          text: 'Portre fotoğrafı (biyometrik olması gerekmez)',
          src: ['ua-other'],
        },
        {
          id: 'name-change',
          text: 'Belgelerinizdeki ad soyad farklıysa: ad değişikliği belgesi',
          optional: true,
          src: ['ua-other'],
        },
        {
          id: 'tests-portfolio',
          text: 'Programa göre: TestAS, GMAT ya da GRE sonucu; sanat ve mimarlıkta portfolyo; seçmeli programlarda yetenek sınavı sonucu',
          optional: true,
          src: ['ua-other'],
        },
        {
          id: 'work-docs',
          text: 'Staj ya da iş deneyimi belgeleri (varsa, Almanca ya da İngilizce dışındaysa yeminli çeviriyle)',
          optional: true,
          src: ['ua-other'],
        },
      ],
    },
    {
      id: 'submit',
      title: 'Başvuruyu gönderme',
      icon: 'send',
      items: [
        {
          id: 'deadlines',
          text: 'Üniversitenin son başvuru tarihini kendi sayfasından kontrol edin',
          note: 'DAAD genel çerçeve olarak kış dönemi için mayıs başından 15 Temmuz’a, yaz dönemi için aralık başından 15 Ocak’a kadar olan pencereyi verir; üniversitelerin kendi tarihleri farklı olabilir.',
          src: ['daad-app'],
        },
        {
          id: 'payments',
          text: 'Ödeme taleplerini yalnızca uni-assist’in online portalı üzerinden yapın',
          note: 'uni-assist başka bir kanaldan ödeme talep etmez.',
          optional: true,
          src: ['ua-plan'],
        },
      ],
    },
    {
      id: 'visa',
      title: 'Kabulden sonra: vize ve kayıt',
      lead: 'Bu bölüm kabul mektubu geldikten sonra başlar.',
      icon: 'plane',
      items: [
        {
          id: 'visa-portal',
          text: 'Eğitim amaçlı ikamet vizesi için başvuruyu Alman Dışişleri Bakanlığı’nın konsolosluk hizmetleri portalı üzerinden yapın',
          note: 'Temsilciliğin sayfasına göre eğitim ve öğrenim yeri arama alanındaki vize işlemleri artık yalnızca bu portal üzerinden yapılıyor.',
          src: ['diplo-tr'],
        },
        {
          id: 'financing',
          text: 'Geçim masraflarının karşılandığını gösterin: bloke hesap (Sperrkonto) ya da Almanya’dan alınan taahhütname (Verpflichtungserklärung)',
          note: 'Alman Dışişleri Bakanlığı ayrıca ailenin gelir ve varlık durumunun açıklanmasını ve yıllık yenilenen banka teminatını kabul edilen yollar arasında sayar. Bloke hesap tutarı BAföG azami oranına göre belirlenir; güncel tutarı başvuracağınız temsilciliğin sayfasından öğrenin.',
          src: ['diplo-tr', 'aa-fin', 'aa-sperr'],
        },
        {
          id: 'scholarship',
          text: 'Burslu öğrenciyseniz: DAAD gibi tanınmış kuruluşların ya da Alman kamu fonlarının bursu finansman kanıtı yerine geçebilir',
          optional: true,
          src: ['aa-fin'],
        },
        {
          id: 'enrol-docs',
          text: 'Kayıt (Immatrikulation) için: vizeli pasaportunuz ya da oturma izniniz, kabul mektubunuz ve Almanya’da yasal sağlık sigortanız olduğunu gösteren belge',
          note: 'Kayıt işlemleri üniversiteden üniversiteye değişir, uluslararası ofisinize sorun.',
          src: ['daad-enrol'],
        },
      ],
    },
  ],
  sources: [
    {
      id: 'ua-plan',
      name: 'uni-assist, başvurunuzu planlayın',
      url: 'https://www.uni-assist.de/en/how-to-apply/plan-your-application/',
      accessed: '2026-11-04',
    },
    {
      id: 'ua-std',
      name: 'uni-assist, standart başvuru usulü',
      url: 'https://www.uni-assist.de/en/how-to-apply/plan-your-application/standard-procedure/',
      accessed: '2026-11-04',
    },
    {
      id: 'ua-cert',
      name: 'uni-assist, eğitim belgeleri ve çeviriler',
      url: 'https://www.uni-assist.de/en/how-to-apply/plan-your-application/educational-certificates-translations/',
      accessed: '2026-11-04',
    },
    {
      id: 'ua-lang',
      name: 'uni-assist, dil belgeleri',
      url: 'https://www.uni-assist.de/en/how-to-apply/plan-your-application/language-certificates/',
      accessed: '2026-11-04',
    },
    {
      id: 'ua-other',
      name: 'uni-assist, diğer belgeler',
      url: 'https://www.uni-assist.de/en/how-to-apply/plan-your-application/other-documents/',
      accessed: '2026-11-04',
    },
    {
      id: 'ua-tr',
      name: 'uni-assist, ülke bilgisi: Türkiye',
      url: 'https://www.uni-assist.de/en/tools/info-country-by-country/details-country/country/tr/',
      accessed: '2026-11-04',
    },
    {
      id: 'daad-req',
      name: 'DAAD, Almanya’da öğrenim için gereksinimler',
      url: 'https://www.daad.de/en/studying-in-germany/requirements/overview/',
      accessed: '2026-11-04',
    },
    {
      id: 'daad-app',
      name: 'DAAD, başvuru süreci',
      url: 'https://www.daad.de/en/studying-in-germany/requirements/application-process/',
      accessed: '2026-11-04',
    },
    {
      id: 'daad-enrol',
      name: 'DAAD, üniversiteye kayıt',
      url: 'https://www.daad.de/en/studying-in-germany/requirements/enrolling/',
      accessed: '2026-11-04',
    },
    {
      id: 'diplo-tr',
      name: 'Almanya Dışişleri Bakanlığı, Türkiye temsilcilikleri: Eğitim amaçlı ikametler',
      url: 'https://tuerkei.diplo.de/tr-tr/service/05-visaeinreise/2728636-2728636',
      accessed: '2026-11-04',
    },
    {
      id: 'aa-fin',
      name: 'Almanya Dışişleri Bakanlığı, öğrenci vizesinde finansman kanıtı',
      url: 'https://www.auswaertiges-amt.de/de/service/fragenkatalog-node/08-finanzierung-606220',
      accessed: '2026-11-04',
    },
    {
      id: 'aa-sperr',
      name: 'Almanya Dışişleri Bakanlığı, bloke hesap (Sperrkonto)',
      url: 'https://www.auswaertiges-amt.de/de/sperrkonto-375488',
      accessed: '2026-11-04',
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// Poland. Basis: study.gov.pl (the NAWA study portal), pages opened and read in raw HTML on 2026-11-04.
// Admission is decided by each university, so this list is deliberately general.
// ---------------------------------------------------------------------------------------------
export const polonya: Checklist = {
  country: 'polonya',
  title: 'Polonya’da üniversite başvurusu ve vize: belge listesi',
  lead:
    'Polonya’da kabul kararını her üniversite kendisi verir ve başvuru doğrudan üniversiteye yapılır. Aşağıdaki liste study.gov.pl’nin genel çerçevesidir, kesin belge listesi için başvuracağınız programın sayfasına bakın.',
  updated: '2026-11-04',
  reviewBy: '2027-02-01',
  disclaimer:
    'Bu liste bilgilendirme amaçlıdır; kabul ya da vize anlamına gelmez. Gereken belgeler üniversiteye ve konsolosluğa göre değişir, son karar onlardadır.',
  groups: [
    {
      id: 'admission',
      title: 'Üniversiteye başvuru',
      lead: 'Şartlar, tarihler ve belgeler üniversiteden üniversiteye ve programdan programa değişir.',
      icon: 'school',
      items: [
        {
          id: 'certificate-bachelor',
          text: 'Lisans ya da uzun dönem yüksek lisans için: lise diploması ya da yükseköğretime erişim sağlayan başka bir belge',
          levels: ['lisans'],
          src: ['pl-apply'],
        },
        {
          id: 'diploma-master',
          text: 'Yüksek lisans için: uygun bir yükseköğretim diploması',
          levels: ['yuksek-lisans'],
          src: ['pl-apply'],
        },
        {
          id: 'form',
          text: 'Üniversitenin başvuru formu',
          note: 'Başvuru doğrudan seçtiğiniz üniversiteye yapılır. Sonbahar dönemi için kayıtlar genellikle akademik yıl başlamadan önce yapılır, kesin tarihleri üniversite belirler.',
          optional: true,
          src: ['pl-apply'],
        },
        {
          id: 'translations',
          text: 'Eğitim belgelerinin çevirileri',
          optional: true,
          src: ['pl-apply'],
        },
        {
          id: 'language',
          text: 'Eğitim dilinde yeterlilik belgesi',
          note: 'Bazı yabancı adaylardan eğitim dilinde en az B2 düzeyi kanıtı istenebilir. Güncel şartı üniversitenizden öğrenin.',
          optional: true,
          src: ['pl-apply'],
        },
        {
          id: 'entrance-exam',
          text: 'Programa göre: giriş sınavı ya da yetenek testi sonucu',
          optional: true,
          src: ['pl-apply'],
        },
        {
          id: 'extra-docs',
          text: 'Programa göre: portfolyo, sağlık raporu ya da programa özel diğer belgeler',
          optional: true,
          src: ['pl-apply'],
        },
        {
          id: 'admission-letter',
          text: 'Kabul süreci tamamlanınca üniversiteden kabul onayı',
          note: 'Vize başvurusunda istenebilir.',
          src: ['pl-apply'],
        },
      ],
    },
    {
      id: 'visa',
      title: 'Vize başvurusu',
      lead: 'AB, AEA ve İsviçre vatandaşları genel olarak vize gerektirmez; diğer ülke vatandaşları vize gerekip gerekmediğini kontrol etmelidir.',
      icon: 'plane',
      items: [
        {
          id: 'consulate',
          text: 'Bulunduğunuz yerden sorumlu Polonya konsolosluğunu belirleyin ve sitesindeki talimatları izleyin',
          note: 'Gerekli belgelerin ayrıntısı konsolosluklara göre değişebilir. Çoğu durumda önceden randevu alınır.',
          src: ['pl-visa'],
        },
        {
          id: 'visa-form',
          text: 'Basılı ve imzalı vize başvuru formu',
          src: ['pl-visa'],
        },
        {
          id: 'passport',
          text: 'Pasaport (seyahat belgesi)',
          src: ['pl-visa'],
        },
        {
          id: 'biometric-photo',
          text: 'Biyometrik fotoğraf',
          src: ['pl-visa'],
        },
        {
          id: 'purpose',
          text: 'Kalış amacınızı gösteren belgeler (kabul onayı, eğitim ve dil belgeleri)',
          src: ['pl-visa', 'pl-apply'],
        },
        {
          id: 'funds',
          text: 'Yeterli geçim imkânı',
          src: ['pl-visa', 'pl-apply'],
        },
        {
          id: 'accommodation',
          text: 'Konaklama belgesi',
          src: ['pl-apply'],
        },
        {
          id: 'insurance',
          text: 'Sağlık sigortası',
          src: ['pl-visa', 'pl-apply'],
        },
        {
          id: 'visa-fee',
          text: 'Vize ücreti (başvuruyla birlikte ödenir)',
          note: 'Başvurunun incelenmesi, resmî sayfaya göre 15 güne kadar sürebilir. Erken başvurun, süre uzayabilir. D tipi ulusal vize en fazla bir yıl geçerlidir.',
          src: ['pl-visa'],
        },
      ],
    },
    {
      id: 'permit',
      title: 'Polonya’ya vardıktan sonra',
      icon: 'id-card',
      items: [
        {
          id: 'residence-permit',
          text: 'Vizeniz kalış süresini karşılamıyorsa: öğrenci amaçlı geçici oturma izni başvurusu',
          note: '27 Nisan 2026’dan itibaren başvuru elektronik olarak MOS portalından yapılıyor; üniversiteniz başvurunun bir bölümünü elektronik olarak onaylamak zorundadır. Resmî sayfada geçici oturma izni için damga harcı 340 PLN, kart ücreti standart olarak 100 PLN (uygun öğrencilerde 50 PLN) olarak veriliyor. İlk yıl öğrencisine izin genellikle 15 ay için verilir.',
          optional: true,
          src: ['pl-visa'],
        },
      ],
    },
  ],
  sources: [
    {
      id: 'pl-apply',
      name: 'study.gov.pl, Polonya’da öğrenime adım adım başlama',
      url: 'https://study.gov.pl/how-to-apply',
      accessed: '2026-11-04',
    },
    {
      id: 'pl-visa',
      name: 'study.gov.pl, vize ve başvuru',
      url: 'https://study.gov.pl/visa-application',
      accessed: '2026-11-04',
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// Hungary. Basis: the Stipendium Hungaricum (Tempus Public Foundation) application page, its country
// list and the official "Documents for all applicants" PDF of the 2026/27 call, opened 2026-11-04.
// Only the scholarship route is listed; direct university applications follow each university's list.
// ---------------------------------------------------------------------------------------------
export const macaristan: Checklist = {
  country: 'macaristan',
  title: 'Macaristan’da Stipendium Hungaricum bursu başvurusu: belge listesi',
  lead:
    'Bu liste Macaristan devlet bursu Stipendium Hungaricum içindir ve 2026/27 çağrısının resmî belge listesine dayanır. Burssuz, doğrudan üniversiteye yapılan başvurularda ilgili üniversitenin kendi listesi geçerlidir.',
  deadline: {
    text: '2026/27 çağrısında son başvuru 15 Ocak 2026, saat 14.00 (CET) idi. Yılda tek bir son tarih vardır ve süre uzatılmaz; sonraki çağrının tarihleri Tempus Public Foundation tarafından duyurulur.',
    src: ['sh-docs', 'sh-apply'],
  },
  updated: '2026-11-04',
  reviewBy: '2027-01-15',
  disclaimer:
    'Bu liste bilgilendirme amaçlıdır; burs ya da kabul anlamına gelmez. Belge şartları her çağrıda güncellenir, başvuru yapacağınız dönemin çağrı metni esastır.',
  groups: [
    {
      id: 'route',
      title: 'Başvuru yolu',
      icon: 'route',
      items: [
        {
          id: 'partner-country',
          text: 'Ülke olarak Türkiye’yi seçip size sunulan programları kontrol edin',
          note: 'Yalnızca Macaristan ile ülkeniz arasındaki iş birliği anlaşmasının desteklediği programlara başvurulabilir. Kesin liste çağrının eklerindedir.',
          src: ['sh-partners', 'sh-apply'],
        },
        {
          id: 'sending-partner',
          text: 'Ülkenizdeki sorumlu gönderen ortak ofisinin kendi şartlarını ve son tarihini öğrenin',
          note: 'Bu ofis kendi belgelerini ve tarihini ayrıca isteyebilir. Yalnızca aday gösterilen başvurular ilerler.',
          src: ['sh-apply'],
        },
        {
          id: 'online-system',
          text: 'Tempus Public Foundation’ın çevrimiçi başvuru sistemine kayıt olup başvurunuzu orada yapın',
          note: 'Bursa üniversiteye doğrudan başvurulamaz; belgeler sistemden üniversitelere iletilir. Başvuru ve kabul sınavlarına katılım ücretsizdir.',
          src: ['sh-apply'],
        },
      ],
    },
    {
      id: 'documents',
      title: 'Sisteme yüklenecek belgeler',
      lead: 'Tüm adaylar için geçerli olan 2026/27 çağrısı listesidir.',
      icon: 'file-text',
      items: [
        {
          id: 'form-photo',
          text: 'Çevrimiçi başvuru formu (İngilizce doldurulur) ve son 2 yıl içinde çekilmiş fotoğraf',
          src: ['sh-docs'],
        },
        {
          id: 'motivation',
          text: 'Motivasyon mektubu: en az 1 sayfa, Times New Roman 12 punto',
          note: 'Seçtiğiniz programın dilinde ya da Macarca yazılır.',
          src: ['sh-docs'],
        },
        {
          id: 'language-proof',
          text: 'Dil yeterlilik belgesinin aslının taraması ve çevirisi',
          note: 'Asgari seviyeyi ev sahibi kurum belirler. Önceki eğitiminizi programın dilinde yaptıysanız, eğitim dilinin aynı olduğunu gösteren belge yüklenebilir.',
          src: ['sh-docs'],
        },
        {
          id: 'secondary-certificate',
          text: 'Lise diplomasının (ya da eşdeğerinin) aslının taraması ve çevirisi',
          levels: ['lisans'],
          src: ['sh-docs'],
        },
        {
          id: 'bachelor-certificate',
          text: 'Yüksek lisans (tam zamanlı) için: lisans diplomasının (ya da eşdeğerinin) aslının taraması ve çevirisi',
          levels: ['yuksek-lisans'],
          src: ['sh-docs'],
        },
        {
          id: 'transcript',
          text: 'Önceki eğitimde tamamlanan tüm dönem ya da yılları gösteren transkript ve çevirisi',
          note: 'Çeviri yalnızca belge, programın dilinde ya da Macarca değilse eklenir.',
          src: ['sh-docs'],
        },
        {
          id: 'passport-scan',
          text: 'Pasaportun kişisel bilgi ve fotoğraf sayfasının taraması',
          note: 'Pasaportunuz yoksa ulusal kimlik kartının hem bilgi hem fotoğraf bulunan sayfası yüklenir.',
          src: ['sh-docs'],
        },
        {
          id: 'statement',
          text: 'Başvuru Beyanı’nı (Statement for Application) çevrimiçi sistemde kabul edin',
          note: 'Beyan yalnızca sistemde onaylanır; imzalı tarama yüklenmez.',
          src: ['sh-docs'],
        },
        {
          id: 'art-docs',
          text: 'Sanat programlarına başvuruyorsanız: ayrı sanat belgesi listesindeki ek belgeler',
          optional: true,
          src: ['sh-apply'],
        },
      ],
    },
    {
      id: 'after',
      title: 'Burs kazanırsanız',
      icon: 'stethoscope',
      items: [
        {
          id: 'medical',
          text: 'Zorunlu şablonla doktorun düzenleyip imzaladığı sağlık raporu',
          note: 'Yalnızca burs kazananlar için gerekir. Sisteme yüklenmez; Macaristan’a getirilir ve zorunlu sağlık muayenesinde sunulur. 2026/27 çağrısında raporun tarihi 1 Kasım 2025’ten eski olamaz.',
          src: ['sh-docs'],
        },
      ],
    },
  ],
  sources: [
    {
      id: 'sh-apply',
      name: 'Stipendium Hungaricum, burs başvurusu ve sık sorulan sorular',
      url: 'https://stipendiumhungaricum.hu/apply/',
      accessed: '2026-11-04',
    },
    {
      id: 'sh-docs',
      name: 'Stipendium Hungaricum, tüm adaylar için belgeler (2026/27 çağrısı)',
      url: 'https://stipendiumhungaricum.hu/wp-content/uploads/2025/10/document-for-applicants-ba-ma-otm_26.pdf',
      accessed: '2026-11-04',
    },
    {
      id: 'sh-partners',
      name: 'Stipendium Hungaricum, gönderen ortak ülkeler ve sunulan programlar',
      url: 'https://stipendiumhungaricum.hu/partners/',
      accessed: '2026-11-04',
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// Czechia. Basis: the Study in Czechia guide (studyin.gov.cz): "How to apply" and "Visas and permits",
// read in raw HTML on 2026-11-04. There is no central application, so the list stays general.
// ---------------------------------------------------------------------------------------------
export const cekya: Checklist = {
  country: 'cekya',
  title: 'Çekya’da üniversite başvurusu ve vize: belge listesi',
  lead:
    'Çekya’da tüm üniversiteler için tek bir merkezî başvuru yoktur; her üniversite kendi sistemini kullanır. Liste Study in Czechia rehberinin genel çerçevesidir, kesin belgeler için üniversitenin başvuru sistemini izleyin.',
  updated: '2026-11-04',
  reviewBy: '2027-02-01',
  disclaimer:
    'Bu liste bilgilendirme amaçlıdır; kabul ya da vize anlamına gelmez. Gereken belgeler üniversiteye, programa ve konsolosluğa göre değişir; son karar onlardadır.',
  groups: [
    {
      id: 'before',
      title: 'Başvurudan önce',
      icon: 'list-checks',
      items: [
        {
          id: 'recognition',
          text: 'Önceki eğitimin Çekya’da tanınması (denklik)',
          note: 'Lisans ve uzun dönem yüksek lisans için lise, devam yüksek lisansı için lisans eğitimi tanınır. İki yol vardır: ilgili Çekya makamı üzerinden nostrifikasyon ya da üniversite sunuyorsa başvuru sürecinde tanıma. Başvuru sürecindeki tanıma genellikle yalnızca o üniversite ya da fakülte için geçerlidir; genel nostrifikasyon daha kapsamlıdır ama daha uzun sürebilir.',
          src: ['cz-apply'],
        },
        {
          id: 'deadline',
          text: 'Üniversitenin son başvuru tarihini kendi sayfasından kontrol edin',
          note: 'Eylül başlangıçlı programların birçoğunda başvurular genelde Şubat ile Nisan arasında kapanır, sonuçlar çoğunlukla Haziran sonuna kadar duyurulur.',
          src: ['cz-apply'],
        },
        {
          id: 'official-docs-early',
          text: 'Resmî belgeleri erkenden hazırlamaya başlayın',
          note: 'Bazı belgelerin resmî onaylı, çevrilmiş ya da legalize edilmiş olması gerekebilir ve bu iş zaman alır.',
          src: ['cz-apply'],
        },
      ],
    },
    {
      id: 'documents',
      title: 'Başvuru belgeleri',
      lead: 'Hangilerinin istendiği üniversiteye, programa ve eğitim düzeyine göre değişir; başvuru sistemindeki talimat esastır.',
      icon: 'file-text',
      items: [
        {
          id: 'form',
          text: 'Doldurulmuş başvuru formu',
          src: ['cz-apply'],
        },
        {
          id: 'fee',
          text: 'Başvuru ücreti ödeme belgesi',
          note: 'Çoğu üniversite başvuru ücreti alır. Tutarı üniversite belirler; genel olarak birkaç yüz Çek kronundan yaklaşık 1.000 CZK’ye kadardır. Birden fazla programa yaptığınız her başvuru ayrı ayrı sunulur ve ödenir.',
          src: ['cz-apply'],
        },
        {
          id: 'diploma',
          text: 'Önceki eğitimden diploma ya da mezuniyet belgesi',
          src: ['cz-apply'],
        },
        {
          id: 'transcript',
          text: 'Transkript',
          src: ['cz-apply'],
        },
        {
          id: 'recognition-doc',
          text: 'Gerekiyorsa önceki eğitimin tanındığını gösteren belge',
          optional: true,
          src: ['cz-apply'],
        },
        {
          id: 'language',
          text: 'Dil belgesi',
          note: 'İngilizce programlarda genellikle İngilizce yeterliliği, Çekçe programlarda Çekçe bilginiz istenebilir. Seviyeyi ve kabul edilen belgeleri üniversite belirler.',
          src: ['cz-apply'],
        },
        {
          id: 'passport-copy',
          text: 'Pasaport ya da kimlik fotokopisi',
          src: ['cz-apply'],
        },
        {
          id: 'cv',
          text: 'Özgeçmiş (CV)',
          optional: true,
          src: ['cz-apply'],
        },
        {
          id: 'motivation',
          text: 'Motivasyon mektubu',
          optional: true,
          src: ['cz-apply'],
        },
        {
          id: 'reference',
          text: 'Tavsiye mektubu',
          optional: true,
          src: ['cz-apply'],
        },
        {
          id: 'portfolio',
          text: 'Portfolyo (özellikle sanat ve yaratıcı programlarda)',
          optional: true,
          src: ['cz-apply'],
        },
        {
          id: 'exam',
          text: 'Programa göre: giriş sınavı, mülakat, portfolyo değerlendirmesi ya da yetenek sınavı',
          optional: true,
          src: ['cz-apply'],
        },
      ],
    },
    {
      id: 'visa',
      title: 'Kabulden sonra: uzun dönem vize ya da oturma izni',
      lead: 'Tam dereceli bir programa kayıt olacaksanız 90 günden uzun kalış için uzun dönem vize ya da öğrenim amaçlı uzun dönem oturma izni gerekir.',
      icon: 'plane',
      items: [
        {
          id: 'embassy',
          text: 'Üniversiteden kabul mektubunu alır almaz bağlı olduğunuz Çekya büyükelçiliği ya da konsolosluğunda başvurun ve randevu alın',
          note: 'Resmî işlem süresi genellikle 60 güne kadardır; erken başlayın. Kesin liste başvuru türüne, ülkenize ve başvurduğunuz temsilciliğe göre değişir.',
          src: ['cz-visa'],
        },
        {
          id: 'visa-form',
          text: 'Doldurulmuş başvuru formu',
          src: ['cz-visa'],
        },
        {
          id: 'visa-passport',
          text: 'Geçerli pasaport ve yakın tarihli pasaport fotoğrafı',
          src: ['cz-visa'],
        },
        {
          id: 'acceptance',
          text: 'Üniversiteden kabul mektubu (kalış amacını kanıtlar)',
          src: ['cz-visa'],
        },
        {
          id: 'accommodation',
          text: 'Konaklama belgesi (nerede kalacağınızı gösteren teyit)',
          src: ['cz-visa'],
        },
        {
          id: 'funds',
          text: 'Geçim imkânı belgesi: banka hesap dökümü ya da burs onayı',
          src: ['cz-visa'],
        },
        {
          id: 'insurance',
          text: 'Geçerli uluslararası sağlık sigortası',
          src: ['cz-visa'],
        },
        {
          id: 'criminal-record',
          text: 'Gerekiyorsa sabıka kaydı belgesi',
          optional: true,
          src: ['cz-visa'],
        },
        {
          id: 'formalities',
          text: 'Belgelerin biçim şartlarını kontrol edin: asıl ya da onaylı suret, yakın tarihli olma, onaylı Çekçe çeviri',
          src: ['cz-visa'],
        },
        {
          id: 'facilitation',
          text: 'Üniversiteniz sizi “Student Facilitation Programme” (Režim Student) için aday gösterebilir',
          note: 'Seçili ülkelerden gelen öğrencilere hızlandırılmış randevu sağlayan bir programdır, kendiniz başvuramazsınız. Türkiye’nin kapsamda olup olmadığını üniversiteden öğrenin.',
          optional: true,
          src: ['cz-visa'],
        },
      ],
    },
  ],
  sources: [
    {
      id: 'cz-apply',
      name: 'Study in Czechia, nasıl başvurulur',
      url: 'https://studyin.gov.cz/plan-your-studies/how-to-apply',
      accessed: '2026-11-04',
    },
    {
      id: 'cz-visa',
      name: 'Study in Czechia, vize ve oturma izni',
      url: 'https://studyin.gov.cz/get-ready-for-czechia/visas-and-permits',
      accessed: '2026-11-04',
    },
  ],
};

export const checklists = { italya, almanya, polonya, macaristan, cekya } satisfies Partial<Record<ChecklistCountry, Checklist>>;
