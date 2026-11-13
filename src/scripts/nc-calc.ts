// NC calculator driver. Anchor: data-cg="nc-calc" on the tool section. It holds the three fields
// `[data-nc-field=nmax|nmin|nd]`, their error lines `[data-nc-err]`, the result container
// `[data-nc-result]` and the lead form's hidden `#f-calc`. The server rendered the empty state with
// the same view function (src/components/tools/nc-view.ts); this module recomputes with nc-math.ts
// on every input. The result shows before any personal data is asked; the lead carries `calc`.
// Analytics (consent-first): calculator_start on the first input, calculator_result once after it settles.
import type { BootContext } from './boot';
import { convertText, ncCalcPayload } from '@/components/tools/nc-math';
import { fieldError, resultHtml, type NcFieldKey } from '@/components/tools/nc-view';
import { track } from '@/lib/lead/analytics';

const KEYS: NcFieldKey[] = ['nmax', 'nmin', 'nd'];
/** Illustrative numbers only (not any country's official reference values). */
const EXAMPLE = { nmax: '10', nmin: '5', nd: '8' };

export default function initNcCalc(els: HTMLElement[], _ctx: BootContext): void {
  els.forEach(bind);
}

function bind(root: HTMLElement): void {
  const inputs = {} as Record<NcFieldKey, HTMLInputElement>;
  const errs = {} as Record<NcFieldKey, HTMLElement>;
  for (const key of KEYS) {
    const input = root.querySelector<HTMLInputElement>(`[data-nc-field="${key}"]`);
    const err = root.querySelector<HTMLElement>(`[data-nc-err="${key}"]`);
    if (!input || !err) return;
    inputs[key] = input;
    errs[key] = err;
  }
  const resultEl = root.querySelector<HTMLElement>('[data-nc-result]');
  const calcInput = root.querySelector<HTMLInputElement>('#f-calc');
  if (!resultEl) return;

  const touched = new Set<NcFieldKey>();
  let started = false;
  let settle = 0;

  const read = () => ({ nmax: inputs.nmax.value, nmin: inputs.nmin.value, nd: inputs.nd.value });

  const render = () => {
    const fields = read();
    const outcome = convertText(fields);
    const anyText = KEYS.some((k) => fields[k].trim() !== '');
    for (const key of KEYS) {
      // A field shows its error only after the visitor typed in it (an empty field stays quiet).
      const text = touched.has(key) && (fields[key].trim() !== '' || !outcome.ok) ? fieldError(outcome, key) : '';
      const hidden = text === '' || (outcome.ok === false && outcome.error === 'missing');
      errs[key].textContent = hidden ? '' : text;
      errs[key].hidden = hidden;
      inputs[key].setAttribute('aria-invalid', hidden ? 'false' : 'true');
    }
    resultEl.innerHTML = resultHtml(outcome, fields, anyText);
    if (calcInput) calcInput.value = anyText ? JSON.stringify(ncCalcPayload(fields, outcome)) : '';
    return outcome;
  };

  const queueResultEvent = () => {
    window.clearTimeout(settle);
    settle = window.setTimeout(() => {
      const outcome = convertText(read());
      track('calculator_result', { tool: 'nc-calc', ok: outcome.ok });
    }, 1500);
  };

  const touch = (key: NcFieldKey) => {
    touched.add(key);
    if (!started) {
      started = true;
      track('calculator_start', { tool: 'nc-calc' });
    }
    render();
    queueResultEvent();
  };

  for (const key of KEYS) inputs[key].addEventListener('input', () => touch(key));

  root.querySelector('[data-nc-example]')?.addEventListener('click', () => {
    for (const key of KEYS) inputs[key].value = EXAMPLE[key];
    KEYS.forEach((k) => touched.add(k));
    if (!started) {
      started = true;
      track('calculator_start', { tool: 'nc-calc' });
    }
    render();
    queueResultEvent();
  });

  root.querySelector('[data-nc-clear]')?.addEventListener('click', () => {
    for (const key of KEYS) inputs[key].value = '';
    touched.clear();
    render();
    inputs.nmax.focus({ preventScroll: true });
  });

  render();
}
