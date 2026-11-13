// Budget calculator driver. Anchor: data-cg="budget-calc" on the tool section. Inside it:
// `[data-bg-countries]` (country chips), `[data-bg-reference]` (labelled official figures with fill
// buttons), `[data-bg-fields]` (inputs `[data-bg-field=<key>]` and their `[data-bg-err=<key>]` lines),
// `[data-bg-result]`, `[data-bg-clear]` and the lead form's hidden `#f-calc`. The server rendered the
// first state with the same view functions (src/components/tools/budget-view.ts); this module recomputes
// with budget-math.ts on every input. Each country keeps its own typed values in memory (amounts of
// different currencies are never mixed). `?ulke=<id>` preselects a country. Nothing is stored.
// Analytics (consent-first): calculator_start on the first input, calculator_result once after it settles.
import type { BootContext } from './boot';
import { BUDGET_PRESETS, FIELD_KEYS, presetOf, type FieldKey } from '@/data/budgetPresets';
import { budgetCalcPayload, calculate, formatNumber, type BudgetFieldId, type BudgetFields } from '@/components/tools/budget-math';
import { EMPTY_FIELDS, countryChipsHtml, fieldError, fieldsHtml, referenceHtml, resultHtml } from '@/components/tools/budget-view';
import { track } from '@/lib/lead/analytics';

const ALL_FIELDS: BudgetFieldId[] = ['years', 'months', ...FIELD_KEYS, 'fx'];

export default function initBudgetCalc(els: HTMLElement[], _ctx: BootContext): void {
  els.forEach(bind);
}

function bind(root: HTMLElement): void {
  const chipsEl = root.querySelector<HTMLElement>('[data-bg-countries]');
  const refEl = root.querySelector<HTMLElement>('[data-bg-reference]');
  const fieldsEl = root.querySelector<HTMLElement>('[data-bg-fields]');
  const resultEl = root.querySelector<HTMLElement>('[data-bg-result]');
  const calcInput = root.querySelector<HTMLInputElement>('#f-calc');
  if (!chipsEl || !refEl || !fieldsEl || !resultEl) return;

  const params = new URLSearchParams(window.location.search);
  let country = presetOf(params.get('ulke'))?.id ?? BUDGET_PRESETS[0].id;
  const store = new Map<string, BudgetFields>();
  const stateOf = (id: string): BudgetFields => {
    let s = store.get(id);
    if (!s) {
      s = EMPTY_FIELDS(id);
      store.set(id, s);
    }
    return s;
  };
  let started = false;
  let settle = 0;

  const input = (key: BudgetFieldId) => fieldsEl.querySelector<HTMLInputElement>(`[data-bg-field="${key}"]`);

  /** Copies the DOM inputs into the state of the current country. */
  const readInputs = (): BudgetFields => {
    const s = stateOf(country);
    s.years = input('years')?.value ?? '';
    s.months = input('months')?.value ?? '';
    s.fx = input('fx')?.value ?? '';
    s.values = {};
    for (const key of FIELD_KEYS) {
      const v = input(key)?.value ?? '';
      if (v.trim() !== '') s.values[key] = v;
    }
    return s;
  };

  const anyText = (s: BudgetFields) => s.years.trim() !== '' || s.months.trim() !== '' || s.fx.trim() !== '' || Object.keys(s.values).length > 0;

  const renderResult = () => {
    const s = readInputs();
    const outcome = calculate(s);
    const typed = anyText(s);
    for (const key of ALL_FIELDS) {
      const el = fieldsEl.querySelector<HTMLElement>(`[data-bg-err="${key}"]`);
      const field = input(key);
      if (!el || !field) continue;
      const text = fieldError(outcome, key);
      const hidden = text === '' || (field.value.trim() === '' && !outcome.ok && outcome.error === 'missing');
      el.textContent = hidden ? '' : text;
      el.hidden = hidden;
      field.setAttribute('aria-invalid', hidden ? 'false' : 'true');
    }
    resultEl.innerHTML = resultHtml(outcome, s, typed);
    if (calcInput) calcInput.value = typed ? JSON.stringify(budgetCalcPayload(s, outcome)) : '';
    return outcome;
  };

  const queueResultEvent = () => {
    window.clearTimeout(settle);
    settle = window.setTimeout(() => {
      const outcome = calculate(readInputs());
      track('calculator_result', { tool: 'budget-calc', country, ok: outcome.ok });
    }, 1500);
  };

  const touch = () => {
    if (!started) {
      started = true;
      track('calculator_start', { tool: 'budget-calc', country });
    }
    renderResult();
    queueResultEvent();
  };

  /** Re-renders chips, reference panel and fields for the current country. */
  const renderCountry = () => {
    const preset = presetOf(country);
    if (!preset) return;
    chipsEl.innerHTML = countryChipsHtml(country);
    refEl.innerHTML = referenceHtml(preset);
    fieldsEl.innerHTML = fieldsHtml(preset, stateOf(country));
    renderResult();
  };

  chipsEl.addEventListener('click', (event) => {
    const chip = (event.target as HTMLElement).closest<HTMLElement>('[data-bg-country]');
    const next = presetOf(chip?.dataset.bgCountry)?.id;
    if (!chip || !next || next === country) return;
    readInputs();
    country = next;
    renderCountry();
    chipsEl.querySelector<HTMLElement>(`[data-bg-country="${next}"]`)?.focus({ preventScroll: true });
    track('calculator_country', { tool: 'budget-calc', country });
  });

  fieldsEl.addEventListener('input', (event) => {
    if ((event.target as HTMLElement).matches('[data-bg-field]')) touch();
  });

  refEl.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>('[data-bg-fill]');
    if (!button) return;
    const [figureId, index] = (button.dataset.bgFill ?? '').split(':');
    const fill = presetOf(country)?.figures.find((f) => f.id === figureId)?.fills?.[Number(index)];
    if (!fill) return;
    for (const [key, amount] of Object.entries(fill.set) as Array<[FieldKey, number]>) {
      const field = input(key);
      if (field) field.value = formatNumber(amount);
    }
    touch();
  });

  root.querySelector('[data-bg-clear]')?.addEventListener('click', () => {
    store.set(country, EMPTY_FIELDS(country));
    renderCountry();
    input('tuition')?.focus({ preventScroll: true });
  });

  renderCountry();
}
