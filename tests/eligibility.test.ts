// Eligibility check (R066), 2026-11-04 update: country priority order, no job or residence claims,
// the UK Graduate Route line, the Poland / Hungary / Czechia language notes, and the review flag.
import { describe, expect, it } from 'vitest';
import {
  BACHELOR, ELIGIBILITY_REVIEWED, MASTER, PRIORITY_NAMES, COUNTRY_ORDER, associateCallouts, countryOrder, emptyAnswers,
  evaluate, languageNote, type Answers, type EligibilityResult,
} from '@/data/uniMatch';
import { COUNTRY_PRIORITY } from '@/data/countryPriority';
import { resultHtml } from '@/components/tools/eligibility-view';

const bachelorGraduate = (over: Partial<Answers>): Answers => ({
  ...emptyAnswers, education: 'lise_mezunu_yks_var', yks: 'yerlesti', gpa: 'high', dept: 'sayisal', lang: 'en', level: 'high', budget: '40_plus', ...over,
});
const names = (r: EligibilityResult) => (r.kind === 'list' ? r.countries.map((c) => c.name) : []);

/** Words that promise or describe work or residence. The tool is education only. */
const WORK_OR_RESIDENCE = /çalışma izni|çalışma hakkı|iş arama|iş bulma|işe başla|tam zamanlı|yarı zamanlı|\bOPT\b|\bCPT\b|PGWP|Search Year|oturum|göçmenlik|\bPR\b|Mavi Diploma|kariyer|maaşlı|staj|işsizlik/i;
/** The UK line may say that it is not a work promise. */
const withoutDisclaimer = (s: string) => s.replace('çalışma vaadi değildir', '');

describe('eligibility country order', () => {
  it('puts the priority countries first, in the register order', () => {
    expect(PRIORITY_NAMES).toEqual(['İtalya', 'Almanya', 'Polonya', 'Macaristan', 'Çekya', 'İngiltere', 'Amerika']);
    expect(PRIORITY_NAMES.length).toBe(COUNTRY_PRIORITY.length);
    expect(COUNTRY_ORDER.slice(0, 7)).toEqual(PRIORITY_NAMES);
  });

  it('keeps every country exactly once', () => {
    expect(new Set(COUNTRY_ORDER).size).toBe(COUNTRY_ORDER.length);
    expect([...COUNTRY_ORDER].sort()).toEqual(BACHELOR.map((b) => b.name).sort());
    expect([...COUNTRY_ORDER].sort()).toEqual(MASTER.map((m) => m.name).sort());
  });

  it('lets a language reorder only the countries outside the priority list', () => {
    for (const lang of ['en', 'de', 'it', 'none']) expect(countryOrder(lang).slice(0, 7)).toEqual(PRIORITY_NAMES);
    expect(countryOrder('fr')[7]).toBe('Fransa');
    expect(countryOrder('es')[7]).toBe('İspanya');
    expect(countryOrder('ru').slice(7, 9)).toEqual(['Rusya', 'Ukrayna']);
    for (const lang of ['en', 'de', 'fr', 'es', 'it', 'ru', 'other', 'none']) expect(countryOrder(lang)).toHaveLength(COUNTRY_ORDER.length);
  });

  it('sorts a result by priority', () => {
    const result = evaluate(bachelorGraduate({ education: 'lisans_mezunu', yks: '', lang: 'fr' }));
    const order = names(result);
    const rank = (n: string) => countryOrder('fr').indexOf(n);
    expect(order).toEqual([...order].sort((a, b) => rank(a) - rank(b)));
    expect(order.length).toBeGreaterThan(5);
  });

  it('gives priority countries an id and the others none', () => {
    const result = evaluate(bachelorGraduate({}));
    if (result.kind !== 'list') throw new Error('expected a list');
    for (const c of result.countries) expect(c.id).toBe(PRIORITY_NAMES.includes(c.name) ? c.id : '');
    expect(result.countries.find((c) => c.name === 'Çekya')?.id).toBe('cekya');
  });
});

describe('eligibility texts are education only', () => {
  it('has no job or residence wording in the 36 country texts', () => {
    for (const row of [...BACHELOR, ...MASTER]) {
      expect(withoutDisclaimer(row.desc), row.name).not.toMatch(WORK_OR_RESIDENCE);
    }
  });

  it('has no such wording in the language and associate notes either', () => {
    const langs = ['en', 'de', 'fr', 'es', 'it', 'ru', 'other', 'none'];
    for (const country of COUNTRY_ORDER) {
      for (const lang of langs) {
        for (const [sufficient, mid] of [[true, false], [false, true], [false, false]] as const) {
          expect(languageNote(country, lang, sufficient, mid), `${country}/${lang}`).not.toMatch(WORK_OR_RESIDENCE);
        }
      }
      for (const inProgress of [true, false]) {
        for (const c of associateCallouts(country, inProgress)) expect(c.text, country).not.toMatch(WORK_OR_RESIDENCE);
      }
    }
  });

  it('never presents conditional admission as a programme or a promise', () => {
    const all = COUNTRY_ORDER.flatMap((c) => ['de', 'en', 'none'].map((l) => languageNote(c, l, false, false))).join(' ');
    expect(all).not.toMatch(/Şartlı Kabul/);
    expect(all).not.toMatch(/garanti/i);
  });

  it('writes no em dash', () => {
    const all = [...BACHELOR, ...MASTER].map((r) => r.desc).join(' ');
    expect(all).not.toContain('—');
  });
});

describe('UK Graduate Route line (gov.uk, checked 2026-11-04)', () => {
  it('appears only on the two UK entries, as a dated information line', () => {
    const withGraduate = [...BACHELOR, ...MASTER].filter((r) => /Graduate/.test(r.desc));
    expect(withGraduate.map((r) => r.name)).toEqual(['İngiltere', 'İngiltere']);
    for (const r of withGraduate) {
      expect(r.desc).toContain('31 Aralık 2026');
      expect(r.desc).toContain('18 ay');
      expect(r.desc).toContain('gov.uk');
      expect(r.desc).toContain('çalışma vaadi değildir');
    }
  });
});

describe('Poland, Hungary and Czechia language notes', () => {
  it('Czechia: Czech-taught study is free, English fees vary, B2 Czech and a foundation year', () => {
    const en = languageNote('Çekya', 'en', true, false);
    expect(en).toContain('ücretsizdir');
    expect(en).toContain('ücreti üniversiteye göre değişir');
    expect(en).not.toContain('Eğitim ücretlidir');
    const none = languageNote('Çekya', 'none', false, false);
    expect(none).toContain('B2');
    expect(none).toContain('**hazırlık (foundation) programları**');
  });

  it('Poland: foreign-language programmes may carry tuition, with no free-study promise', () => {
    expect(languageNote('Polonya', 'en', true, false)).toContain('ücretli olabilir');
    expect(languageNote('Polonya', 'none', false, false)).toContain('ücret koşulunu');
    expect(languageNote('Polonya', 'en', true, false)).not.toMatch(/ücretsiz/);
  });

  it('Hungary: the scholarship is a check, not a promise', () => {
    const note = languageNote('Macaristan', 'en', true, false);
    expect(note).toContain('Stipendium Hungaricum');
    expect(note).toContain('kontrol edin');
    expect(languageNote('Macaristan', 'none', false, false)).toContain('teyit edin');
  });

  it('keeps all three countries in the result with an English B2 student', () => {
    const got = names(evaluate(bachelorGraduate({})));
    for (const n of ['Polonya', 'Macaristan', 'Çekya']) expect(got).toContain(n);
  });
});

describe('result markup', () => {
  it('links a priority country card to its page only when the page is in the map', () => {
    const result = evaluate(bachelorGraduate({}));
    const without = resultHtml(result);
    expect(without).not.toContain('sayfasına git');
    const withLinks = resultHtml(result, { cekya: '/universite/cekya/', italya: '/universite/italya/' });
    expect(withLinks).toContain('href="/universite/cekya/"');
    expect(withLinks).toContain('Çekya sayfasına git');
    expect(withLinks).not.toContain('href="/universite/polonya/"');
  });
});

describe('review flag', () => {
  it('stays false until an advisor signs the texts off (client Q10)', () => {
    expect(ELIGIBILITY_REVIEWED).toBe(false);
  });
});
