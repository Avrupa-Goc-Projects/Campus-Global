// Target fields of the YKS robot (port of AG's FIELDS and FIELD_NEAR). The visitor picks up to
// MAX_FIELDS of them; ANY ("Henüz karar vermedim") clears the others. Labels and hints are user copy.

export type FieldKey = 'BT' | 'MUH' | 'EKO' | 'TB' | 'SAG' | 'PSI' | 'HUK' | 'MIM' | 'MED' | 'DIL' | 'EGT' | 'ANY';

export interface Field {
  key: FieldKey;
  /** Short code shown in the card badge. */
  code: string;
  label: string;
  /** German programme examples. */
  hint: string;
}

export const FIELDS: readonly Field[] = [
  { key: 'BT', code: 'BİL', label: 'Bilgisayar ve Teknoloji', hint: 'Informatik, Data Science' },
  { key: 'MUH', code: 'MÜH', label: 'Mühendislik', hint: 'Maschinenbau, Bauwesen' },
  { key: 'EKO', code: 'EKO', label: 'İşletme ve Ekonomi', hint: 'BWL, VWL' },
  { key: 'TB', code: 'FEN', label: 'Temel Bilimler', hint: 'Physik, Chemie, Biologie' },
  { key: 'SAG', code: 'SAĞ', label: 'Sağlık ve Yaşam Bilimleri', hint: 'Medizin, Pflege, Public Health' },
  { key: 'PSI', code: 'PSİ', label: 'Psikoloji ve Sosyal', hint: 'Psychologie, Soziologie' },
  { key: 'HUK', code: 'HUK', label: 'Hukuk ve Siyaset', hint: 'Jura, Politikwissenschaft' },
  { key: 'MIM', code: 'MİM', label: 'Mimarlık ve Tasarım', hint: 'Architektur, Design' },
  { key: 'MED', code: 'MED', label: 'İletişim ve Medya', hint: 'Visuelle Kommunikation' },
  { key: 'DIL', code: 'DİL', label: 'Dil, Edebiyat ve Kültür', hint: 'Germanistik, Linguistik' },
  { key: 'EGT', code: 'EĞT', label: 'Eğitim ve Öğretmenlik', hint: 'Lehramt, Pädagogik' },
  { key: 'ANY', code: '?', label: 'Henüz karar vermedim', hint: 'Tüm alanları göster' },
];

/** Field relations: without an exact match, a neighbouring field scores half. */
export const FIELD_NEAR: Readonly<Record<Exclude<FieldKey, 'ANY'>, readonly FieldKey[]>> = {
  BT: ['MUH', 'MED'],
  MUH: ['BT', 'TB'],
  EKO: ['HUK', 'BT'],
  TB: ['MUH', 'SAG'],
  SAG: ['TB', 'PSI'],
  PSI: ['HUK', 'EGT'],
  HUK: ['PSI', 'EKO'],
  MIM: ['MED', 'MUH'],
  MED: ['MIM', 'BT'],
  DIL: ['EGT', 'PSI'],
  EGT: ['PSI', 'DIL'],
};

/** AG's maxFields default: the visitor picks 2-3 fields, never more than this. */
export const MAX_FIELDS = 3;

export function fieldLabel(key: string): string {
  return FIELDS.find((f) => f.key === key)?.label ?? 'Lisans programları';
}

export function isFieldKey(value: unknown): value is FieldKey {
  return FIELDS.some((f) => f.key === value);
}
