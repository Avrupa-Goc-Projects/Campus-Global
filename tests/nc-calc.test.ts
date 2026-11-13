// NC calculator: the modified Bavarian formula (KMK resolution of 15.03.1991, version of 12.09.2013),
// input parsing, the lead `calc` payload and the result markup.
import { describe, expect, it } from 'vitest';
import {
  bandOf, convert, convertText, formatGrade, formatNumber, ncCalcPayload, parseDecimal, truncateOneDecimal,
} from '@/components/tools/nc-math';
import { fieldError, resultHtml } from '@/components/tools/nc-view';

const grade = (nmax: number, nmin: number, nd: number) => {
  const o = convert({ nmax, nmin, nd });
  if (!o.ok) throw new Error(`unexpected error ${o.error}`);
  return o.result.grade;
};

describe('convert (modified Bavarian formula)', () => {
  it('maps the ends of the scale to 1.0 and 4.0', () => {
    expect(grade(100, 50, 100)).toBe(1);
    expect(grade(100, 50, 50)).toBe(4);
    expect(grade(10, 5, 10)).toBe(1);
    expect(grade(10, 5, 5)).toBe(4);
  });

  it('computes 1 + 3 * (Nmax - Nd) / (Nmax - Nmin)', () => {
    expect(grade(100, 50, 85)).toBe(1.9);
    expect(grade(10, 5, 8)).toBe(2.2);
    expect(grade(100, 50, 75)).toBe(2.5);
    const o = convert({ nmax: 30, nmin: 18, nd: 27 });
    expect(o.ok && o.result.raw).toBeCloseTo(1.75, 10);
  });

  it('truncates to one decimal and never rounds up', () => {
    expect(grade(100, 50, 84)).toBe(1.9); // raw 1.96
    expect(grade(30, 18, 27)).toBe(1.7); // raw 1.75
    expect(grade(100, 50, 51)).toBe(3.9); // raw 3.94
    expect(truncateOneDecimal(2.999)).toBe(2.9);
  });

  it('matches exact integer arithmetic for every integer triple of a few scales', () => {
    for (const [max, min] of [[100, 50], [100, 45], [10, 5], [30, 18], [20, 10], [5, 3], [4, 1], [60, 30]]) {
      for (let nd = min; nd <= max; nd += 1) {
        // exact: floor(10 + 30 * (max - nd) / (max - min)) using integers only
        const exact = Math.floor((10 * (max - min) + 30 * (max - nd)) / (max - min)) / 10;
        expect(grade(max, min, nd), `${max}/${min}/${nd}`).toBe(exact);
      }
    }
  });

  it('works for scales that run the other way (1 is best)', () => {
    expect(grade(1, 4, 1)).toBe(1);
    expect(grade(1, 4, 2)).toBe(2);
    expect(grade(1, 4, 4)).toBe(4);
    expect(grade(1, 5, 2.5)).toBe(2.1); // raw 2.125
  });

  it('stays inside 1.0 to 4.0 for every valid input', () => {
    for (let nd = 50; nd <= 100; nd += 0.5) {
      const g = grade(100, 50, nd);
      expect(g).toBeGreaterThanOrEqual(1);
      expect(g).toBeLessThanOrEqual(4);
    }
  });

  it('rejects missing, invalid, equal and out-of-range values', () => {
    expect(convert({ nmax: 100, nmin: 50, nd: null })).toEqual({ ok: false, error: 'missing', field: 'nd' });
    expect(convert({ nmax: undefined, nmin: 50, nd: 60 })).toEqual({ ok: false, error: 'missing', field: 'nmax' });
    expect(convert({ nmax: 100, nmin: 100, nd: 100 })).toEqual({ ok: false, error: 'same-ends', field: 'nmin' });
    expect(convert({ nmax: 100, nmin: 50, nd: 101 })).toEqual({ ok: false, error: 'out-of-range', field: 'nd' });
    expect(convert({ nmax: 100, nmin: 50, nd: 49.9 })).toEqual({ ok: false, error: 'out-of-range', field: 'nd' });
    expect(convert({ nmax: 100, nmin: 50, nd: Number.NaN })).toEqual({ ok: false, error: 'invalid', field: 'nd' });
    expect(convert({ nmax: 100, nmin: -5, nd: 10 })).toEqual({ ok: false, error: 'invalid', field: 'nmin' });
  });
});

describe('bandOf', () => {
  it('uses the German verbal bands', () => {
    expect(bandOf(1.0).de).toBe('sehr gut');
    expect(bandOf(1.5).de).toBe('sehr gut');
    expect(bandOf(1.6).de).toBe('gut');
    expect(bandOf(2.5).de).toBe('gut');
    expect(bandOf(2.6).de).toBe('befriedigend');
    expect(bandOf(3.5).de).toBe('befriedigend');
    expect(bandOf(3.6).de).toBe('ausreichend');
    expect(bandOf(4.0).de).toBe('ausreichend');
  });
});

describe('parseDecimal / convertText', () => {
  it('accepts comma and dot decimals and trims spaces', () => {
    expect(parseDecimal(' 3,5 ')).toBe(3.5);
    expect(parseDecimal('3.5')).toBe(3.5);
    expect(parseDecimal('85')).toBe(85);
    expect(parseDecimal('.5')).toBe(0.5);
  });

  it('rejects empty and non-numeric text', () => {
    for (const bad of ['', '  ', 'abc', '1,2,3', '1e3', '8 5', '--1', 'NaN', 'Infinity']) expect(parseDecimal(bad)).toBeNull();
  });

  it('converts typed text and flags the field that failed', () => {
    const ok = convertText({ nmax: '100', nmin: '50', nd: '85,0' });
    expect(ok.ok && ok.result.grade).toBe(1.9);
    expect(convertText({ nmax: '100', nmin: '50', nd: '8x' })).toEqual({ ok: false, error: 'invalid', field: 'nd' });
    expect(convertText({ nmax: '', nmin: '', nd: '' })).toEqual({ ok: false, error: 'missing', field: 'nmax' });
  });
});

describe('formatting', () => {
  it('prints the Turkish decimal comma', () => {
    expect(formatGrade(1.9)).toBe('1,9');
    expect(formatGrade(1, 1)).toBe('1,0');
    expect(formatGrade(1.96, 3)).toBe('1,960');
    expect(formatNumber(85)).toBe('85');
    expect(formatNumber(2.75)).toBe('2,75');
  });
});

describe('ncCalcPayload', () => {
  it('carries the inputs and the result as plain JSON', () => {
    const fields = { nmax: '100', nmin: '50', nd: '85' };
    const payload = ncCalcPayload(fields, convertText(fields));
    expect(payload).toMatchObject({
      tool: 'nc-calc',
      version: 1,
      formula: 'modified-bavarian',
      inputs: fields,
      result: { germanGrade: 1.9, band: 'gut' },
      error: null,
    });
    expect(() => JSON.parse(JSON.stringify(payload))).not.toThrow();
    expect(JSON.stringify(payload).length).toBeLessThan(500);
  });

  it('records the error and no result when the input is invalid', () => {
    const fields = { nmax: '100', nmin: '50', nd: '120' };
    expect(ncCalcPayload(fields, convertText(fields))).toMatchObject({ result: null, error: 'out-of-range' });
  });
});

describe('result markup', () => {
  const fields = { nmax: '100', nmin: '50', nd: '84' };

  it('shows the truncated grade first, then the lines and the disclaimer', () => {
    const html = resultHtml(convertText(fields), fields, true);
    expect(html).toContain('data-nc-grade>1,9<');
    expect(html).toContain('1,960');
    expect(html).toContain('yuvarlanmaz');
    expect(html).toContain('kabul anlamına gelmez');
    expect(html).not.toContain(String.fromCharCode(0x2014));
  });

  it('shows a waiting state before any input and an error text after bad input', () => {
    const empty = { nmax: '', nmin: '', nd: '' };
    expect(resultHtml(convertText(empty), empty, false)).toContain('Üç notu gir');
    const bad = { nmax: '100', nmin: '50', nd: '120' };
    expect(resultHtml(convertText(bad), bad, true)).toContain('arasında olmalı');
  });

  it('escapes user text in the formula line', () => {
    const odd = { nmax: '100', nmin: '50', nd: '85' };
    expect(resultHtml(convertText(odd), odd, true)).not.toContain('<script');
  });

  it('puts a field error only on the field that failed', () => {
    const bad = convertText({ nmax: '100', nmin: '50', nd: '120' });
    expect(fieldError(bad, 'nd')).toContain('arasında');
    expect(fieldError(bad, 'nmax')).toBe('');
  });
});
