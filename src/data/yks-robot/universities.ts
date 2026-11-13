// German universities of the YKS robot (port of AG's UNIS, generated from the AG app source).
// tier 1-5 is AG's prestige scale (1 highest). badges are public facts (Exzellenzstrategie, TU9, U15).
// fee: free = no tuition for a bachelor at a state university, bw = Baden-Württemberg fees for non-EU
// students, tum = TU München fees, private = private institution. lang: in-university German course or
// conditional admission option (verified by AG in 2026-08). The MyGermanUniversity snapshot
// (universities.json) adds ranking tags and counts at runtime, see withSnapshot() in yks-robot-math.ts.
import type { FieldKey } from './fields';

export type UniType = 'U' | 'TU' | 'FH' | 'KH';
export type FeeKind = 'free' | 'bw' | 'tum' | 'private';
export type LangType = 'FREE_INTERNAL' | 'PAID_INTERNAL' | 'EXTERNAL_COURSE';

export interface UniLang {
  type: LangType;
  level: string;
  fee: number | null;
  feeNote: string;
  dates: readonly string[];
  verified: string;
}

export interface University {
  id: string;
  name: string;
  city: string;
  state: string;
  type: UniType;
  tier: number;
  badges: readonly string[];
  fields: readonly Exclude<FieldKey, 'ANY'>[];
  fee: FeeKind;
  lang: UniLang | null;
}

export const UNIVERSITIES: readonly University[] = [
  // tier 1
  { id: 'charite-berlin', name: 'Charité - Universitätsmedizin Berlin', city: 'Berlin', state: 'BER', type: 'U', tier: 1, badges: ['exzellenz'], fields: ['SAG', 'TB'], fee: 'free', lang: null },
  { id: 'fu-berlin', name: 'Freie Universität Berlin', city: 'Berlin', state: 'BER', type: 'U', tier: 1, badges: ['u15', 'exzellenz'], fields: ['PSI', 'DIL', 'TB'], fee: 'free', lang: null },
  { id: 'uni-frankfurt', name: 'Goethe-Universität Frankfurt am Main', city: 'Frankfurt am Main', state: 'HE', type: 'U', tier: 1, badges: ['u15'], fields: ['HUK', 'EKO'], fee: 'free', lang: null },
  { id: 'hu-berlin', name: 'Humboldt-Universität zu Berlin', city: 'Berlin', state: 'BER', type: 'U', tier: 1, badges: ['u15', 'exzellenz'], fields: ['TB', 'PSI', 'EKO', 'DIL'], fee: 'free', lang: null },
  { id: 'kit-karlsruhe', name: 'KIT Karlsruhe', city: 'Karlsruhe', state: 'BW', type: 'TU', tier: 1, badges: ['tu9', 'exzellenz'], fields: ['MUH', 'TB'], fee: 'bw', lang: null },
  { id: 'uni-hannover', name: 'Leibniz Universität Hannover', city: 'Hannover', state: 'NDS', type: 'U', tier: 1, badges: ['tu9'], fields: ['MIM', 'MUH'], fee: 'free', lang: null },
  { id: 'lmu-muenchen', name: 'LMU München', city: 'München', state: 'BAY', type: 'U', tier: 1, badges: ['u15', 'exzellenz'], fields: ['TB', 'HUK', 'PSI', 'DIL'], fee: 'free', lang: null },
  { id: 'rwth-aachen', name: 'RWTH Aachen', city: 'Aachen', state: 'NRW', type: 'TU', tier: 1, badges: ['tu9', 'exzellenz'], fields: ['MUH', 'TB'], fee: 'free', lang: null },
  { id: 'tu-berlin', name: 'TU Berlin', city: 'Berlin', state: 'BER', type: 'TU', tier: 1, badges: ['tu9', 'exzellenz'], fields: ['MUH', 'MIM', 'BT'], fee: 'free', lang: null },
  { id: 'tu-braunschweig', name: 'TU Braunschweig', city: 'Braunschweig', state: 'NDS', type: 'TU', tier: 1, badges: ['tu9'], fields: ['BT', 'MUH'], fee: 'free', lang: null },
  { id: 'tu-darmstadt', name: 'TU Darmstadt', city: 'Darmstadt', state: 'HE', type: 'TU', tier: 1, badges: ['tu9'], fields: ['EKO', 'MUH', 'BT'], fee: 'free', lang: null },
  { id: 'tu-dresden', name: 'TU Dresden', city: 'Dresden', state: 'SAX', type: 'TU', tier: 1, badges: ['tu9', 'exzellenz'], fields: ['TB', 'PSI', 'HUK', 'MIM'], fee: 'free', lang: { type: 'FREE_INTERNAL', level: 'B1', fee: 0, feeNote: '', dates: [], verified: '2026-08' } },
  { id: 'tu-muenchen', name: 'TU München', city: 'München', state: 'BAY', type: 'TU', tier: 1, badges: ['tu9', 'exzellenz'], fields: ['MUH', 'BT', 'TB'], fee: 'tum', lang: null },
  { id: 'uni-bonn', name: 'Universität Bonn', city: 'Bonn', state: 'NRW', type: 'U', tier: 1, badges: ['u15', 'exzellenz'], fields: ['TB', 'SAG'], fee: 'free', lang: { type: 'PAID_INTERNAL', level: 'B1', fee: 500, feeNote: 'kur başına', dates: [], verified: '2026-08' } },
  { id: 'uni-freiburg', name: 'Universität Freiburg', city: 'Freiburg', state: 'BW', type: 'U', tier: 1, badges: ['u15'], fields: ['TB', 'SAG', 'DIL'], fee: 'bw', lang: null },
  { id: 'uni-goettingen', name: 'Universität Göttingen', city: 'Göttingen', state: 'NDS', type: 'U', tier: 1, badges: ['u15'], fields: ['TB', 'DIL'], fee: 'free', lang: { type: 'EXTERNAL_COURSE', level: 'A0', fee: null, feeNote: '', dates: [], verified: '2026-08' } },
  { id: 'uni-hamburg', name: 'Universität Hamburg', city: 'Hamburg', state: 'HH', type: 'U', tier: 1, badges: ['u15', 'exzellenz'], fields: ['TB', 'PSI', 'EGT', 'SAG'], fee: 'free', lang: null },
  { id: 'uni-heidelberg', name: 'Universität Heidelberg', city: 'Heidelberg', state: 'BW', type: 'U', tier: 1, badges: ['u15', 'exzellenz'], fields: ['TB', 'PSI', 'SAG', 'DIL'], fee: 'bw', lang: { type: 'PAID_INTERNAL', level: 'A0', fee: 1330, feeNote: 'kur başına', dates: [], verified: '2026-08' } },
  { id: 'uni-koeln', name: 'Universität Köln', city: 'Köln', state: 'NRW', type: 'U', tier: 1, badges: ['u15'], fields: ['EKO', 'DIL'], fee: 'free', lang: null },
  { id: 'uni-konstanz', name: 'Universität Konstanz', city: 'Konstanz', state: 'BW', type: 'U', tier: 1, badges: ['exzellenz'], fields: ['DIL', 'TB'], fee: 'bw', lang: null },
  { id: 'uni-leipzig', name: 'Universität Leipzig', city: 'Leipzig', state: 'SAX', type: 'U', tier: 1, badges: ['u15'], fields: ['TB', 'PSI', 'SAG', 'DIL'], fee: 'free', lang: null },
  { id: 'uni-stuttgart', name: 'Universität Stuttgart', city: 'Stuttgart', state: 'BW', type: 'U', tier: 1, badges: ['tu9'], fields: ['MUH', 'TB'], fee: 'bw', lang: { type: 'PAID_INTERNAL', level: 'A2', fee: 1500, feeNote: 'kur başına', dates: [], verified: '2026-08' } },
  { id: 'uni-tuebingen', name: 'Universität Tübingen', city: 'Tübingen', state: 'BW', type: 'U', tier: 1, badges: ['u15', 'exzellenz'], fields: ['PSI', 'DIL'], fee: 'bw', lang: null },
  // tier 2
  { id: 'uni-wuppertal', name: 'Bergische Universität Wuppertal', city: 'Wuppertal', state: 'NRW', type: 'U', tier: 2, badges: [], fields: ['MUH', 'EKO'], fee: 'free', lang: { type: 'PAID_INTERNAL', level: 'A0', fee: 500, feeNote: 'kur başına', dates: ['Yaz dönemi başvurusu: 1 Aralık - 15 Ocak', 'Kış dönemi başvurusu: 15 Temmuz\'a kadar'], verified: '2026-08' } },
  { id: 'uni-erlangen-nuernberg', name: 'Friedrich-Alexander-Universität Erlangen-Nürnberg', city: 'Erlangen', state: 'BAY', type: 'U', tier: 2, badges: [], fields: ['TB', 'MUH'], fee: 'free', lang: { type: 'FREE_INTERNAL', level: 'A2', fee: 0, feeNote: '', dates: [], verified: '2026-08' } },
  { id: 'uni-giessen', name: 'Justus-Liebig-Universität Gießen', city: 'Gießen', state: 'HE', type: 'U', tier: 2, badges: [], fields: ['SAG', 'TB'], fee: 'free', lang: { type: 'PAID_INTERNAL', level: 'A0', fee: 1000, feeNote: 'kur başına', dates: [], verified: '2026-08' } },
  { id: 'tu-bergakademie-freiberg', name: 'TU Bergakademie Freiberg', city: 'Freiberg', state: 'SAX', type: 'TU', tier: 2, badges: [], fields: ['MUH', 'TB'], fee: 'free', lang: null },
  { id: 'tu-brandenburg', name: 'TU Brandenburg', city: 'Cottbus', state: 'BRA', type: 'TU', tier: 2, badges: [], fields: ['MUH', 'TB'], fee: 'free', lang: { type: 'FREE_INTERNAL', level: 'A0', fee: 0, feeNote: '', dates: [], verified: '2026-08' } },
  { id: 'tu-clausthal', name: 'TU Clausthal', city: 'Clausthal-Zellerfeld', state: 'NDS', type: 'TU', tier: 2, badges: [], fields: ['MUH', 'TB'], fee: 'free', lang: null },
  { id: 'tu-dortmund', name: 'TU Dortmund', city: 'Dortmund', state: 'NRW', type: 'TU', tier: 2, badges: [], fields: ['BT', 'MUH', 'TB'], fee: 'free', lang: { type: 'EXTERNAL_COURSE', level: 'A0', fee: null, feeNote: '', dates: [], verified: '2026-08' } },
  { id: 'tu-hamburg', name: 'TU Hamburg', city: 'Hamburg', state: 'HH', type: 'TU', tier: 2, badges: [], fields: ['MUH', 'BT'], fee: 'free', lang: null },
  { id: 'tu-ilmenau', name: 'TU Ilmenau', city: 'Ilmenau', state: 'THU', type: 'TU', tier: 2, badges: [], fields: ['MUH', 'BT'], fee: 'free', lang: null },
  { id: 'uni-bielefeld', name: 'Universität Bielefeld', city: 'Bielefeld', state: 'NRW', type: 'U', tier: 2, badges: [], fields: ['EGT', 'PSI', 'SAG'], fee: 'free', lang: { type: 'PAID_INTERNAL', level: 'B1', fee: 500, feeNote: 'kur başına', dates: [], verified: '2026-08' } },
  { id: 'uni-bremen', name: 'Universität Bremen', city: 'Bremen', state: 'HB', type: 'U', tier: 2, badges: [], fields: ['BT', 'MUH', 'PSI', 'EKO', 'SAG', 'DIL'], fee: 'free', lang: { type: 'EXTERNAL_COURSE', level: 'A0', fee: null, feeNote: '', dates: ['Yıl boyu başvuru'], verified: '2026-08' } },
  { id: 'uni-saarland', name: 'Universität des Saarlandes', city: 'Saarbrücken', state: 'SL', type: 'U', tier: 2, badges: [], fields: ['DIL', 'MUH'], fee: 'free', lang: { type: 'FREE_INTERNAL', level: 'A0', fee: 0, feeNote: '', dates: [], verified: '2026-08' } },
  { id: 'uni-duisburg-essen', name: 'Universität Duisburg-Essen', city: 'Duisburg-Essen', state: 'NRW', type: 'U', tier: 2, badges: [], fields: ['BT', 'MUH', 'PSI', 'EKO', 'DIL'], fee: 'free', lang: { type: 'EXTERNAL_COURSE', level: 'A0', fee: null, feeNote: '', dates: [], verified: '2026-08' } },
  { id: 'uni-kassel', name: 'Universität Kassel', city: 'Kassel', state: 'HE', type: 'U', tier: 2, badges: [], fields: ['MUH', 'BT'], fee: 'free', lang: { type: 'EXTERNAL_COURSE', level: 'A0', fee: null, feeNote: '', dates: [], verified: '2026-08' } },
  { id: 'uni-kiel', name: 'Universität Kiel', city: 'Kiel', state: 'SH', type: 'U', tier: 2, badges: [], fields: ['TB', 'SAG'], fee: 'free', lang: { type: 'PAID_INTERNAL', level: 'B1', fee: 400, feeNote: 'kur başına', dates: [], verified: '2026-08' } },
  { id: 'uni-mannheim', name: 'Universität Mannheim', city: 'Mannheim', state: 'BW', type: 'U', tier: 2, badges: [], fields: ['EKO', 'BT', 'TB'], fee: 'bw', lang: null },
  { id: 'uni-marburg', name: 'Universität Marburg', city: 'Marburg', state: 'HE', type: 'U', tier: 2, badges: [], fields: ['SAG', 'TB'], fee: 'free', lang: { type: 'PAID_INTERNAL', level: 'A0', fee: 1500, feeNote: 'kur başına', dates: [], verified: '2026-08' } },
  { id: 'uni-oldenburg', name: 'Universität Oldenburg', city: 'Oldenburg', state: 'NDS', type: 'U', tier: 2, badges: [], fields: ['DIL', 'TB'], fee: 'free', lang: { type: 'FREE_INTERNAL', level: 'A2', fee: 0, feeNote: '', dates: [], verified: '2026-08' } },
  { id: 'uni-paderborn', name: 'Universität Paderborn', city: 'Paderborn', state: 'NRW', type: 'U', tier: 2, badges: [], fields: ['MUH', 'DIL'], fee: 'free', lang: { type: 'PAID_INTERNAL', level: 'A0', fee: 500, feeNote: '3 aylık bir kur için', dates: ['Kış dönemi: 1 Mart - 31 Mayıs', 'Yaz dönemi: 1 Eylül - 30 Kasım'], verified: '2026-08' } },
  { id: 'uni-potsdam', name: 'Universität Potsdam', city: 'Potsdam', state: 'BRA', type: 'U', tier: 2, badges: [], fields: ['EGT', 'SAG'], fee: 'free', lang: null },
  { id: 'uni-regensburg', name: 'Universität Regensburg', city: 'Regensburg', state: 'BAY', type: 'U', tier: 2, badges: [], fields: ['DIL', 'TB'], fee: 'free', lang: { type: 'PAID_INTERNAL', level: 'B1', fee: 530, feeNote: 'kur başına', dates: [], verified: '2026-08' } },
  { id: 'uni-siegen', name: 'Universität Siegen', city: 'Siegen', state: 'NRW', type: 'U', tier: 2, badges: [], fields: ['MUH', 'BT'], fee: 'free', lang: { type: 'PAID_INTERNAL', level: 'A2', fee: 500, feeNote: 'kur başına', dates: [], verified: '2026-08' } },
  { id: 'uni-ulm', name: 'Universität Ulm', city: 'Ulm', state: 'BW', type: 'U', tier: 2, badges: [], fields: ['BT', 'TB', 'SAG'], fee: 'bw', lang: { type: 'FREE_INTERNAL', level: 'A2', fee: 0, feeNote: '', dates: [], verified: '2026-08' } },
  // tier 3
  { id: 'uni-weimar', name: 'Bauhaus-Universität Weimar', city: 'Weimar', state: 'THU', type: 'U', tier: 3, badges: [], fields: ['MIM', 'MED'], fee: 'free', lang: null },
  { id: 'dshs-koeln', name: 'Deutsche Sporthochschule Köln', city: 'Köln', state: 'NRW', type: 'U', tier: 3, badges: [], fields: ['SAG', 'EGT'], fee: 'free', lang: null },
  { id: 'uni-lueneburg', name: 'Leuphana Universität Lüneburg', city: 'Lüneburg', state: 'NDS', type: 'U', tier: 3, badges: [], fields: ['MUH', 'TB'], fee: 'free', lang: null },
  { id: 'uni-augsburg', name: 'Universität Augsburg', city: 'Augsburg', state: 'BAY', type: 'U', tier: 3, badges: [], fields: ['EKO', 'DIL'], fee: 'free', lang: null },
  { id: 'uni-bamberg', name: 'Universität Bamberg', city: 'Bamberg', state: 'BAY', type: 'U', tier: 3, badges: [], fields: ['DIL', 'EGT'], fee: 'free', lang: { type: 'PAID_INTERNAL', level: 'B1', fee: 500, feeNote: 'kur başına', dates: [], verified: '2026-08' } },
  { id: 'uni-erfurt', name: 'Universität Erfurt', city: 'Erfurt', state: 'THU', type: 'U', tier: 3, badges: [], fields: ['HUK', 'PSI'], fee: 'free', lang: null },
  // tier 4
  { id: 'eh-berlin', name: 'Evangelische Hochschule Berlin', city: 'Berlin', state: 'BER', type: 'FH', tier: 4, badges: [], fields: ['SAG', 'PSI'], fee: 'free', lang: null },
  { id: 'eh-ludwigsburg', name: 'Evangelische Hochschule Ludwigsburg', city: 'Ludwigsburg', state: 'BW', type: 'FH', tier: 4, badges: [], fields: ['SAG', 'PSI'], fee: 'bw', lang: null },
  { id: 'fh-muenster', name: 'Fachhochschule Münster', city: 'Münster', state: 'NRW', type: 'FH', tier: 4, badges: [], fields: ['SAG', 'BT'], fee: 'free', lang: null },
  { id: 'ffl-essen', name: 'FFL Essen', city: 'Essen', state: 'NRW', type: 'FH', tier: 4, badges: [], fields: ['MUH', 'TB'], fee: 'private', lang: null },
  { id: 'fh-aachen', name: 'FH Aachen', city: 'Aachen', state: 'NRW', type: 'FH', tier: 4, badges: [], fields: ['MUH', 'MIM'], fee: 'free', lang: null },
  { id: 'fh-dortmund', name: 'FH Dortmund', city: 'Dortmund', state: 'NRW', type: 'FH', tier: 4, badges: [], fields: ['BT', 'MUH'], fee: 'free', lang: { type: 'EXTERNAL_COURSE', level: 'A0', fee: null, feeNote: '', dates: [], verified: '2026-08' } },
  { id: 'haw-hamburg', name: 'HAW Hamburg', city: 'Hamburg', state: 'HH', type: 'FH', tier: 4, badges: [], fields: ['BT', 'MUH'], fee: 'free', lang: null },
  { id: 'hawk-hildesheim', name: 'HAWK Hildesheim', city: 'Hildesheim', state: 'NDS', type: 'FH', tier: 4, badges: [], fields: ['MIM', 'SAG'], fee: 'free', lang: { type: 'PAID_INTERNAL', level: 'B1', fee: 800, feeNote: 'kur başına', dates: [], verified: '2026-08' } },
  { id: 'hs-albstadt-sigmaringen', name: 'Hochschule Albstadt-Sigmaringen', city: 'Albstadt', state: 'BW', type: 'FH', tier: 4, badges: [], fields: ['SAG', 'BT'], fee: 'bw', lang: null },
  { id: 'hs-anhalt', name: 'Hochschule Anhalt', city: 'Köthen', state: 'SAA', type: 'FH', tier: 4, badges: [], fields: ['SAG', 'MUH'], fee: 'free', lang: null },
  { id: 'hs-augsburg', name: 'Hochschule Augsburg', city: 'Augsburg', state: 'BAY', type: 'FH', tier: 4, badges: [], fields: ['EKO', 'MUH', 'MIM'], fee: 'free', lang: { type: 'PAID_INTERNAL', level: 'B1', fee: 800, feeNote: 'kur başına', dates: [], verified: '2026-08' } },
  { id: 'hs-bremen', name: 'Hochschule Bremen', city: 'Bremen', state: 'HB', type: 'FH', tier: 4, badges: [], fields: ['MUH', 'SAG'], fee: 'free', lang: null },
  { id: 'hs-duesseldorf', name: 'Hochschule Düsseldorf', city: 'Düsseldorf', state: 'NRW', type: 'FH', tier: 4, badges: [], fields: ['PSI', 'MIM'], fee: 'free', lang: null },
  { id: 'hs-fulda', name: 'Hochschule Fulda', city: 'Fulda', state: 'HE', type: 'FH', tier: 4, badges: [], fields: ['SAG', 'EKO'], fee: 'free', lang: null },
  { id: 'hs-gesundheit-bochum', name: 'Hochschule für Gesundheit (Bochum)', city: 'Bochum', state: 'NRW', type: 'FH', tier: 4, badges: [], fields: ['SAG', 'PSI'], fee: 'free', lang: null },
  { id: 'hft-stuttgart', name: 'Hochschule für Technik Stuttgart', city: 'Stuttgart', state: 'BW', type: 'FH', tier: 4, badges: [], fields: ['MIM', 'MUH'], fee: 'bw', lang: null },
  { id: 'hs-furtwangen', name: 'Hochschule Furtwangen', city: 'Furtwangen', state: 'BW', type: 'FH', tier: 4, badges: [], fields: ['BT', 'MED'], fee: 'bw', lang: null },
  { id: 'hs-heilbronn', name: 'Hochschule Heilbronn', city: 'Heilbronn', state: 'BW', type: 'FH', tier: 4, badges: [], fields: ['MUH', 'EKO'], fee: 'bw', lang: null },
  { id: 'hs-karlsruhe', name: 'Hochschule Karlsruhe (HKA)', city: 'Karlsruhe', state: 'BW', type: 'FH', tier: 4, badges: [], fields: ['MUH', 'BT'], fee: 'bw', lang: null },
  { id: 'hs-kempten', name: 'Hochschule Kempten', city: 'Kempten', state: 'BAY', type: 'FH', tier: 4, badges: [], fields: ['MUH', 'BT'], fee: 'free', lang: null },
  { id: 'hs-mannheim', name: 'Hochschule Mannheim', city: 'Mannheim', state: 'BW', type: 'FH', tier: 4, badges: [], fields: ['MUH', 'BT'], fee: 'bw', lang: null },
  { id: 'hs-muenchen', name: 'Hochschule München', city: 'München', state: 'BAY', type: 'FH', tier: 4, badges: [], fields: ['MUH', 'PSI', 'MIM'], fee: 'free', lang: null },
  { id: 'hs-rosenheim', name: 'Hochschule Rosenheim', city: 'Rosenheim', state: 'BAY', type: 'FH', tier: 4, badges: [], fields: ['MIM', 'MUH'], fee: 'free', lang: null },
  { id: 'hs-trier', name: 'Hochschule Trier', city: 'Trier', state: 'RLP', type: 'FH', tier: 4, badges: [], fields: ['MUH', 'TB'], fee: 'free', lang: null },
  { id: 'htwg-konstanz', name: 'HTWG Konstanz', city: 'Konstanz', state: 'BW', type: 'FH', tier: 4, badges: [], fields: ['MUH', 'EKO', 'MIM'], fee: 'bw', lang: { type: 'EXTERNAL_COURSE', level: 'A0', fee: null, feeNote: '', dates: [], verified: '2026-08' } },
  { id: 'kisd-koeln', name: 'Köln Uluslararası Tasarım Okulu (KISD)', city: 'Köln', state: 'NRW', type: 'FH', tier: 4, badges: [], fields: ['MIM', 'MED'], fee: 'free', lang: null },
  { id: 'th-deggendorf', name: 'TH Deggendorf', city: 'Deggendorf', state: 'BAY', type: 'FH', tier: 4, badges: [], fields: ['MUH', 'BT'], fee: 'free', lang: { type: 'FREE_INTERNAL', level: 'A2', fee: 0, feeNote: '', dates: [], verified: '2026-08' } },
  { id: 'th-ingolstadt', name: 'TH Ingolstadt', city: 'Ingolstadt', state: 'BAY', type: 'FH', tier: 4, badges: [], fields: ['EKO', 'MUH'], fee: 'free', lang: { type: 'PAID_INTERNAL', level: 'A0', fee: 500, feeNote: 'kur başına', dates: [], verified: '2026-08' } },
  { id: 'th-koeln', name: 'TH Köln', city: 'Köln', state: 'NRW', type: 'FH', tier: 4, badges: [], fields: ['MUH', 'BT'], fee: 'free', lang: { type: 'FREE_INTERNAL', level: 'A2', fee: 0, feeNote: '', dates: [], verified: '2026-08' } },
  { id: 'th-nuernberg', name: 'TH Nürnberg', city: 'Nürnberg', state: 'BAY', type: 'FH', tier: 4, badges: [], fields: ['MUH', 'BT'], fee: 'free', lang: { type: 'PAID_INTERNAL', level: 'B1', fee: 850, feeNote: 'kur başına', dates: [], verified: '2026-08' } },
  { id: 'tu-wildau', name: 'TU Wildau', city: 'Wildau', state: 'BRA', type: 'FH', tier: 4, badges: [], fields: ['MUH', 'BT'], fee: 'free', lang: null },
  { id: 'westfaelische-hs', name: 'Westfälische Hochschule', city: 'Gelsenkirchen', state: 'NRW', type: 'FH', tier: 4, badges: [], fields: ['MUH', 'BT'], fee: 'free', lang: { type: 'FREE_INTERNAL', level: 'B1', fee: 0, feeNote: '', dates: [], verified: '2026-08' } },
  // tier 5
  { id: 'burg-giebichenstein-halle', name: 'Burg Giebichenstein Kunsthochschule Halle', city: 'Halle (Saale)', state: 'SAA', type: 'KH', tier: 5, badges: [], fields: ['MIM', 'MED'], fee: 'free', lang: null },
  { id: 'efa-bremen', name: 'European Flight Academy', city: 'Bremen', state: 'HB', type: 'FH', tier: 5, badges: [], fields: ['MUH', 'TB'], fee: 'private', lang: null },
  { id: 'folkwang-essen', name: 'Folkwang Universität der Künste', city: 'Essen', state: 'NRW', type: 'KH', tier: 5, badges: [], fields: ['MIM', 'MED'], fee: 'free', lang: null },
  { id: 'hfbk-dresden', name: 'HfBK Dresden', city: 'Dresden', state: 'SAX', type: 'KH', tier: 5, badges: [], fields: ['MIM', 'MED'], fee: 'free', lang: null },
  { id: 'hfg-karlsruhe', name: 'HfG Karlsruhe', city: 'Karlsruhe', state: 'BW', type: 'KH', tier: 5, badges: [], fields: ['MIM', 'MED'], fee: 'bw', lang: null },
  { id: 'hs-fresenius', name: 'Hochschule Fresenius', city: 'Idstein', state: 'HE', type: 'FH', tier: 5, badges: [], fields: ['SAG', 'EKO'], fee: 'private', lang: null },
  { id: 'hfbk-hamburg', name: 'Hochschule für Bildende Künste Hamburg (HFBK)', city: 'Hamburg', state: 'HH', type: 'KH', tier: 5, badges: [], fields: ['MIM', 'MED'], fee: 'free', lang: null },
  { id: 'hfg-schwaebisch-gmuend', name: 'Hochschule für Gestaltung Schwäbisch Gmünd', city: 'Schwäbisch Gmünd', state: 'BW', type: 'KH', tier: 5, badges: [], fields: ['MIM', 'MED'], fee: 'bw', lang: null },
  { id: 'hgb-leipzig', name: 'Hochschule für Grafik und Buchkunst Leipzig', city: 'Leipzig', state: 'SAX', type: 'KH', tier: 5, badges: [], fields: ['MIM', 'MED'], fee: 'free', lang: null },
  { id: 'hfk-bremen', name: 'Hochschule für Künste Bremen', city: 'Bremen', state: 'HB', type: 'KH', tier: 5, badges: [], fields: ['MIM', 'MED'], fee: 'free', lang: null },
  { id: 'kh-berlin-weissensee', name: 'Kunsthochschule Berlin-Weißensee', city: 'Berlin', state: 'BER', type: 'KH', tier: 5, badges: [], fields: ['MIM', 'MED'], fee: 'free', lang: null },
  { id: 'srh-gera', name: 'SRH Hochschule für Gesundheit Gera', city: 'Gera', state: 'THU', type: 'FH', tier: 5, badges: [], fields: ['SAG', 'PSI'], fee: 'private', lang: null },
  { id: 'abk-stuttgart', name: 'Staatliche Akademie der Bildenden Künste Stuttgart', city: 'Stuttgart', state: 'BW', type: 'KH', tier: 5, badges: [], fields: ['MIM', 'MED'], fee: 'bw', lang: null },
  { id: 'udk-berlin', name: 'Universität der Künste Berlin', city: 'Berlin', state: 'BER', type: 'KH', tier: 5, badges: [], fields: ['MIM', 'MED'], fee: 'free', lang: null },
  { id: 'uni-witten-herdecke', name: 'Universität Witten/Herdecke', city: 'Witten', state: 'NRW', type: 'U', tier: 5, badges: [], fields: ['SAG', 'PSI'], fee: 'private', lang: null },
];
