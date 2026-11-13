// Shared selection store (mock J3, index.html lines 1405-1436, plus the site.js patches askTarget()
// and the CG_PAGE prefill). One module singleton holds the chosen program, country and who
// (student or parent). Every change updates the mock DOM contract and dispatches a `cg:select`
// CustomEvent on document, so the chooser, the story viewer, the process tabs and the forms
// (WP-13 forms.ts) stay in step without importing each other.
//
// Canonical program values are lines.json ids (LineId: dil, uni, yl, ...). The mock DOM carries
// mock keys (data-program="universite"); toLineId() maps them through lines.json `mockKey`.
//
// DOM contract written here (kept from the mock):
//   .poll-opt[data-program]  aria-pressed + its aria-controls detail panel
//   #q-program-text, #q-program-change  (QuestionForm chip)
//   #f-program, #f-country selects (LeadForm, WP-13), #lead-form [data-who], [data-l-student]
//   input[data-store="program|country|who"]  hidden inputs of the forms (no-JS POST carries them)
import lines from '@/data/lines.json';

export type Who = 'student' | 'parent';

export interface Selection {
  /** LineId, or '' when nothing is chosen. Unknown mock keys (teach, kararsiz) pass through. */
  program: string;
  country: string;
  who: Who;
}

export interface SelectEventDetail extends Selection {
  changed: 'program' | 'country' | 'who';
}

interface LineRow {
  id: string;
  title: string;
  mockKey: string | null;
}

const rows = lines as LineRow[];
const byMockKey = new Map<string, string>(rows.filter((l) => l.mockKey).map((l) => [l.mockKey as string, l.id]));
const titles = new Map<string, string>(rows.map((l) => [l.id, l.title]));

// Mock PROGRAM_NAMES entries that have no line id.
const extraNames: Record<string, string> = { teach: 'Teach in USA', kararsiz: 'Henüz karar vermedim' };

/** Maps a mock key (universite) or a LineId (uni) to the LineId. Unknown values pass through. */
export function toLineId(value: string | null | undefined): string {
  if (!value) return '';
  if (titles.has(value)) return value;
  return byMockKey.get(value) ?? value;
}

/** The mock key of a LineId (uni -> universite), or the value itself when it has none. */
export function mockKeyOf(id: string): string {
  return rows.find((l) => l.id === id)?.mockKey ?? id;
}

/** Display name for the QuestionForm chip ("Seçtiğin yol: ..."). */
export function programName(value: string): string {
  const id = toLineId(value);
  return titles.get(id) ?? extraNames[id] ?? id;
}

const state: Selection = { program: '', country: '', who: 'student' };

export function getSelection(): Selection {
  return { ...state };
}

function emit(changed: SelectEventDetail['changed']): void {
  document.dispatchEvent(new CustomEvent<SelectEventDetail>('cg:select', { detail: { ...state, changed } }));
}

function setHidden(field: keyof Selection, value: string): void {
  document.querySelectorAll<HTMLInputElement>(`input[data-store="${field}"]`).forEach((i) => {
    i.value = value;
  });
}

function selectOption(sel: HTMLSelectElement | null, candidates: string[], byText = false): void {
  if (!sel) return;
  const opts = Array.from(sel.options);
  for (const c of candidates) {
    if (!c) continue;
    const hit =
      opts.find((o) => o.value === c) ??
      (byText ? opts.find((o) => o.text.trim().toLocaleLowerCase('tr') === c.toLocaleLowerCase('tr')) : undefined);
    if (hit) {
      sel.value = hit.value;
      return;
    }
  }
}

/** Mock setProgram(): chooser state, QuestionForm chip, LeadForm select, hidden inputs. */
export function setProgram(value: string | null | undefined): void {
  state.program = toLineId(value);
  document.querySelectorAll<HTMLButtonElement>('.poll-opt[data-program]').forEach((b) => {
    const on = state.program !== '' && toLineId(b.dataset.program) === state.program;
    b.setAttribute('aria-pressed', String(on));
    const d = document.getElementById(b.getAttribute('aria-controls') ?? '');
    if (d) d.hidden = !on;
  });
  const t = document.getElementById('q-program-text');
  const ch = document.getElementById('q-program-change');
  const chip = document.getElementById('q-program');
  if (t) t.textContent = state.program ? `Seçtiğin yol: ${programName(state.program)}` : '';
  if (chip) chip.hidden = !state.program;
  if (ch) ch.hidden = !state.program;
  if (state.program) {
    selectOption(document.getElementById('f-program') as HTMLSelectElement | null, [state.program, mockKeyOf(state.program)]);
  }
  setHidden('program', state.program);
  emit('program');
}

/** Mock setCountry(): matches the LeadForm country option by value, then by visible text. */
export function setCountry(value: string | null | undefined): void {
  state.country = value ?? '';
  if (state.country) {
    const slug = state.country
      .toLocaleLowerCase('tr')
      .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    selectOption(document.getElementById('f-country') as HTMLSelectElement | null, [state.country, slug], true);
  }
  setHidden('country', state.country);
  emit('country');
}

/** Mock setWho(): LeadForm toggle, sen/siz labels, hidden inputs. */
export function setWho(value: string | null | undefined): void {
  state.who = value === 'parent' ? 'parent' : 'student';
  document.querySelectorAll<HTMLElement>('#lead-form [data-who]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.who === state.who));
  });
  document.querySelectorAll<HTMLElement>('[data-l-student]').forEach((el) => {
    const next = state.who === 'parent' ? el.dataset.lParent : el.dataset.lStudent;
    if (next !== undefined) el.textContent = next;
  });
  setHidden('who', state.who);
  emit('who');
}

function prefersReduced(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Mock goTo(): smooth scroll to a section, then focus a field without scrolling again. */
export function goTo(selector: string, focusSelector?: string): boolean {
  const el = document.querySelector(selector);
  if (!el) return false;
  const reduced = prefersReduced();
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  if (focusSelector) {
    setTimeout(() => {
      const f = document.querySelector<HTMLElement>(focusSelector);
      if (f) f.focus({ preventScroll: true });
    }, reduced ? 0 : 500);
  }
  return true;
}

/** site.js askTarget(): the short form when the page has one, else the full form, else null. */
export function askTarget(): [string, string] | null {
  if (document.getElementById('soru')) return ['#soru', '#q-name'];
  if (document.getElementById('ucretsiz-danismanlik')) return ['#ucretsiz-danismanlik', '#f-name'];
  return null;
}

/** Target of a "Ücretsiz danışmanlık al" CTA: the full form, else the short form, else null. */
export function leadTarget(): [string, string] | null {
  if (document.getElementById('ucretsiz-danismanlik')) return ['#ucretsiz-danismanlik', '#f-name'];
  if (document.getElementById('soru')) return ['#soru', '#q-name'];
  return null;
}

let initialised = false;

/**
 * Binds the shared triggers once per page and applies the page prefill (#cg-page program,
 * country, who; replaces window.CG_PAGE). Idempotent: chooser.ts, viewer.ts, process.ts and
 * WP-13 forms.ts may all call it.
 */
export function initStore(page: { program?: string; country?: string; who?: string } = {}): void {
  if (initialised || typeof document === 'undefined') return;
  initialised = true;
  document.addEventListener('click', (e) => {
    const target = e.target as Element | null;
    if (!target?.closest) return;
    const ask = target.closest<HTMLElement>('[data-ask]');
    if (ask) {
      const t = askTarget();
      if (t) {
        e.preventDefault();
        goTo(...t);
      }
      return;
    }
    const prog = target.closest<HTMLAnchorElement>('a[data-program]');
    if (prog) setProgram(prog.dataset.program);
    const who = target.closest<HTMLElement>('a[data-who], #lead-form [data-who]');
    if (who) setWho(who.dataset.who);
  });
  if (page.program) setProgram(page.program);
  if (page.country) setCountry(page.country);
  if (page.who) setWho(page.who);
}

/** Test helper: back to the empty state and unbound. */
export function resetStore(): void {
  state.program = '';
  state.country = '';
  state.who = 'student';
  initialised = false;
}
