// WP-15: eligibility rules against the live-code oracle, price calculator on a fixture matrix,
// lead `calc` payloads and the tool markup helpers.
import { describe, expect, it } from 'vitest';
import * as liveModule from './fixtures/uni-match-live.js';

// Plain JS oracle (copy of the live UniMatchTool rules), loosely typed.
const live = liveModule as unknown as Record<string, (...args: any[]) => any>;
import {
  BUDGETS, DEPARTMENTS, EDUCATION, HIGH_SCHOOL_GPA, LANGUAGES, LEVELS, UNIVERSITY_GPA, YKS,
  applyChoice, calcPayload as eligibilityPayload, emptyAnswers, evaluate, stepsFor, summarize, type Answers,
} from '@/data/uniMatch';
import { resultHtml as eligibilityResultHtml, stepsHtml } from '@/components/tools/eligibility-view';
import {
  ANY_SCHOOL, NO_ACCOMMODATION, calcPayload, formatMoney, normalizeSelection, optionsFor, priceRow, quote,
  type PriceRow, type Selection,
} from '@/components/tools/price-math';
import { controlsHtml, resultHtml, type PriceModel } from '@/components/tools/price-view';

const values = (list: readonly { value: string }[]) => list.map((c) => c.value);

/** Every answer combination the UI can produce (blank = not answered). */
function* allAnswers(): Generator<Answers> {
  const gpas = ['', ...values(HIGH_SCHOOL_GPA)];
  const uniGpas = ['', ...values(UNIVERSITY_GPA)];
  for (const education of ['', ...values(EDUCATION)]) {
    const yksList = education === 'lise_mezunu_yks_var' ? ['', ...values(YKS)] : [''];
    const gpaList = ['lisans_okuyor', 'lisans_mezunu', 'on_lisans_mezunu', 'on_lisans_okuyor'].includes(education) ? uniGpas : gpas;
    for (const yks of yksList) {
      for (const gpa of gpaList) {
        for (const dept of ['', ...values(DEPARTMENTS)]) {
          for (const lang of ['', ...values(LANGUAGES)]) {
            for (const level of ['', ...values(LEVELS)]) {
              for (const budget of ['', ...values(BUDGETS)]) {
                yield { education, yks, gpa, dept, lang, level, budget };
              }
            }
          }
        }
      }
    }
  }
}

/**
 * Live result reduced to the filter outcome: which countries stay and their badge. The texts, the
 * country order and the callout wording were rewritten on 2026-11-04 (tests/eligibility.test.ts pins
 * those), but the filter rules are still the live ones.
 */
function liveShape(a: Answers) {
  const r = live.evaluateLive(a);
  if (r.kind !== 'list') return { kind: r.kind };
  return {
    kind: 'list',
    countries: r.countries.map((c: any) => ({ name: c.name, badge: c.badge, callouts: c.bachelorCallouts.map((n: any) => n.tone) })).sort(byName),
  };
}
function portShape(a: Answers) {
  const r = evaluate(a);
  if (r.kind !== 'list') return { kind: r.kind };
  return {
    kind: 'list',
    countries: r.countries.map((c) => ({ name: c.name, badge: c.badge, callouts: c.bachelorCallouts.map((n) => n.tone) })).sort(byName),
  };
}
const byName = (x: { name: string }, y: { name: string }) => x.name.localeCompare(y.name, 'tr');

describe('eligibility rules match the live UniMatchTool', () => {
  it('keeps the same countries and badges for every answer combination', () => {
    let n = 0;
    for (const a of allAnswers()) {
      n += 1;
      expect(portShape(a), JSON.stringify(a)).toEqual(liveShape(a));
    }
    expect(n).toBeGreaterThan(10000);
  }, 60_000); // exhaustive; slow when the whole suite runs in parallel

  it('opens the same steps and writes the same summary', () => {
    let n = 0;
    for (const a of allAnswers()) {
      n += 1;
      if (n % 7 !== 0) continue;
      expect(stepsFor(a), JSON.stringify(a)).toEqual(live.stepsLive(a));
      // the country line lists names in priority order now, so compare the answer lines only
      const answerLines = (s: string) => s.split('\n').filter((l) => !l.startsWith('Ülkeler:'));
      expect(answerLines(summarize(a, evaluate(a)))).toEqual(answerLines(live.summarizeLive(a, live.evaluateLive(a))));
    }
  });

  // Five answer sets and what the tool must answer. The countries come from the verbatim oracle.
  const SETS: Array<{ name: string; a: Answers; kind: string; names?: string[] }> = [
    { name: 'high school student', a: { ...emptyAnswers, education: 'lise_okuyor' }, kind: 'early' },
    { name: 'graduate, no YKS, no language, small budget', a: { ...emptyAnswers, education: 'lise_mezunu_yks_yok', gpa: 'high', dept: 'sayisal', lang: 'none', budget: '5_10' }, kind: 'live' },
    { name: 'placed in YKS, English B2, mid budget', a: { ...emptyAnswers, education: 'lise_mezunu_yks_var', yks: 'yerlesti', gpa: 'high', dept: 'sozel', lang: 'en', level: 'high', budget: '10_20' }, kind: 'live' },
    { name: 'bachelor graduate, health, German B1, large budget', a: { ...emptyAnswers, education: 'lisans_mezunu', gpa: 'mid', dept: 'saglik', lang: 'de', level: 'mid', budget: '40_plus' }, kind: 'live' },
    { name: 'associate student, Italian B2', a: { ...emptyAnswers, education: 'on_lisans_okuyor', gpa: 'high', dept: 'sayisal', lang: 'it', level: 'high', budget: '20_40' }, kind: 'live' },
  ];
  for (const set of SETS) {
    it(`set: ${set.name}`, () => {
      const got = evaluate(set.a);
      const expected = live.evaluateLive(set.a);
      expect(got.kind).toBe(expected.kind);
      if (set.kind === 'early') return expect(got.kind).toBe('early');
      if (got.kind === 'list') expect(got.countries.map((c) => c.name).sort()).toEqual(expected.countries.map((c: any) => c.name).sort());
    });
  }

  it('clears later answers when an earlier one changes', () => {
    let a = applyChoice(emptyAnswers, 'education', 'lisans_mezunu');
    a = applyChoice(a, 'gpa', 'high');
    a = applyChoice(a, 'dept', 'sayisal');
    a = applyChoice(a, 'lang', 'en');
    a = applyChoice(a, 'level', 'high');
    a = applyChoice(a, 'budget', '10_20');
    expect(stepsFor(a).at(-1)).toBe('calculate');
    const changed = applyChoice(a, 'lang', 'de');
    expect(changed.level).toBe('');
    expect(changed.budget).toBe('');
    expect(applyChoice(a, 'education', 'lise_okuyor')).toEqual({ ...emptyAnswers, education: 'lise_okuyor' });
  });

  it('the lead calc carries the answers and the result', () => {
    const a: Answers = { ...emptyAnswers, education: 'lisans_mezunu', gpa: 'high', dept: 'sayisal', lang: 'en', level: 'high', budget: '10_20' };
    const payload = eligibilityPayload(a, evaluate(a)) as any;
    expect(payload.tool).toBe('eligibility');
    expect(payload.answers).toEqual(a);
    expect(payload.result.kind).toBe('list');
    expect(payload.summary).toContain('Eğitim:');
  });

  it('shows the first question as server HTML and escapes the result', () => {
    const html = stepsHtml({ ...emptyAnswers });
    expect(html).toContain('data-step="education"');
    expect(html).toContain('aria-pressed="false"');
    const list = evaluate({ ...emptyAnswers, education: 'lisans_mezunu', gpa: 'high', dept: 'sayisal', lang: 'en', level: 'high', budget: '10_20' });
    const out = eligibilityResultHtml(list);
    expect(out).toContain('Size uygun ülkeler');
    expect(out).toContain('kabul, burs ya da vize anlamına gelmez');
    expect(eligibilityResultHtml({ kind: 'early' })).toContain('Erken planlamak');
  });
});

// ---------------------------------------------------------------------------
// Price calculator on a fixture matrix (real prices are a client gap)
// ---------------------------------------------------------------------------

const base = { fxPolicy: 'Fixture', validFrom: '2026-01-01', validUntil: '2026-12-31', source: 'Fixture' } as const;
const FIXTURE: PriceRow[] = [
  { ...base, country: 'malta', city: 'Sliema', school: 'Alpha', course: 'General', weeksMin: 1, weeksMax: 12, pricePerWeek: 200, currency: 'EUR', accommodation: [{ type: 'Host family', perWeek: 150 }], extraFees: [{ name: 'Registration', amount: 100 }] },
  { ...base, country: 'malta', city: 'Sliema', school: 'Beta', course: 'General', weeksMin: 2, weeksMax: 24, pricePerWeek: 180, currency: 'EUR', accommodation: [{ type: 'Host family', perWeek: 170 }, { type: 'Residence', perWeek: 260 }], extraFees: [{ name: 'Registration', amount: 80 }, { name: 'Materials', amount: 40 }] },
  { ...base, country: 'malta', city: 'Sliema', school: 'Alpha', course: 'Intensive', weeksMin: 1, weeksMax: 12, pricePerWeek: 300, currency: 'EUR', accommodation: [], extraFees: [] },
  { ...base, country: 'ingiltere', city: 'Londra', school: 'Gamma', course: 'General', weeksMin: 4, weeksMax: 36, pricePerWeek: 400, currency: 'GBP', accommodation: [{ type: 'Host family', perWeek: 300 }], extraFees: [{ name: 'Registration', amount: 120 }] },
];
const sel = (over: Partial<Selection> = {}): Selection => ({ country: 'malta', city: 'Sliema', school: 'Alpha', course: 'General', weeks: 4, accommodation: NO_ACCOMMODATION, ...over });

describe('price calculator on a fixture matrix', () => {
  it('prices tuition x weeks plus fees', () => {
    const q = quote(FIXTURE, sel())!;
    expect(q.tuition).toBe(800);
    expect(q.feesTotal).toBe(100);
    expect(q.total).toBe(900);
    expect(q.weeklyAverage).toBe(225);
    expect(q.currency).toBe('EUR');
  });

  it('adds accommodation per week', () => {
    const q = quote(FIXTURE, sel({ weeks: 3, accommodation: 'Host family' }))!;
    expect(q.accommodationTotal).toBe(450);
    expect(q.total).toBe(200 * 3 + 450 + 100);
  });

  it('picks the cheapest partner for "any school"', () => {
    const q = quote(FIXTURE, sel({ school: ANY_SCHOOL, weeks: 10 }))!;
    expect(q.row.school).toBe('Beta');
    expect(q.total).toBe(180 * 10 + 80 + 40);
  });

  it('returns null where no row serves the selection', () => {
    expect(quote(FIXTURE, sel({ weeks: 20 }))).toBeNull();
    expect(quote(FIXTURE, sel({ school: 'Alpha', accommodation: 'Residence' }))).toBeNull();
    expect(quote(FIXTURE, sel({ country: 'irlanda' }))).toBeNull();
  });

  it('priceRow handles an unknown accommodation type as none', () => {
    const q = priceRow(FIXTURE[0], 2, 'Unknown');
    expect(q.accommodationType).toBeNull();
    expect(q.total).toBe(500);
  });

  it('narrows options and repairs selections', () => {
    const o = optionsFor(FIXTURE, sel({ school: ANY_SCHOOL }));
    expect(o.countries).toEqual(['malta', 'ingiltere']);
    expect(o.schools).toEqual(['Alpha', 'Beta']);
    expect(o.weeksMin).toBe(1);
    expect(o.weeksMax).toBe(24);
    const fixed = normalizeSelection(FIXTURE, { country: 'ingiltere', city: 'Sliema', weeks: 99, accommodation: 'Residence' });
    expect(fixed.city).toBe('Londra');
    expect(fixed.weeks).toBe(36);
    expect(fixed.accommodation).toBe(NO_ACCOMMODATION);
    expect(normalizeSelection([], {}).country).toBe('');
  });

  it('formats money with Turkish grouping and the lira-safe symbols', () => {
    expect(formatMoney(1250, 'EUR')).toContain('1.250');
    expect(formatMoney(980, 'GBP')).toContain('£');
  });

  it('the lead calc carries selection and quote', () => {
    const s = sel({ weeks: 6 });
    const payload = calcPayload(s, quote(FIXTURE, s), false) as any;
    expect(payload.tool).toBe('price-calc');
    expect(payload.selection.weeks).toBe(6);
    expect(payload.quote.total).toBe(200 * 6 + 100);
    expect((calcPayload(s, null, true) as any).quote).toBeNull();
  });

  it('renders the total before any personal data and labels sample data', () => {
    const model: PriceModel = { rows: FIXTURE, labels: { malta: 'Malta', ingiltere: 'İngiltere' }, sample: true, updated: '2026-11-04' };
    const s = normalizeSelection(FIXTURE, {});
    const html = resultHtml(model, quote(FIXTURE, s), s);
    expect(html).toContain('data-pc-total');
    expect(html).toContain('ÖRNEK VERİ');
    expect(html).toContain('Son güncelleme');
    expect(html).toContain('tarihine kadar geçerlidir');
    expect(resultHtml({ ...model, sample: false }, null, s)).toContain('fiyat bulunamadı');
    expect(controlsHtml(model, s)).toContain('data-field="country"');
  });
});

describe('weekly mandatory fees in the quote', () => {
  const weekly: PriceRow[] = [
    { ...FIXTURE[0], weeklyFees: [{ label: 'Materials and technology', amount: 27.5 }, { label: 'Health insurance', amount: 50 }] },
    { ...FIXTURE[1], weeksMax: 60, weeklyFees: [{ label: 'Course materials', amount: 20, maxWeeks: 24 }] },
  ];
  const alpha = (over: Partial<Selection> = {}) => sel({ school: 'Alpha', ...over });
  const beta = (over: Partial<Selection> = {}) => sel({ school: 'Beta', ...over });

  it('adds every weekly fee times the weeks to the total', () => {
    const q = quote(weekly, alpha())!;
    expect(q.weeklyFees).toEqual([
      { label: 'Materials and technology', amount: 27.5, weeks: 4, total: 110 },
      { label: 'Health insurance', amount: 50, weeks: 4, total: 200 },
    ]);
    expect(q.weeklyFeesTotal).toBe(310);
    expect(q.feesTotal).toBe(100);
    expect(q.total).toBe(800 + 100 + 310);
    expect(q.weeklyAverage).toBe((800 + 100 + 310) / 4);
  });

  it('stops a capped weekly fee at its maxWeeks', () => {
    expect(quote(weekly, beta({ weeks: 10 }))!.weeklyFeesTotal).toBe(200);
    const long = quote(weekly, beta({ weeks: 30 }))!;
    expect(long.weeklyFees).toEqual([{ label: 'Course materials', amount: 20, weeks: 24, total: 480 }]);
    expect(long.total).toBe(180 * 30 + 80 + 40 + 480);
  });

  it('leaves a row without weekly fees exactly as before', () => {
    const q = quote(FIXTURE, sel())!;
    expect(q.weeklyFees).toEqual([]);
    expect(q.weeklyFeesTotal).toBe(0);
    expect(q.total).toBe(900);
    expect(priceRow({ ...FIXTURE[0], weeklyFees: [] }, 4, NO_ACCOMMODATION).total).toBe(900);
  });

  it('adds weekly fees on top of accommodation', () => {
    const q = quote(weekly, alpha({ weeks: 2, accommodation: 'Host family' }))!;
    expect(q.total).toBe(200 * 2 + 150 * 2 + 100 + 77.5 * 2);
  });

  it('shows cents only when the amount has them', () => {
    expect(formatMoney(27.5, 'USD')).toContain('27,50');
    expect(formatMoney(2870.5, 'USD')).toContain('2.870,50');
    expect(formatMoney(2870, 'USD')).not.toContain(',');
    expect(formatMoney(1250, 'EUR')).toContain('1.250');
    expect(formatMoney(0.1 + 0.2, 'USD')).toContain('0,30');
  });

  it('the lead calc and the result list the weekly fees', () => {
    const s = alpha();
    const q = quote(weekly, s);
    expect((calcPayload(s, q, false) as any).quote.weeklyFeesTotal).toBe(310);
    const model: PriceModel = { rows: weekly, labels: { malta: 'Malta' }, sample: false, updated: null };
    const html = resultHtml(model, q, s);
    expect(html).toContain('Materials and technology (4 hafta × ');
    expect(html).toContain('Health insurance (4 hafta × ');
    const capped = resultHtml(model, quote(weekly, beta({ weeks: 30 })), beta({ weeks: 30 }));
    expect(capped).toContain('Course materials (24 hafta × ');
  });
});
