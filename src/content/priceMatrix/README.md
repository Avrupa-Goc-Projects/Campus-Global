# priceMatrix

Language-school price rows for the calculator (`/araclar/dil-okulu-fiyat-hesaplama/`) and the five
price pages (`/dil-okullari/fiyatlar/`, `/dil-okullari/{ingiltere,malta,irlanda,kanada}/fiyatlar/`).

**This folder is empty on purpose.** Language-school prices now come from the school database
(`src/content/priceSheets/{campus}.json`, one compact file per campus, expanded into the rows below by
`src/lib/schools/sheets.ts`; see `tests/schools-data.test.ts`). A single hand-typed row in this folder
is still valid; it may carry the optional `campus`, `sourceUrl` and `checked` fields. Never type a price
by hand or copy one from a competitor. While no real row exists anywhere:

- the preview shows the calculator with a labelled sample (`src/components/tools/price-sample.ts`,
  "ÖRNEK VERİ", invented round numbers, not real prices). The sample is decided per country: a country
  that has no real row yet still shows it on preview, production never shows it;
- the pages that use it carry `dataGaps: ['price-matrix']`, so a production build leaves them out.

When the client delivers the matrix: add one JSON file per row (below), then remove
`dataGaps: ['price-matrix']` from the six price pages and from
`src/content/pages/araclar/dil-okulu-fiyat-hesaplama.md`, and fill the `CostTable` values
(`value: null` rows) of the price pages with the real amounts.

## Row format (one file per row, schema `priceRowSchema` in `src/lib/schools/schema.ts`)

```json
{
  "country": "malta",
  "city": "St. Julian’s",
  "school": "School name as the client names it",
  "course": "Genel İngilizce (20 ders)",
  "weeksMin": 1,
  "weeksMax": 24,
  "pricePerWeek": 0,
  "currency": "EUR",
  "accommodation": [{ "type": "Aile yanı", "perWeek": 0 }],
  "extraFees": [{ "name": "Kayıt ücreti", "amount": 0 }],
  "fxPolicy": "How the foreign-currency price converts to TRY",
  "validFrom": "2026-01-01",
  "validUntil": "2026-12-31",
  "source": "Where the price comes from (school tariff, partner agreement, date)"
}
```

(`pricePerWeek` must be greater than 0 in a real file; zeros above only show the shape.)

Rules the calculator relies on (`src/components/tools/price-math.ts`):

- `country` is a `countries.json` id (`malta`, `ingiltere`, `irlanda`, `kanada`); a price page with a
  `country` shows only that country's rows.
- Rows with the same `country`, `city`, `school` and `course` but different week ranges are allowed;
  the week slider spans the union and a week count no row covers shows "fiyat bulunamadı".
- `course` is the intensity label users see on the chip ("Genel İngilizce (20 ders)").
- Total = `pricePerWeek` x weeks + chosen accommodation `perWeek` x weeks + the sum of `extraFees` + each
  optional `weeklyFees` entry (`{ label, amount, maxWeeks? }`, mandatory fee per week; `maxWeeks` stops it
  after that many weeks). In a price sheet, `weeklyFees` sits next to `extraFees`, and a course may carry
  `partTime: true` (a Saturday, evening or part-time course): the "from" price skips it while the campus
  has a full-time course. Amounts are in the row's own `currency`; there is no TRY conversion, `fxPolicy`
  is shown as text.
- An accommodation entry may carry `weeksMin` / `weeksMax` (inclusive, both optional): it is then offered, quoted
  and kept in a selection only for those stay lengths, and a type with no entry for the chosen weeks is not
  offered. A school that prints fixed totals for short stays (GLS: 1 to 4 weeks) gets one entry per week count with
  the total divided by the weeks, only where that is exact to the cent; entries of one type may not overlap.
- A price sheet may list `notIncluded`: short labels (with the school's amount) of mandatory fees the total cannot
  hold (a fee per block of weeks, or only with some accommodation). They are printed under the calculator total
  and in the page's fee list as "not in this total". A campus may carry `validityNote` (Turkish) to replace the
  default validity sentence under the price table when the school states validity by booking date.
- A list whose `validUntil` is before the build date stays published with a plain notice above the table and in the
  calculator; `npm run facts:due` also lists price sheets that are expired or end within 30 days.
- "School: Fark etmez" picks the cheapest matching row (among rows in one currency).
