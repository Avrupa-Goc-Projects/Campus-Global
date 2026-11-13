// YKS robot engine (src/components/tools/yks-robot-math.ts): the port must sort exactly like Avrupa Göç's
// robot. The GOLDEN lists below were produced by running AG's own engine (app.html, sections 1-8, with
// the MyGermanUniversity snapshot applied) on the same inputs; any drift in data or sorting fails here.
// One deliberate change to AG's data: the chip 'İktisat / Ekonomi/ Maliye' is spelled
// 'İktisat / Ekonomi / Maliye' here (spacing fix in programs.ts, same position in the list).
import { describe, expect, it } from 'vitest';
import {
  buildTrIndex, calculateNc, checkScore, diversify, fieldHit, matchRobot, ncTableKey, ncText, robotCalcPayload,
  sortUnis, suggestedFields, toggleField, trKey, robotData,
} from '@/components/tools/yks-robot-math';
import { NC_TABLES, NC_TABLES_PLACEHOLDER } from '@/data/yks-robot/nc-tables';
import { PROGRAMS } from '@/data/yks-robot/programs';
import { UNIVERSITIES } from '@/data/yks-robot/universities';
import snapshot from '@/data/yks-robot/universities.json';
import { buildPayload } from '@/lib/lead/payload';
import { CALC_FORMS, FORM_KINDS } from '@/lib/lead/config';
import { FORM_KINDS as WORKER_FORM_KINDS, parseLead } from '../worker/lead';

const GOLDEN = {
  sayBtMuh: {
    q: { applied: ['BT', 'MUH'], type: 'SAY', score: '440', trApplied: null },
    tr: ['Bilgisayar Mühendisliği|SAY', 'Dijital Oyun Tasarımı|SAY', 'Elektrik-Elektronik Mühendisliği|SAY', 'Endüstriyel Tasarım|SAY', 'Fizik|SAY', 'Havacılık Sistemleri ve Uygulamalı Bilimler Programları|SAY', 'Havacılık ve Uzay Mühendisliği|SAY', 'İstatistik|SAY'],
    de: ['tu-muenchen', 'uni-bremen', 'fh-muenster', 'hs-bremen', 'uni-stuttgart', 'kit-karlsruhe', 'rwth-aachen', 'tu-berlin', 'tu-darmstadt', 'tu-bergakademie-freiberg', 'uni-erlangen-nuernberg', 'uni-siegen', 'hft-stuttgart', 'uni-paderborn', 'tu-hamburg'],
    lang: ['uni-bremen', 'uni-saarland', 'uni-paderborn', 'tu-dortmund', 'htwg-konstanz', 'uni-duisburg-essen', 'uni-wuppertal'],
  },
  eaEko: {
    q: { applied: ['EKO'], type: 'EA', score: '300', trApplied: null },
    tr: ['Bankacılık ve Finans|EA', 'Çalışma Ekonomisi ve Endüstri İlişkileri|EA', 'Ekonometri|EA', 'Hukuk|EA', 'İç Mimarlık ve Çevre Tasarım|EA', 'İktisat|EA', 'İktisat / Ekonomi / Maliye|EA', 'İşletme|EA'],
    de: ['uni-bremen', 'uni-frankfurt', 'tu-darmstadt', 'uni-koeln', 'hu-berlin', 'htwg-konstanz', 'uni-duisburg-essen', 'uni-wuppertal', 'uni-augsburg', 'hs-augsburg', 'th-ingolstadt', 'hs-heilbronn', 'hs-fulda', 'hs-fresenius', 'uni-mannheim'],
    lang: ['uni-bremen', 'htwg-konstanz', 'uni-duisburg-essen', 'uni-wuppertal', 'th-ingolstadt', 'hs-augsburg', 'tu-dortmund'],
  },
  any: {
    q: { applied: ['ANY'], type: 'SÖZ', score: '250', trApplied: null },
    tr: ['Coğrafya|SÖZ', 'Dijital Medya|SÖZ', 'Görsel İletişim Tasarımı|SÖZ', 'Görsel Sanatlar / Resim / Heykel|SÖZ', 'Grafik Tasarım|SÖZ', 'Halkbilimi|SÖZ', 'İlahiyat / Din Kültürü ve Ahlak Bilgisi Öğretmenliği|SÖZ', 'Okul Öncesi Öğretmenliği|SÖZ'],
    de: ['uni-heidelberg', 'tu-muenchen', 'lmu-muenchen', 'uni-bremen', 'uni-kiel', 'uni-weimar', 'dshs-koeln', 'fh-muenster', 'hs-bremen', 'hfk-bremen', 'udk-berlin', 'uni-goettingen', 'uni-frankfurt', 'rwth-aachen', 'tu-berlin'],
    lang: ['uni-heidelberg', 'uni-bremen', 'uni-goettingen', 'uni-saarland', 'uni-paderborn', 'tu-dortmund', 'htwg-konstanz'],
  },
  mimMed: {
    q: { applied: ['MIM', 'MED'], type: 'SAY', score: '380', trApplied: null },
    tr: ['Dijital Oyun Tasarımı|SAY', 'Mekatronik ve Endüstri Mühendisliği|SAY', 'Mimarlık|SAY', 'Şehir ve Bölge Planlama|SAY', 'Tüm Mühendislik bölümleri|SAY', 'Bilgisayar Mühendisliği|SAY', 'Elektrik-Elektronik Mühendisliği|SAY', 'Endüstriyel Tasarım|SAY'],
    de: ['hfk-bremen', 'udk-berlin', 'uni-weimar', 'tu-dresden', 'tu-berlin', 'hfbk-dresden', 'hft-stuttgart', 'htwg-konstanz', 'uni-hannover', 'hs-augsburg', 'hawk-hildesheim', 'hs-furtwangen', 'hs-muenchen', 'fh-aachen', 'hs-duesseldorf'],
    lang: ['htwg-konstanz', 'tu-dresden', 'hs-augsburg', 'hawk-hildesheim', 'uni-bremen', 'uni-saarland', 'uni-paderborn'],
  },
} as const;

describe('data port', () => {
  it('keeps every programme, university and the snapshot provenance', () => {
    expect(PROGRAMS).toHaveLength(61);
    expect(UNIVERSITIES).toHaveLength(99);
    const ids = new Set(UNIVERSITIES.map((u) => u.id));
    for (const p of PROGRAMS) for (const id of p.unis) expect(ids.has(id), `${p.id} -> ${id}`).toBe(true);
    expect(snapshot.source).toBe('MyGermanUniversity public JSON endpoints');
    expect(snapshot.fetchedAt).toBe('2026-08-02T10:36:46.451Z');
    for (const id of Object.keys(snapshot.universities)) expect(ids.has(id), id).toBe(true);
  });

  it('builds the Turkish department index like AG (no unlabelled rows, no SRC_BROKEN programme)', () => {
    const index = buildTrIndex();
    expect(index).toHaveLength(188);
    expect(index.every((d) => d.tur !== null)).toBe(true);
    expect(index.some((d) => d.opens.includes('psychologie'))).toBe(false);
  });
});

describe('YKS -> NC (placeholder table)', () => {
  it('interpolates AG line 180 -> 4,0 and 560 -> 1,0, clamps and rounds to one decimal', () => {
    expect(NC_TABLES.default.points).toEqual([[180, 4.0], [560, 1.0]]);
    const nc = (score: string) => calculateNc({ year: '2026', type: 'SAY', score });
    expect([nc('440'), nc('180'), nc('100'), nc('560'), nc('370')]).toEqual([1.9, 4, 4, 1, 2.5]);
    expect(nc('')).toBeNull();
    expect(ncText(1.9)).toBe('1,9');
    expect(ncText(null)).toBe('-');
  });

  it('looks up year:type, then type, then default, so a verified table needs no code change', () => {
    const tables = { default: NC_TABLES.default, SAY: { points: [[200, 4], [500, 1]] }, '2027:SAY': { points: [[300, 4], [400, 1]] } } as const;
    expect(ncTableKey('2027', 'SAY', tables)).toBe('2027:SAY');
    expect(ncTableKey('2026', 'SAY', tables)).toBe('SAY');
    expect(ncTableKey('2026', 'EA', tables)).toBe('default');
    expect(calculateNc({ year: '2027', type: 'SAY', score: '350' }, tables)).toBe(2.5);
  });

  it('validates the placement score as AG does (digits only, 6 chars, 100-560)', () => {
    expect(checkScore('99')).toMatchObject({ valid: false, bad: true });
    expect(checkScore('100')).toMatchObject({ valid: true, bad: false, value: 100 });
    expect(checkScore('560').valid).toBe(true);
    expect(checkScore('561')).toMatchObject({ valid: false, bad: true });
    expect(checkScore('4a4,0x')).toMatchObject({ digits: '440', valid: true });
    expect(checkScore('')).toMatchObject({ valid: false, bad: false });
  });
});

describe('field picking', () => {
  it('allows 3 fields at most; ANY clears the others and the others clear ANY', () => {
    expect(toggleField(['BT', 'MUH', 'EKO'], 'TB')).toEqual(['BT', 'MUH', 'EKO']);
    expect(toggleField(['BT', 'MUH'], 'BT')).toEqual(['MUH']);
    expect(toggleField(['BT', 'MUH'], 'ANY')).toEqual(['ANY']);
    expect(toggleField(['ANY'], 'ANY')).toEqual([]);
    expect(toggleField(['ANY'], 'SAG')).toEqual(['SAG']);
  });

  it('suggests the neighbours of the picked fields first, two at most, none when full', () => {
    expect(suggestedFields(['BT'])).toEqual(['MUH', 'MED']);
    expect(suggestedFields(['BT', 'MUH', 'EKO'])).toEqual([]);
    expect(suggestedFields(['ANY'])).toEqual([]);
  });

  it('scores 1 for an exact field, 0.5 for a neighbour, 0.6 without a pick', () => {
    expect(fieldHit(['BT'], ['BT'])).toBe(1);
    expect(fieldHit(['MED'], ['BT'])).toBe(0.5);
    expect(fieldHit(['HUK'], ['BT'])).toBe(0);
    expect(fieldHit(['HUK'], [])).toBe(0.6);
  });
});

describe('matching and sorting (same output as AG)', () => {
  for (const [name, g] of Object.entries(GOLDEN)) {
    it(`${name}: departments, universities and language rows`, () => {
      const m = matchRobot({ ...g.q, applied: [...g.q.applied] });
      expect(m.tr.map(trKey)).toEqual(g.tr);
      expect(m.de.map((u) => u.id)).toEqual(g.de);
      expect(m.lang.map((u) => u.id)).toEqual(g.lang);
    });
  }

  it('moves the universities that open a picked department to the top (Fizik|SAY: 7 hits)', () => {
    const m = matchRobot({ applied: ['BT', 'MUH'], type: 'SAY', score: '440', trApplied: 'Fizik|SAY' });
    expect(m.boostHits).toBe(7);
    expect(m.de.slice(0, 7).every((u) => m.boosted.has(u.id))).toBe(true);
    expect(m.de.map((u) => u.id).slice(0, 3)).toEqual(['tu-muenchen', 'uni-bremen', 'uni-stuttgart']);
  });

  it('never lists an unrelated university above one that fits the field', () => {
    const data = robotData();
    const scored = data.unis.map((u) => ({ item: u, f: fieldHit(u.fields, ['MED']), t: u.tier, s: 0 }));
    const sorted = sortUnis(scored);
    const firstMiss = sorted.findIndex((x) => x.f === 0);
    expect(sorted.slice(firstMiss).every((x) => x.f === 0)).toBe(true);
  });

  it('diversifies (4 per state, 8 per type) and fills up when the quota leaves room', () => {
    const list = Array.from({ length: 10 }, (_, i) => ({ id: i, state: 'BER', type: 'U' }));
    expect(diversify(list, 6, 4, 8).map((x) => x.id)).toEqual([0, 1, 2, 3, 4, 5]);
    const m = matchRobot({ applied: ['BT', 'MUH'], type: 'SAY', score: '440', trApplied: null });
    const perState = new Map<string, number>();
    for (const u of m.de) perState.set(u.state, (perState.get(u.state) ?? 0) + 1);
    expect(Math.max(...perState.values())).toBeLessThanOrEqual(4);
  });
});

describe('lead payload', () => {
  const state = { year: '2026', type: 'SAY', score: '440', nc: 1.9, picked: ['BT', 'MUH'] as const, applied: ['BT', 'MUH'] as const, trApplied: 'Fizik|SAY' };
  const m = matchRobot({ applied: ['BT', 'MUH'], type: 'SAY', score: '440', trApplied: 'Fizik|SAY' });

  it('carries the YKS inputs, the NC result, the fields, the filter and the shown lists', () => {
    const calc = robotCalcPayload({ ...state, picked: [...state.picked], applied: [...state.applied] }, m, { interestedUniversity: 'TU Berlin' });
    expect(calc).toMatchObject({
      tool: 'yks-robot',
      inputs: { yksYear: '2026', scoreType: 'SAY', yksScore: '440' },
      result: { nc: 1.9, ncText: '1,9', ncTable: 'default', ncTablePlaceholder: NC_TABLES_PLACEHOLDER },
      fields: { picked: ['BT', 'MUH'], applied: ['BT', 'MUH'] },
      filters: { trDepartment: 'Fizik' },
      requestType: 'list_unlock',
      interestedUniversity: 'TU Berlin',
    });
    expect((calc.shown as { universities: string[] }).universities).toHaveLength(15);
    expect(JSON.stringify(calc).length).toBeLessThan(8 * 1024);
  });

  it('is a yks-robot form with calc and the KVKK notice consent, accepted by the Worker', () => {
    expect(FORM_KINDS).toContain('yks-robot');
    expect(WORKER_FORM_KINDS).toContain('yks-robot');
    expect(CALC_FORMS).toContain('yks-robot');
    const calc = robotCalcPayload({ ...state, picked: [...state.picked], applied: [...state.applied] }, m);
    const payload = buildPayload({
      leadId: 'lead-yks-0001', form: 'yks-robot', placement: 'araclar/yks-ile-almanya-tercih-robotu#tercih-robotu',
      page: { path: '/araclar/yks-ile-almanya-tercih-robotu/', template: 'T10', title: 't' },
      fields: { name: 'Ayşe Yılmaz', phone: '+905321234567', program: 'universite', country: 'Almanya', who: 'student' },
      calc, attribution: { first: {}, last: {}, influencer_ref: null },
    });
    expect(payload.consent.kvkk_notice_accepted).toBe(true);
    expect(payload.calc).toEqual(calc);
    const parsed = parseLead(JSON.parse(JSON.stringify(payload)), 'json', { now: () => new Date('2026-11-05T10:00:00Z'), uuid: () => 'u-0000001' });
    expect(parsed.kind).toBe('ok');
    if (parsed.kind === 'ok') {
      expect(parsed.lead.form).toBe('yks-robot');
      expect(parsed.lead.calc).toMatchObject({ tool: 'yks-robot', result: { nc: 1.9 } });
    }
  });

  it('accepts the no-JS form POST of the gate (hidden kvkk=1, program, country, who)', () => {
    const body = new URLSearchParams({
      form: 'yks-robot', placement: 'araclar/yks-ile-almanya-tercih-robotu#tercih-robotu-nojs',
      page_path: '/araclar/yks-ile-almanya-tercih-robotu/', template: 'T10', lead_id: '', hp: '',
      kvkk: '1', program: 'universite', country: 'Almanya', who: 'student', name: 'Ayşe Yılmaz', phone: '0532 123 45 67',
    });
    const parsed = parseLead(body, 'form', { now: () => new Date('2026-11-05T10:00:00Z'), uuid: () => 'u-0000004' });
    expect(parsed.kind).toBe('ok');
    if (parsed.kind === 'ok') expect(parsed.lead.form).toBe('yks-robot');
    body.delete('kvkk');
    expect(parseLead(body, 'form', { now: () => new Date(), uuid: () => 'u-0000005' })).toMatchObject({ kind: 'invalid', fields: ['kvkk'] });
  });

  it('carries the gate step-2 answers as calc.profile', () => {
    const calc = robotCalcPayload({ ...state, picked: [...state.picked], applied: [...state.applied] }, m, {
      profile: { email: 'ayse@example.com', highSchoolType: 'Fen', englishLevel: 'B2' },
    });
    expect(calc.profile).toEqual({ email: 'ayse@example.com', highSchoolType: 'Fen', englishLevel: 'B2' });
    expect(robotCalcPayload({ ...state, picked: [], applied: [] }, m).profile).toBeNull();
  });

  it('still rejects a lead without the KVKK consent (validation not weakened)', () => {
    const body = { form: 'yks-robot', fields: { name: 'Ayşe Yılmaz', phone: '05321234567' }, consent: {}, hp: '' };
    const parsed = parseLead(body, 'json', { now: () => new Date(), uuid: () => 'u-0000002' });
    expect(parsed).toMatchObject({ kind: 'invalid', fields: ['kvkk'] });
    const other = parseLead({ ...body, form: 'lead' }, 'json', { now: () => new Date(), uuid: () => 'u-0000003' });
    expect(other).toMatchObject({ kind: 'invalid', fields: ['kvkk'] });
  });
});
