// Markup of the price calculator as pure string functions (PriceCalculator.astro renders the first
// state, src/scripts/price-calc.ts every later one). Chips are mock C's `.fchip` filter buttons
// (aria-pressed); the result sits in a `.note-card`. Tool helper classes (`.tool-*`) are in ToolShell.astro.
import { ANY_SCHOOL, NO_ACCOMMODATION, formatIso, formatMoney, optionsFor, type PriceRow, type Quote, type Selection } from './price-math';
import { esc } from './html';

export interface PriceModel {
  rows: PriceRow[];
  /** countries.json id -> Turkish display name. */
  labels: Record<string, string>;
  /** True when the rows are the preview sample, not the client's matrix. */
  sample: boolean;
  /** Page "Son güncelleme" as ISO date, or null. */
  updated: string | null;
  /** Build date (ISO): a list whose validUntil is before it is shown as expired. Absent in tests that do not care. */
  today?: string;
  /**
   * Set when the page does not inline its rows (`rows` is then empty in the page JSON): URL of the static
   * rows file (/data/price-rows/<key>.json?v=<hash>) that src/scripts/price-calc.ts fetches.
   */
  rowsSrc?: string;
}

function chip(field: string, value: string, label: string, pressed: boolean): string {
  return `<button type="button" class="fchip" data-field="${field}" data-value="${esc(value)}" aria-pressed="${pressed}">${esc(label)}</button>`;
}

function group(id: string, label: string, chips: string): string {
  return `<div class="tool-group"><p class="tool-label" id="pc-l-${id}">${esc(label)}</p><div class="tool-chips" role="group" aria-labelledby="pc-l-${id}">${chips}</div></div>`;
}

/** The week slider (kept apart so the script can update its output without rebuilding the slider). */
export function weeksHtml(min: number, max: number, weeks: number): string {
  if (min === max) {
    return `<div class="tool-group"><p class="tool-label">Süre</p><p class="tool-weeks"><output data-pc-weeks-out>${max} hafta</output></p></div>`;
  }
  return (
    `<div class="tool-group"><label class="tool-label" for="pc-weeks">Kaç hafta?</label>` +
    `<div class="tool-weeks"><input id="pc-weeks" class="tool-range" type="range" min="${min}" max="${max}" step="1" value="${weeks}" data-field="weeks" aria-describedby="pc-weeks-out">` +
    `<output id="pc-weeks-out" data-pc-weeks-out>${weeks} hafta</output></div></div>`
  );
}

/**
 * The accommodation chips for the selected stay length. When the school prices accommodation only for other
 * stay lengths, a short note says so instead of the group vanishing; '' when it prices none at all.
 */
export function stayHtml(model: PriceModel, sel: Selection): string {
  const o = optionsFor(model.rows, sel);
  if (o.accommodations.length === 0) {
    let pricedElsewhere = false;
    for (let w = o.weeksMin; w <= o.weeksMax && !pricedElsewhere; w += 1) {
      pricedElsewhere = optionsFor(model.rows, { ...sel, weeks: w }).accommodations.length > 0;
    }
    if (!pricedElsewhere) return '';
    return `<div class="tool-group"><p class="tool-label">Konaklama</p><p class="tool-note" data-pc-stay-note>Okulun fiyat listesinde ${sel.weeks} hafta için konaklama fiyatı yok. Bu süre için konaklama tutarını bize sor.</p></div>`;
  }
  return group('stay', 'Konaklama', chip('accommodation', NO_ACCOMMODATION, 'Konaklama yok', sel.accommodation === NO_ACCOMMODATION) + o.accommodations.map((a) => chip('accommodation', a, a, a === sel.accommodation)).join(''));
}

/** Country, city, school, course, weeks and accommodation controls for a selection. */
export function controlsHtml(model: PriceModel, sel: Selection): string {
  const o = optionsFor(model.rows, sel);
  const parts: string[] = [];
  if (o.countries.length > 1) {
    parts.push(group('country', 'Ülke', o.countries.map((c) => chip('country', c, model.labels[c] ?? c, c === sel.country)).join('')));
  }
  if (o.cities.length > 1) {
    parts.push(group('city', 'Şehir', o.cities.map((c) => chip('city', c, c, c === sel.city)).join('')));
  }
  if (o.schools.length > 1) {
    parts.push(
      group('school', 'Okul', chip('school', ANY_SCHOOL, 'Fark etmez', sel.school === ANY_SCHOOL) + o.schools.map((s) => chip('school', s, s, s === sel.school)).join('')),
    );
  }
  if (o.courses.length > 1) {
    parts.push(group('course', 'Ders yoğunluğu', o.courses.map((c) => chip('course', c, c, c === sel.course)).join('')));
  }
  parts.push(weeksHtml(o.weeksMin, o.weeksMax, sel.weeks));
  // The accommodation list follows the stay length, so the script refreshes this wrapper while the slider moves.
  parts.push(`<div data-pc-stay>${stayHtml(model, sel)}</div>`);
  return parts.join('');
}

/** "Bu fiyatlar 31 Aralık 2026 tarihine kadar geçerlidir.", or the expired wording when the build date is past the end. */
function validityLine(model: PriceModel, q: Quote): string {
  const until = esc(formatIso(q.row.validUntil));
  return model.today && q.row.validUntil < model.today
    ? `Bu fiyat listesi ${until} tarihine kadar geçerliydi; güncel fiyatı bize sor, okuldan senin için yazılı olarak isteyelim.`
    : `Bu fiyatlar ${until} tarihine kadar geçerlidir.`;
}

/** One plain line for the mandatory fees the total cannot hold, or ''. */
function notIncludedHtml(q: Quote): string {
  const labels = q.row.notIncluded ?? [];
  return labels.length === 0 ? '' : `<p class="micro tool-notincluded" data-pc-notincluded>Bu toplama dahil olmayan zorunlu ücretler: ${labels.map(esc).join('; ')}.</p>`;
}

/** The result block: total first, then the lines, validity and source. */
export function resultHtml(model: PriceModel, q: Quote | null, sel: Selection): string {
  // A quote is labelled by its own row; the model flag covers rows without a marker and the "no price" state.
  const banner = (q ? (q.row.sample ?? model.sample) : model.sample)
    ?`<p class="ph" data-gap="price-matrix">[veri bekleniyor: fiyat matrisi] ÖRNEK VERİ, gerçek fiyat değildir.</p>`
    : '';
  if (!q) {
    return (
      banner +
      `<div class="note-card"><h3 class="h3">Bu seçim için fiyat bulunamadı</h3>` +
      `<p class="mt-2 text-[0.98rem] text-ink-700">Seçtiğiniz süre, okul veya konaklama için listemizde bir fiyat yok. Farklı bir seçim deneyin ya da danışmanımıza sorun; okuldan güncel teklif isteyelim.</p></div>`
    );
  }
  const m = (n: number) => formatMoney(n, q.currency);
  // A step-formula line says the school's own rule ("ilk 2 hafta £780 + 10 ek hafta × £300"), never weeks × the step rate.
  const times = (weeks: number, perWeek: number, step: Quote['tuitionStep']) =>
    step ? `ilk ${step.weeks} hafta ${m(step.total)} + ${step.extraWeeks} ek hafta × ${m(perWeek)}` : `${weeks} hafta × ${m(perWeek)}`;
  const lines = [
    `<div><dt>Ders ücreti (${times(q.weeks, q.row.pricePerWeek, q.tuitionStep)})</dt><dd>${m(q.tuition)}</dd></div>`,
    q.accommodationType
      ? `<div><dt>${esc(q.accommodationType)} (${times(q.weeks, q.accommodationPerWeek, q.accommodationStep)})</dt><dd>${m(q.accommodationTotal)}</dd></div>`
      : '',
    ...q.fees.map((f) => `<div><dt>${esc(f.name)}</dt><dd>${m(f.amount)}</dd></div>`),
    ...q.weeklyFees.map((f) => `<div><dt>${esc(f.label)} (${f.weeks} hafta × ${m(f.amount)})</dt><dd>${m(f.total)}</dd></div>`),
  ].join('');
  const school = sel.school === ANY_SCHOOL ? `En uygun fiyatlı okul: ${esc(q.row.school)}` : esc(q.row.school);
  return (
    banner +
    `<div class="note-card tool-total"><p class="micro">${esc(model.labels[q.row.country] ?? q.row.country)} · ${esc(q.row.city)} · ${q.weeks} hafta</p>` +
    `<p class="micro">Tahmini toplam</p><p class="tool-total-num" data-pc-total>${m(q.total)}</p>` +
    `<p class="micro">Haftalık ortalama ${m(q.weeklyAverage)} (kayıt ve haftalık ücretler dahil)</p>` +
    `<dl class="tool-lines">${lines}</dl>` +
    notIncludedHtml(q) +
    `<div class="tool-meta"><p>${school}</p>` +
    `<p>${model.updated ? `Son güncelleme: <time datetime="${esc(model.updated)}">${esc(formatIso(model.updated))}</time>. ` : ''}${validityLine(model, q)}</p>` +
    `<p>${esc(q.row.fxPolicy)}</p><p>Kaynak: ${esc(q.row.source)}</p></div></div>`
  );
}
