// Language-school price calculator driver. Anchor: data-cg="price-calc" on the tool section, which
// holds `script[data-price-model]` (rows, labels, sample flag), `[data-pc-controls]` and
// `[data-pc-result]`. The server rendered the first state with the same view functions
// (src/components/tools/price-view.ts); this module recomputes with price-math.ts on every change.
// The live total shows before any personal data is asked; the lead carries `calc` (#f-calc).
// Analytics (consent-first): calculator_start on the first change, calculator_result once after it settles.
// Rows: inline for a pinned (campus) calculator; otherwise `rows` is empty and `rowsSrc` names a static
// rows file, fetched at once on boot. A click or slider move before it arrives is applied when it does.
// If the file cannot be loaded, the server-rendered quote stays, a short note says so, and the next
// interaction retries.
import type { BootContext } from './boot';
import { calcPayload, normalizeSelection, quote, type PriceRow, type Selection } from '@/components/tools/price-math';
import { controlsHtml, resultHtml, stayHtml, type PriceModel } from '@/components/tools/price-view';
import { track } from '@/lib/lead/analytics';

export default function initPriceCalc(els: HTMLElement[], ctx: BootContext): void {
  els.forEach((root) => bind(root, ctx));
}

function readModel(root: HTMLElement): PriceModel | null {
  const el = root.querySelector('script[data-price-model]');
  try {
    const model = el?.textContent ? (JSON.parse(el.textContent) as PriceModel) : null;
    if (!model || !Array.isArray(model.rows)) return null;
    return model.rows.length > 0 || typeof model.rowsSrc === 'string' ? model : null;
  } catch {
    return null;
  }
}

/** Rows of a rows file, or null when it cannot be fetched or is not a non-empty array. */
export async function fetchRows(src: string, fetcher: typeof fetch = fetch): Promise<PriceRow[] | null> {
  try {
    const res = await fetcher(src, { credentials: 'same-origin' });
    if (!res.ok) return null;
    const rows: unknown = await res.json();
    return Array.isArray(rows) && rows.length > 0 ? (rows as PriceRow[]) : null;
  } catch {
    return null;
  }
}

export const LOAD_ERROR = 'Fiyat listesi yüklenemedi, seçimin şu an hesaplanamıyor. Sayfayı yenileyip tekrar dene ya da formu doldur, fiyatı biz hesaplayıp gönderelim.';

function bind(root: HTMLElement, _ctx: BootContext): void {
  const model = readModel(root);
  const controlsEl = root.querySelector<HTMLElement>('[data-pc-controls]');
  const resultEl = root.querySelector<HTMLElement>('[data-pc-result]');
  const calcInput = root.querySelector<HTMLInputElement>('#f-calc');
  if (!model || !controlsEl || !resultEl) return;
  const inline = model.rows.length > 0;

  const country = root.querySelector<HTMLElement>('[data-pc-root]')?.dataset.pcCountry;
  const initial = country ? { country } : {};
  let sel: Selection = normalizeSelection(model.rows, initial);
  let started = false;
  let settle = 0;

  const showResult = () => {
    const q = quote(model.rows, sel);
    resultEl.innerHTML = resultHtml(model, q, sel);
    if (calcInput) calcInput.value = JSON.stringify(calcPayload(sel, q, q?.row.sample ?? model.sample));
  };
  const showControls = () => {
    controlsEl.innerHTML = controlsHtml(model, sel);
  };
  const touched = () => {
    if (!started) {
      started = true;
      track('calculator_start');
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        const q = quote(model.rows, sel);
        track('calculator_result', { country: sel.country, weeks: sel.weeks, priced: q !== null });
      }, 1500);
    }
  };

  // Resolves true once model.rows holds the rows. A failed fetch resolves false, shows the note and is
  // retried by the next interaction.
  let loading: Promise<boolean> | null = null;
  let note: HTMLElement | null = null;
  const ready = (): Promise<boolean> => {
    if (model.rows.length > 0) return Promise.resolve(true);
    if (!loading) {
      loading = fetchRows(model.rowsSrc ?? '').then((rows) => {
        if (rows) {
          model.rows = rows;
          // Interactions wait for this, so the selection is still the initial one here.
          sel = normalizeSelection(model.rows, initial);
          note?.remove();
          note = null;
          return true;
        }
        loading = null;
        if (!note) {
          note = document.createElement('p');
          note.className = 'tool-note';
          note.dataset.tone = 'warning';
          note.setAttribute('role', 'status');
          note.dataset.pcLoadError = '';
          note.textContent = LOAD_ERROR;
          controlsEl.after(note);
        }
        return false;
      });
    }
    return loading;
  };
  // Runs at once when the rows are there (inline rows), else after they arrive; skipped if they fail.
  const withRows = (fn: () => void) => {
    if (model.rows.length > 0) fn();
    else void ready().then((ok) => ok && fn());
  };

  controlsEl.addEventListener('click', (event) => {
    const chip = (event.target as HTMLElement | null)?.closest<HTMLElement>('button[data-field]');
    if (!chip || !controlsEl.contains(chip)) return;
    const field = chip.dataset.field as keyof Selection;
    const value = chip.dataset.value ?? '';
    withRows(() => {
      sel = normalizeSelection(model.rows, { ...sel, [field]: value });
      touched();
      showControls();
      showResult();
      controlsEl.querySelector<HTMLElement>(`button[data-field="${field}"][aria-pressed="true"]`)?.focus({ preventScroll: true });
    });
  });

  controlsEl.addEventListener('input', (event) => {
    const input = event.target as HTMLInputElement | null;
    if (!input || input.dataset.field !== 'weeks') return;
    withRows(() => {
      sel = normalizeSelection(model.rows, { ...sel, weeks: Number(input.value) });
      const out = controlsEl.querySelector('[data-pc-weeks-out]');
      if (out) out.textContent = `${sel.weeks} hafta`;
      const stay = controlsEl.querySelector<HTMLElement>('[data-pc-stay]');
      if (stay) stay.innerHTML = stayHtml(model, sel);
      touched();
      showResult();
    });
  });

  if (inline) {
    showControls();
    showResult();
    return;
  }
  // The server already rendered these controls and this result for the same rows and selection, so only
  // the lead's `calc` value is filled once the rows arrive (no re-render that could move focus).
  void ready().then((ok) => {
    if (ok && !started) showResult();
  });
}
