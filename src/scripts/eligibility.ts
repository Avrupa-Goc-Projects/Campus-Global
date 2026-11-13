// Eligibility tool driver (/araclar/uygunluk-kontrolu/). Anchor: data-cg="eligibility" on the tool
// section. The server renders step 1; this module renders every later state with the same view
// functions (src/components/tools/eligibility-view.ts) and keeps the rules in src/data/uniMatch.ts.
//
// Flow (port of the live UniMatchTool, plan 11.5): one question block at a time, "Uygun ülkeleri bul"
// when every needed answer is in, the result first, and only then the lead form (the form is shown
// without JS, so the page still has a way to reach CG). The lead carries `calc` (JSON in #f-calc).
// Analytics (consent-first, src/lib/lead/analytics.ts): eligibility_start, eligibility_complete.
import type { BootContext } from './boot';
import { applyChoice, calcPayload, emptyAnswers, evaluate, type Answers, type EligibilityResult, type StepId } from '@/data/uniMatch';
import { calculateButtonHtml, canCalculate, resultHtml, type CountryLinks, stepsHtml, stepsHtmlEditing } from '@/components/tools/eligibility-view';
import { track } from '@/lib/lead/analytics';

interface State {
  answers: Answers;
  editing: StepId | null;
  result: EligibilityResult | null;
  started: boolean;
}

export default function initEligibility(els: HTMLElement[], ctx: BootContext): void {
  els.forEach((root) => bind(root, ctx));
}

function bind(root: HTMLElement, ctx: BootContext): void {
  const stepsEl = root.querySelector<HTMLElement>('[data-el-steps]');
  const actionEl = root.querySelector<HTMLElement>('[data-el-action]');
  const resultEl = root.querySelector<HTMLElement>('[data-el-result]');
  if (!stepsEl || !actionEl || !resultEl) return;
  const hintEl = root.querySelector<HTMLElement>('[data-el-hint]');
  const form = root.querySelector<HTMLElement>('#lead-form');
  const calcInput = root.querySelector<HTMLInputElement>('#f-calc');
  const links = readLinks(root.querySelector<HTMLElement>('[data-el-links]'));

  const state: State = { answers: { ...emptyAnswers }, editing: null, result: null, started: false };

  const render = (focusQuestion: boolean) => {
    stepsEl.innerHTML = state.editing ? stepsHtmlEditing(state.answers, state.editing) : stepsHtml(state.answers);
    actionEl.innerHTML = canCalculate(state.answers) ? calculateButtonHtml(state.answers) : '';
    if (focusQuestion) {
      const q = stepsEl.querySelector<HTMLElement>('.poll-q');
      if (q) {
        q.tabIndex = -1;
        q.focus({ preventScroll: true });
      }
    }
  };

  const showResult = () => {
    const shown = state.result !== null;
    resultEl.innerHTML = resultHtml(state.result, links);
    resultEl.hidden = !shown;
    if (hintEl) hintEl.hidden = shown;
    if (form) form.hidden = !shown;
    if (calcInput) calcInput.value = state.result ? JSON.stringify(calcPayload(state.answers, state.result)) : '';
  };

  root.addEventListener('click', (event) => {
    const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-choice], [data-action]');
    if (!target || !root.contains(target)) return;
    if (target.dataset.choice !== undefined && target.dataset.step) {
      if (!state.started) {
        state.started = true;
        track('eligibility_start');
      }
      state.answers = applyChoice(state.answers, target.dataset.step, target.dataset.choice);
      state.editing = null;
      state.result = null;
      showResult();
      render(true);
      return;
    }
    if (target.dataset.action === 'edit' && target.dataset.step) {
      state.editing = target.dataset.step as StepId;
      render(true);
      return;
    }
    if (target.dataset.action === 'calculate') {
      state.result = evaluate(state.answers);
      showResult();
      track('eligibility_complete', {
        result_kind: state.result.kind,
        result_count: state.result.kind === 'list' ? state.result.countries.length : 0,
      });
      window.setTimeout(() => resultEl.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth', block: 'start' }), 50);
    }
  });

  showResult();
  render(false);
}

/** Country page links computed at build time (data-el-links JSON); anything unexpected means no links. */
function readLinks(el: HTMLElement | null): CountryLinks {
  try {
    const parsed: unknown = JSON.parse(el?.dataset.elLinks ?? '{}');
    if (!parsed || typeof parsed !== 'object') return {};
    return Object.fromEntries(Object.entries(parsed).filter(([, v]) => typeof v === 'string' && v.startsWith('/'))) as CountryLinks;
  } catch {
    return {};
  }
}
