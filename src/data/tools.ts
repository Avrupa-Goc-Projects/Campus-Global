// What each tool asks for and gives back, in the visitor's words (user 2026-11-05: "everyone should
// understand every tool and what to do"). One source for the /araclar/ guide cards (ToolGuide.astro)
// and the step strip on each tool page (ToolSteps.astro). `private: true` only where the tool's own
// code shows the result before any personal data (EligibilityCheck, nc-calc, budget-calc, PriceCalculator);
// the YKS robot shows first results freely and asks name and phone for the full list. Times are rough estimates, shown as "yaklaşık".
import type { IconName } from '@/data/icons';

export interface ToolInfo {
  path: string;
  /** The question the visitor arrives with. */
  q: string;
  icon: IconName;
  need: string;
  get: string;
  minutes: number;
  private: boolean;
  /** Note under the privacy line, when the tool asks for something to finish. */
  ask?: string;
  /** One plain sentence: what you do, what you get (the /araclar/ guide row). */
  sentence: string;
  /** The tool's real first step in miniature: its own question and first options (or the NC example). */
  preview: { label: string; options: string[]; more?: number } | { nc: true };
  /** Guide tile look: its topic doodle (public/illu) and a soft tint of a Campus Global logo colour. */
  art: { illu: 'wt' | 'tip' | 'lise' | 'uni' | 'dil'; tone: 'mint' | 'coral' | 'teal' | 'rose' };
}

export const tools: ToolInfo[] = [
  { path: '/araclar/uygunluk-kontrolu/', q: 'Hangi ülke bana uyar?', icon: 'compass', need: 'Eğitim durumun, alanın, dil seviyen ve bütçen: altı kısa soru', get: 'Profiline uyan ülkeler', minutes: 2, private: true, sentence: 'Eğitim durumunu, alanını, dil seviyeni ve bütçeni seç; sana uyan ülkeleri gör.', preview: { label: 'Eğitim durumunuz nedir?', options: ['Lise okuyorum', 'Lise mezunuyum (YKS’ye girdim)', 'Lisans okuyorum'], more: 4 }, art: { illu: 'wt', tone: 'mint' } },
  { path: '/araclar/nc-hesaplama/', q: 'Notum Almanya’da kaç eder?', icon: 'target', need: 'Diplomandaki en yüksek not, geçme notu ve kendi ortalaman', get: 'Alman notun (1,0 en iyi, 4,0 geçer)', minutes: 1, private: true, sentence: 'Diplomandaki en yüksek notu, geçme notunu ve ortalamanı yaz; Alman notunu gör.', preview: { nc: true }, art: { illu: 'tip', tone: 'coral' } },
  { path: '/araclar/yks-ile-almanya-tercih-robotu/', q: 'YKS puanımla Almanya’da hangi bölüm?', icon: 'graduation-cap', need: 'YKS puanın, sınav yılın ve puan türün', get: 'Almanya’da bakabileceğin bölüm ve üniversiteler', minutes: 2, private: false, ask: 'Tam liste için ad ve telefon', sentence: 'YKS puanını, sınav yılını ve puan türünü gir; Almanya’da bakabileceğin bölüm ve üniversiteleri gör.', preview: { label: 'Puan türü', options: ['SAY', 'EA', 'SÖZ', 'DİL'] }, art: { illu: 'lise', tone: 'teal' } },
  { path: '/araclar/butce-hesaplama/', q: 'Okumak bana kaça mal olur?', icon: 'wallet', need: 'Ülke, program süresi ve bildiğin giderler', get: 'Yıllık ve toplam bütçen, kalem kalem', minutes: 5, private: true, sentence: 'Ülkeni ve program süreni seç, bildiğin giderleri yaz; yıllık ve toplam bütçeni kalem kalem gör.', preview: { label: 'Ülke', options: ['İtalya', 'Almanya', 'Polonya'], more: 4 }, art: { illu: 'uni', tone: 'rose' } },
  { path: '/araclar/dil-okulu-fiyat-hesaplama/', q: 'Dil okulu haftası ne tutar?', icon: 'languages', need: 'Ülke, okul, ders yoğunluğu, hafta sayısı ve konaklama', get: 'Tahmini toplam fiyat', minutes: 1, private: true, sentence: 'Ülkeyi, okulu, ders yoğunluğunu, hafta sayısını ve konaklamayı seç; tahmini toplam fiyatı gör.', preview: { label: 'Ülke', options: ['Malta', 'İngiltere', 'İrlanda', 'Kanada'] }, art: { illu: 'dil', tone: 'mint' } },
];

export const toolByPath = (path: string): ToolInfo | undefined => tools.find((t) => t.path === path);

/** Where to start, by the visitor's situation (ToolGuide chips). */
export const startHints = [
  { id: 'country', label: 'Henüz ülke seçmedim', paths: ['/araclar/uygunluk-kontrolu/', '/araclar/butce-hesaplama/'] },
  { id: 'germany', label: 'Almanya’yı düşünüyorum', paths: ['/araclar/nc-hesaplama/', '/araclar/yks-ile-almanya-tercih-robotu/'] },
  { id: 'lang', label: 'Dil okulu planlıyorum', paths: ['/araclar/dil-okulu-fiyat-hesaplama/'] },
];
