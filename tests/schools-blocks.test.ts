// Plan 1 blocks (Astro Container API): the campus price table, fees, the school list and the country price summary.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { parseHTML } from 'linkedom';
import { beforeAll, describe, expect, it } from 'vitest';
import SchoolFees from '@/components/blocks/SchoolFees.astro';
import SchoolList from '@/components/blocks/SchoolList.astro';
import SchoolPriceSummary from '@/components/blocks/SchoolPriceSummary.astro';
import SchoolPriceTable from '@/components/blocks/SchoolPriceTable.astro';
import type { PriceRow } from '@/components/tools/price-math';
import { courseGroups, listItem, summaryLines } from '@/lib/schools/model';
import { campusSchema, schoolSchema } from '@/lib/schools/schema';
import { expandPriceSheet, OPEN_ENDED_WEEKS } from '@/lib/schools/sheets';
import { priceSheetSchema } from '@/lib/schools/schema';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});
const render = async (c: unknown, props: Record<string, unknown>) => {
  const html = await container.renderToString(c as never, { props });
  return parseHTML(`<!doctype html><html><body><main>${html}</main></body></html>`).document;
};

// The real St Giles route, so href() finds it in the route index.
const school = schoolSchema.parse({ id: 'st-giles', name: 'St Giles International', site: 'https://www.stgiles-international.com/', summary: 'St Giles International is a fixture brand used by the block tests only.' });
const campus = campusSchema.parse({
  id: 'st-giles-londra', school: 'st-giles', country: 'ingiltere', city: 'londra', cityName: 'Londra',
  pricesUrl: 'https://example.org/prices.pdf', pricesChecked: '2026-11-10', priceYear: 2027, currency: 'GBP',
});
const sheet = priceSheetSchema.parse({
  campus: 'st-giles-londra', validFrom: '2026-12-29', validUntil: '2027-12-24', source: 'Test list, page 1',
  courses: [
    { course: 'Morning 20', bands: [{ weeksMin: 1, weeksMax: 3, pricePerWeek: 441 }, { weeksMin: 24, weeksMax: OPEN_ENDED_WEEKS, pricePerWeek: 311 }] },
    { course: 'Afternoon 20', bands: [{ weeksMin: 1, weeksMax: 3, pricePerWeek: 353 }, { weeksMin: 24, weeksMax: OPEN_ENDED_WEEKS, pricePerWeek: 249 }] },
  ],
});
const rows: PriceRow[] = expandPriceSheet(sheet, campus, school);
const names = { ingiltere: 'İngiltere' };

describe('SchoolPriceTable', () => {
  it('prints one row per course, one column per week band, the source link and the check date', async () => {
    const doc = await render(SchoolPriceTable, {
      title: 'Haftalık ders ücretleri',
      groups: courseGroups(rows),
      currency: 'GBP',
      sourceUrl: campus.pricesUrl,
      checked: campus.pricesChecked,
      validFrom: sheet.validFrom,
      validUntil: sheet.validUntil,
    });
    expect(doc.querySelector('h2')?.textContent).toBe('Haftalık ders ücretleri');
    expect([...doc.querySelectorAll('thead th')].map((th) => th.textContent?.trim())).toEqual(['Kurs', '1-3 hafta', '24+ hafta']);
    expect([...doc.querySelectorAll('tbody th')].map((th) => th.textContent?.trim())).toEqual(['Morning 20', 'Afternoon 20']);
    expect(doc.querySelector('tbody tr td')?.textContent).toContain('£441');
    const link = doc.querySelector('a[href="https://example.org/prices.pdf"]');
    expect(link).toBeTruthy();
    expect(doc.body.textContent).toContain('10 Kasım 2026');
    expect(doc.body.textContent).toContain('29 Aralık 2026');
  });

  it('prints the campus validity note instead of the course-date sentence when the school states validity differently', async () => {
    const note = 'Okul bu listeyi 1 Kasım 2026 ile 31 Ekim 2027 arasında alınan rezervasyonlar için geçerli sayıyor.';
    const doc = await render(SchoolPriceTable, {
      title: 'Haftalık ders ücretleri',
      groups: courseGroups(rows),
      currency: 'GBP',
      sourceUrl: campus.pricesUrl,
      checked: campus.pricesChecked,
      validFrom: sheet.validFrom,
      validUntil: sheet.validUntil,
      validityNote: note,
    });
    const text = doc.body.textContent ?? '';
    expect(text).toContain(note);
    expect(text).not.toContain('arasındaki kurslar için geçerli');
    expect(campusSchema.parse({ ...campus, validityNote: note }).validityNote).toBe(note);
    expect(campusSchema.safeParse({ ...campus, validityNote: 'kısa' }).success).toBe(false);
  });

  it('shows a visible notice above the table when one is given, and none otherwise', async () => {
    const props = { title: 'Haftalık ders ücretleri', groups: courseGroups(rows), currency: 'GBP', sourceUrl: campus.pricesUrl, checked: campus.pricesChecked };
    const notice = 'Okulun bu fiyat listesi 30 Kasım 2026 tarihine kadar geçerliydi. Güncel fiyatı bize sor.';
    const withNotice = await render(SchoolPriceTable, { ...props, notice });
    const note = withNotice.querySelector('[data-price-expired]');
    expect(note?.textContent).toContain(notice);
    // The notice comes before the first table.
    expect(note!.compareDocumentPosition(withNotice.querySelector('table')!) & 4).toBeTruthy();
    expect((await render(SchoolPriceTable, props)).querySelector('[data-price-expired]')).toBeNull();
  });

  it('renders nothing without groups', async () => {
    const doc = await render(SchoolPriceTable, { title: 'x', groups: [], currency: 'GBP', sourceUrl: 'https://example.org/', checked: '2026-11-10' });
    expect(doc.querySelector('table')).toBeNull();
  });
});

describe('SchoolFees', () => {
  it('lists fees, accommodation per week and notes, and skips an empty part', async () => {
    const doc = await render(SchoolFees, {
      currency: 'GBP',
      fees: [{ name: 'Kayıt ücreti', amount: 88 }],
      accommodation: [{ type: 'Aile yanı, tek kişilik oda, yarım pansiyon', perWeek: 285 }],
      notes: ['Bir ders 50 dakikadır.'],
    });
    const text = doc.body.textContent ?? '';
    expect(text).toContain('Kayıt ücreti');
    expect(text).toContain('£88');
    expect(text).toContain('Aile yanı, tek kişilik oda, yarım pansiyon');
    expect(text).toContain('£285');
    expect(text).toContain('Bir ders 50 dakikadır.');
    const none = await render(SchoolFees, { currency: 'GBP', fees: [], accommodation: [], notes: [] });
    expect(none.querySelector('section')).toBeNull();
  });

  it('names the stay length of an accommodation entry that has week bounds', async () => {
    const doc = await render(SchoolFees, {
      currency: 'EUR',
      fees: [],
      accommodation: [
        { type: 'Kampüs apartmanı, tek kişilik', perWeek: 780, weeksMin: 2, weeksMax: 2 },
        { type: 'Kampüs apartmanı, tek kişilik', perWeek: 770, weeksMin: 6 },
        { type: 'Aile yanı', perWeek: 285 },
      ],
      notes: [],
    });
    const text = doc.body.textContent ?? '';
    expect(text.split('Kampüs apartmanı, tek kişilik')).toHaveLength(2); // the type is listed once, its bands side by side
    expect(text).toContain('2 hafta: €780');
    expect(text).toContain('6+ hafta: €770');
    expect(doc.querySelectorAll('dt')).toHaveLength(2);
    expect(text).toContain('Aile yanı');
    expect(text).not.toContain('Aile yanı (');
  });

  it('lists the mandatory fees that are not in the calculator total, and shows the section for them alone', async () => {
    const doc = await render(SchoolFees, {
      currency: 'EUR',
      fees: [],
      accommodation: [],
      notIncluded: ['Ders materyali: her 4 haftada bir 20 EUR', 'Havalimanı transferi (zorunlu): geliş 25 EUR'],
      notes: [],
    });
    const text = doc.body.textContent ?? '';
    expect(text).toContain('Bu toplamda olmayan zorunlu ücretler');
    expect(text).toContain('Ders materyali: her 4 haftada bir 20 EUR');
    expect(text).toContain('Havalimanı transferi (zorunlu): geliş 25 EUR');
    expect(text).not.toContain('Tek seferlik ücretler');
    const none = await render(SchoolFees, { currency: 'EUR', fees: [], accommodation: [], notes: [] });
    expect(none.querySelector('section')).toBeNull();
  });

  it('lists weekly mandatory fees with cents and the cap, and shows the section for them alone', async () => {
    const doc = await render(SchoolFees, {
      currency: 'USD',
      fees: [],
      weeklyFees: [{ label: 'Materyal ve teknoloji ücreti', amount: 27.5 }, { label: 'Ders materyali', amount: 20, maxWeeks: 24 }],
      accommodation: [],
      notes: [],
    });
    const text = doc.body.textContent ?? '';
    expect(text).toContain('Haftalık zorunlu ücretler');
    expect(text).toContain('Materyal ve teknoloji ücreti');
    expect(text).toContain('$27,50');
    expect(text).toContain('hafta');
    expect(text).toContain('en fazla 24 hafta');
    expect(text).not.toContain('Tek seferlik ücretler');
  });
});

describe('SchoolList', () => {
  const item = listItem(campus, school, rows, names);

  it('links each campus page, shows the lowest weekly price and the price year', async () => {
    const doc = await render(SchoolList, { title: 'Okullar ve haftalık fiyatlar', groups: [{ items: [item] }] });
    const a = doc.querySelector('a[href="/dil-okullari/ingiltere/londra/st-giles/"]');
    expect(a).toBeTruthy();
    expect(doc.body.textContent).toContain('St Giles International');
    expect(doc.body.textContent).toContain('Londra');
    expect(doc.body.textContent).toContain('£249');
    expect(doc.body.textContent).toContain('2027');
  });

  it('shows group headings and the link to the full index when asked', async () => {
    const doc = await render(SchoolList, { title: 'Okullar', groups: [{ title: 'İngiltere, Londra', items: [item] }], indexLink: true });
    expect(doc.querySelector('h3')?.textContent).toContain('İngiltere, Londra');
    expect(doc.querySelector('a[href="/dil-okullari/okullar/"]')).toBeTruthy();
  });

  it('wraps index groups in one open fold per country with the school count and cheapest weekly price', async () => {
    const country = { id: 'ingiltere', name: 'İngiltere', flag: 'gb' };
    const cheaper = { ...item, id: 'x', path: item.path, from: item.from ? { ...item.from, amount: item.from.amount - 50 } : null };
    const doc = await render(SchoolList, {
      title: 'Okullar',
      groups: [
        { title: 'İngiltere, Londra', cityName: 'Londra', country, items: [item] },
        { title: 'İngiltere, Oxford', cityName: 'Oxford', country, items: [cheaper] },
      ],
    });
    const folds = doc.querySelectorAll('details.sl-country');
    expect(folds.length).toBe(1);
    expect(folds[0].hasAttribute('open')).toBe(true);
    expect(folds[0].getAttribute('data-cg')).toBe('mfold');
    const sum = folds[0].querySelector('summary')?.textContent ?? '';
    expect(sum).toContain('İngiltere');
    expect(sum).toContain('2 okul');
    expect(sum).toContain('£199');
    expect(folds[0].querySelectorAll('h3').length).toBe(2);
    expect(folds[0].querySelectorAll('a.sl-item').length).toBe(2);
  });

  it('says "fiyat için sor" for a campus without a price and renders nothing without items', async () => {
    const doc = await render(SchoolList, { title: 'Okullar', groups: [{ items: [{ ...item, from: null }] }] });
    expect(doc.body.textContent).toContain('Fiyat için bize yaz');
    const empty = await render(SchoolList, { title: 'Okullar', groups: [] });
    expect(empty.querySelector('section')).toBeNull();
  });
});

describe('SchoolPriceSummary', () => {
  it('prints a row per school and course with the shortest and longest stay price', async () => {
    const doc = await render(SchoolPriceSummary, {
      title: 'Okul okul haftalık fiyatlar',
      entries: [{ item: listItem(campus, school, rows, names), currency: 'GBP', checked: '2026-11-10', sourceUrl: campus.pricesUrl, lines: summaryLines(rows) }],
    });
    expect(doc.querySelectorAll('tbody tr')).toHaveLength(2);
    const text = doc.querySelector('tbody')?.textContent ?? '';
    expect(text).toContain('St Giles International');
    expect(text).toContain('£441');
    expect(text).toContain('£311');
    expect(text).toContain('24+ hafta');
    expect(doc.querySelector('a[href="/dil-okullari/ingiltere/londra/st-giles/"]')).toBeTruthy();
  });

  it('renders nothing without entries', async () => {
    const doc = await render(SchoolPriceSummary, { title: 'x', entries: [] });
    expect(doc.querySelector('table')).toBeNull();
  });
});
