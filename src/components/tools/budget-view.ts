// Markup of the budget calculator as pure string functions (tool-butce-hesaplama.astro renders the first
// state, src/scripts/budget-calc.ts every later one), same building blocks as the NC and price tools:
// `.fchip` country chips, `.input` fields, the result in a `.note-card`. Tool classes `.tool-*` come from
// ToolShell.astro; the few `.bg-*` classes are declared in the island file.
import {
  BUDGET_ACCESSED,
  BUDGET_PRESETS,
  CURRENCY_SYMBOL,
  FIELDS,
  FIELD_KEYS,
  presetOf,
  type BudgetFigure,
  type BudgetPreset,
  type BudgetProof,
  type BudgetSource,
  type FieldKey,
} from '@/data/budgetPresets';
import { esc } from './html';
import {
  DEFAULT_MONTHS,
  DEFAULT_YEARS,
  MONTHS_MAX,
  YEARS_MAX,
  formatMoney,
  formatTry,
  type BudgetErrorCode,
  type BudgetFieldId,
  type BudgetFields,
  type BudgetOutcome,
} from './budget-math';

export const EMPTY_FIELDS = (country: string): BudgetFields => ({ country, years: '', months: '', fx: '', values: {} });

/** Turkish message for an input problem, shown under the field. */
export function errorText(code: BudgetErrorCode, field?: BudgetFieldId): string {
  switch (code) {
    case 'invalid':
      return 'Sayı yaz, örneğin 1500 ya da 1.500.';
    case 'negative':
      return 'Eksi değer yazılamaz. Ücretsizse 0 yaz.';
    case 'out-of-range':
      if (field === 'years') return `Süre 1 ile ${YEARS_MAX} yıl arasında, tam sayı olmalı.`;
      if (field === 'months') return `Ay sayısı 1 ile ${MONTHS_MAX} arasında, tam sayı olmalı.`;
      if (field === 'fx') return 'Kur sıfırdan büyük olmalı.';
      return 'Değeri kontrol et.';
    case 'unknown-country':
      return 'Bir ülke seç.';
    case 'missing':
      return 'Bu alan boş.';
  }
}

/** Message under the field that failed, or an empty string. */
export function fieldError(outcome: BudgetOutcome, field: BudgetFieldId): string {
  if (outcome.ok || outcome.field !== field) return '';
  return errorText(outcome.error, field);
}

function chip(country: string, name: string, pressed: boolean): string {
  return `<button type="button" class="fchip" data-bg-country="${esc(country)}" aria-pressed="${pressed}">${esc(name)}</button>`;
}

export function countryChipsHtml(selected: string): string {
  return BUDGET_PRESETS.map((p) => chip(p.id, p.name, p.id === selected)).join('');
}

function inputHtml(id: string, key: string, label: string, hint: string, value: string, suffix: string, placeholder = '0'): string {
  return (
    `<div class="bg-field"><label class="field-label" for="${id}">${esc(label)}</label>` +
    `<div class="bg-input"><input id="${id}" class="input" type="text" inputmode="decimal" autocomplete="off" placeholder="${esc(placeholder)}" value="${esc(value)}" data-bg-field="${key}" aria-describedby="${id}-hint ${id}-err">` +
    `<span class="bg-suffix" aria-hidden="true">${esc(suffix)}</span></div>` +
    `<p class="micro bg-hint" id="${id}-hint">${esc(hint)}</p>` +
    `<p class="err" id="${id}-err" data-bg-err="${key}" hidden></p></div>`
  );
}

const GROUPS: Array<{ id: 'education' | 'living' | 'travel'; title: string }> = [
  { id: 'education', title: 'Öğrenim' },
  { id: 'living', title: 'Yaşam' },
  { id: 'travel', title: 'Yolculuk ve resmî işlemler' },
];

/** Duration, money fields and the optional TRY rate for a country (currency symbol in every suffix). */
export function fieldsHtml(preset: BudgetPreset, state: BudgetFields): string {
  const sym = CURRENCY_SYMBOL[preset.currency];
  const duration =
    `<div class="bg-grid">` +
    inputHtml('bg-years', 'years', 'Program kaç yıl?', `1 ile ${YEARS_MAX} arası. Boş bırakırsanız ${DEFAULT_YEARS} yıl sayılır.`, state.years, 'yıl', String(DEFAULT_YEARS)) +
    inputHtml('bg-months', 'months', 'Yılda kaç ay yurt dışındasın?', `1 ile ${MONTHS_MAX} arası. Aylık kalemler bu sayıyla çarpılır; boşsa ${DEFAULT_MONTHS}.`, state.months, 'ay', String(DEFAULT_MONTHS)) +
    `</div>`;
  const groups = GROUPS.map((g) => {
    const keys = FIELD_KEYS.filter((k) => FIELDS[k].group === g.id);
    const inputs = keys
      .map((k) => {
        const def = FIELDS[k];
        const suffix = def.period === 'month' ? `${sym} / ay` : def.period === 'once' ? `${sym} bir kez` : `${sym} / yıl`;
        return inputHtml(`bg-${k}`, k, def.label, def.hint, state.values[k] ?? '', suffix);
      })
      .join('');
    return `<fieldset class="bg-group"><legend class="tool-label">${esc(g.title)}</legend><div class="bg-grid">${inputs}</div></fieldset>`;
  }).join('');
  const fx =
    `<fieldset class="bg-group"><legend class="tool-label">İsteğe bağlı: Türk lirası karşılığı</legend><div class="bg-grid">` +
    inputHtml('bg-fx', 'fx', `1 ${sym} kaç TL?`, 'Kendi bankanın ya da Merkez Bankası’nın güncel kurunu yaz. Araç kur bilgisi sunmaz; boş bırakırsan TL karşılığı gösterilmez.', state.fx, 'TL', 'Örn. 40,5') +
    `</div></fieldset>`;
  return duration + groups + fx;
}

function sourceLink(s: BudgetSource): string {
  return `<a class="link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)}</a>`;
}

function figureHtml(f: BudgetFigure): string {
  const fills = (f.fills ?? [])
    .map((fill, i) => `<button type="button" class="btn btn-soft btn-sm" data-bg-fill="${esc(f.id)}:${i}">${esc(fill.label)}</button>`)
    .join('');
  return (
    `<details class="bg-fig"><summary><span class="bg-fig-title">${esc(f.title)}</span><span class="bg-fig-value">${esc(f.value)}</span></summary>` +
    `<div class="bg-fig-body"><p>${esc(f.note)}</p>` +
    (f.derived ? `<p class="micro">${esc(f.derived)}</p>` : '') +
    `<p class="micro">Kaynak: ${sourceLink(f.source)} (erişim: ${esc(BUDGET_ACCESSED)}).</p>` +
    (fills ? `<div class="bg-fills">${fills}</div>` : '') +
    `</div></details>`
  );
}

/** The labelled reference figures of one country. Nothing here is filled in unless the visitor presses a button. */
export function referenceHtml(preset: BudgetPreset): string {
  const gaps = preset.gaps.length
    ? `<ul class="bg-gaps">${preset.gaps.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>`
    : '';
  return (
    `<div class="bg-ref"><h3 class="h3">${esc(preset.name)} için resmî kaynaklı rakamlar</h3>` +
    `<p class="micro mt-2">${esc(preset.intro)}</p>` +
    `<div class="bg-figs mt-4">${preset.figures.map((f) => figureHtml(f)).join('')}</div>` +
    (gaps ? `<p class="tool-label mt-4">Bu araçta boş bıraktıklarımız</p>${gaps}` : '') +
    `<p class="micro mt-3">Para birimi: ${esc(preset.currency)}. Rakamlar ${esc(BUDGET_ACCESSED)} tarihinde açılan sayfalardan alındı; başvurudan önce kaynağı yeniden kontrol et.</p></div>`
  );
}

function proofHtml(proofs: BudgetProof[], currency: BudgetPreset['currency']): string {
  if (proofs.length === 0) {
    return (
      `<div class="tool-meta"><p><strong>Vize için gösterilecek geçim tutarı:</strong> bu ülke için resmî bir tutarı bu araca eklemedik. ` +
      `Güncel tutarı konsolosluğun ya da ilgili bakanlığın sayfasından öğrenin.</p></div>`
    );
  }
  const blocks = proofs
    .map(
      (p) =>
        `<dl class="tool-lines"><div><dt>${esc(p.label)}</dt><dd>${esc(formatMoney(p.amount, currency))} / yıl</dd></div></dl>` +
        `<p class="micro">${esc(p.detail)}${p.derived ? ` Hesap: ${esc(p.derived)}` : ''} Kaynak: ${sourceLink(p.source)}.</p>`,
    )
    .join('');
  return `<p class="tool-label mt-4">Resmî geçim kanıtı (bilgi amaçlı)</p>${blocks}`;
}

function lineLabel(field: FieldKey, amountText: string, months: number): string {
  const def = FIELDS[field];
  const base = def.label.replace(/ \((yıllık|aylık|bir kez|yıllık toplam)\)$/u, '');
  if (def.period === 'month') return `${base} (${months} ay × ${amountText})`;
  if (def.period === 'once') return `${base} (bir kez)`;
  return base;
}

/** Result block shown before any personal data is asked. */
export function resultHtml(outcome: BudgetOutcome, state: BudgetFields, touched: boolean): string {
  const preset = presetOf(state.country);
  if (!outcome.ok) {
    const waiting = !touched || outcome.error === 'missing';
    return (
      `<div class="note-card">${waiting ? '<span class="illu-bg tool-wait-illu" aria-hidden="true"><img src="/illu/basvuru-teal.svg" alt="" width="320" height="240" loading="lazy"></span>' : ''}<h3 class="h3">${waiting ? 'Kalemleri yaz, toplam burada görünsün' : 'Sonuç hesaplanamadı'}</h3>` +
      `<p class="mt-2 text-[0.98rem] text-ink-700">${
        waiting
          ? 'Ülkeni seç, bildiğin kalemleri yaz; yazmadığın kalemler hesaba girmez.'
          : esc(errorText(outcome.error, outcome.field))
      }</p>${preset ? proofHtml(preset.proof, preset.currency) : ''}</div>`
    );
  }
  const r = outcome.result;
  const cur = r.currency;
  const m = (n: number) => formatMoney(n, cur);
  const lines = r.lines
    .map((l) => `<div><dt>${esc(lineLabel(l.field, m(l.amount), r.months))}</dt><dd>${esc(m(l.yearAmount))}</dd></div>`)
    .join('');
  const emptyNames = r.empty.map((k) => FIELDS[k].label.replace(/ \([^)]*\)$/u, '').toLowerCase());
  const emptyNote = r.empty.length
    ? `<p>Hesaba girmeyen (boş bıraktığın) kalemler: ${esc(emptyNames.join(', '))}.</p>`
    : '';
  const later = r.years > 1 ? `<div><dt>Sonraki her yıl (${r.years - 1} yıl)</dt><dd>${esc(m(r.recurringYear))}</dd></div>` : '';
  const tl =
    r.totalTry !== null && r.firstYearTry !== null
      ? `<p class="micro">Yazdığın kurla yaklaşık ${esc(formatTry(r.totalTry))} (ilk yıl ${esc(formatTry(r.firstYearTry))}).</p>`
      : '';
  const proofNote =
    r.proof && r.proof.below
      ? `<p>Yazdığın yıllık geçim gideri (${esc(m(r.proof.living))}) resmî geçim kanıtı tutarının (${esc(m(r.proof.required))}) altında. Vizede gösterilecek tutar senin planına göre değil, resmî tutara göre belirlenir.</p>`
      : '';
  return (
    `<div class="note-card tool-total"><p class="micro">${esc(preset?.name ?? '')} · ${r.years} yıl · ${r.months} ay / yıl</p>` +
    `<p class="micro">Tahmini toplam (programın tamamı)</p><p class="tool-total-num" data-bg-total>${esc(m(r.total))}</p>` +
    `<p class="micro">İlk yıl ${esc(m(r.firstYear))}, ilk yıl için aylık ortalama ${esc(m(r.monthlyAverage))}</p>${tl}` +
    `<dl class="tool-lines">${lines}` +
    `<div><dt>Her yıl tekrar eden gider</dt><dd>${esc(m(r.recurringYear))}</dd></div>` +
    (r.oneOff > 0 ? `<div><dt>Bir kez ödenenler (ilk yıla eklendi)</dt><dd>${esc(m(r.oneOff))}</dd></div>` : '') +
    later +
    `</dl>` +
    proofHtml(preset?.proof ?? [], cur) +
    `<div class="tool-meta">${emptyNote}${proofNote}` +
    `<p>Bu bir ön hesaptır; yazdığın tutarların toplamıdır. Kur değişir, ücretler her yıl güncellenir. Burs, indirim ve vergi hesaba katılmaz.</p></div></div>`
  );
}
