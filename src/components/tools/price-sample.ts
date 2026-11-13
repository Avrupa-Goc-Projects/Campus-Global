// SAMPLE price matrix for the preview (decision D5): invented round numbers so the calculator can
// be reviewed before the client's real matrix exists (Q4, gap key `price-matrix`). These are NOT
// prices of any school. The preview labels the tool "ÖRNEK VERİ"; a production build never uses
// this file (PriceCalculator.astro shows nothing from it when isProd).
import type { PriceRow } from './price-math';

const base = {
  fxPolicy: 'Örnek veri: gerçek kur politikası değildir.',
  validFrom: '2026-01-01',
  validUntil: '2026-12-31',
  source: 'Örnek veri: gerçek fiyat değildir.',
} as const;

const stays = [
  { type: 'Aile yanı', perWeek: 200 },
  { type: 'Öğrenci evi', perWeek: 250 },
];
const fees = [{ name: 'Kayıt ücreti', amount: 100 }];

export const SAMPLE_PRICE_MATRIX: PriceRow[] = [
  { ...base, country: 'malta', city: 'St. Julian’s', school: 'Örnek Okul A', course: 'Genel İngilizce (20 ders)', weeksMin: 1, weeksMax: 24, pricePerWeek: 200, currency: 'EUR', accommodation: stays, extraFees: fees },
  { ...base, country: 'malta', city: 'St. Julian’s', school: 'Örnek Okul B', course: 'Genel İngilizce (20 ders)', weeksMin: 2, weeksMax: 24, pricePerWeek: 180, currency: 'EUR', accommodation: stays, extraFees: fees },
  { ...base, country: 'malta', city: 'St. Julian’s', school: 'Örnek Okul A', course: 'Yoğun İngilizce (30 ders)', weeksMin: 1, weeksMax: 24, pricePerWeek: 280, currency: 'EUR', accommodation: stays, extraFees: fees },
  { ...base, country: 'ingiltere', city: 'Londra', school: 'Örnek Okul C', course: 'Genel İngilizce (20 ders)', weeksMin: 1, weeksMax: 36, pricePerWeek: 300, currency: 'GBP', accommodation: [{ type: 'Aile yanı', perWeek: 280 }], extraFees: [{ name: 'Kayıt ücreti', amount: 120 }] },
  { ...base, country: 'ingiltere', city: 'Londra', school: 'Örnek Okul C', course: 'Yoğun İngilizce (30 ders)', weeksMin: 1, weeksMax: 36, pricePerWeek: 380, currency: 'GBP', accommodation: [{ type: 'Aile yanı', perWeek: 280 }], extraFees: [{ name: 'Kayıt ücreti', amount: 120 }] },
  { ...base, country: 'irlanda', city: 'Dublin', school: 'Örnek Okul D', course: 'Genel İngilizce (20 ders)', weeksMin: 2, weeksMax: 48, pricePerWeek: 220, currency: 'EUR', accommodation: [{ type: 'Aile yanı', perWeek: 230 }], extraFees: fees },
  { ...base, country: 'kanada', city: 'Toronto', school: 'Örnek Okul E', course: 'Genel İngilizce (20 ders)', weeksMin: 4, weeksMax: 48, pricePerWeek: 350, currency: 'CAD', accommodation: [{ type: 'Aile yanı', perWeek: 320 }], extraFees: [{ name: 'Kayıt ücreti', amount: 150 }] },
];
