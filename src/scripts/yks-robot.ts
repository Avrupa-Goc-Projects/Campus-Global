// YKS robot driver (/araclar/yks-ile-almanya-tercih-robotu/). Anchor: data-cg="yks-robot" on the tool
// section. The server rendered step 1 with the view functions (src/components/tools/yks-robot-view.ts);
// this module keeps the state, re-renders the regions with the same functions and talks to the lead
// client. Flow and timings follow Avrupa Göç's robot: NC screen 1.9 s, scene 1.9 s, "Listeyi yenile"
// 1.1 s, department chip 0.7 s, unlock 1.5 s (all short when the visitor prefers reduced motion).
// The unlock is remembered in localStorage for 30 days (AG's ag_profile), through the safe store; the
// cookie page (/cerez-politikasi/) says so. The gate has AG's two steps: role, name and phone, then
// e-mail, high school type and English level (sent inside calc.profile).
// Analytics (consent-first): calculator_start, calculator_result, yks_robot_* events, form_start.
import type { BootContext } from './boot';
import { MAX_FIELDS, isFieldKey, type FieldKey } from '@/data/yks-robot/fields';
import {
  calculateNc, checkScore, emailOk, matchRobot, robotCalcPayload, toggleField,
  type RobotMatch, type RobotProfile,
} from '@/components/tools/yks-robot-math';
import { CHECK_ICON } from '@/components/tools/html';
import {
  doneHtml, gateTexts, mainHtml, sceneState, sceneSub, stepperHtml, summaryHtml, trDetailText, wizardHtml,
  type Step, type ViewState,
} from '@/components/tools/yks-robot-view';
import { captureAttribution, readAttribution } from '@/lib/lead/attribution';
import { flushParkedEvent, track } from '@/lib/lead/analytics';
import { submitLead, type SubmitResult } from '@/lib/lead/client';
import { countryValue, programValue } from '@/lib/lead/options';
import { getConsent } from '@/lib/lead/analytics';
import { collectMetaFields } from '@/lib/lead/meta';
import { buildPayload, newLeadId, type LeadPayload } from '@/lib/lead/payload';
import { local, readJson, writeJson, type SafeStore } from '@/lib/lead/storage';
import { nameOk, phoneOk, toE164 } from '@/lib/lead/validate';

export const PROFILE_KEY = 'cg-yks-robot';
export const PROFILE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export interface StoredProfile {
  v: 1;
  unlocked: true;
  ts: number;
  name: string;
  /** E.164, needed to send a card's question without asking again. */
  phone: string;
  who: 'student' | 'parent';
}

/** The remembered unlock, or null (missing, malformed, older than 30 days, or storage blocked). */
export function loadProfile(store: SafeStore = local, now: number = Date.now()): StoredProfile | null {
  const p = readJson<Partial<StoredProfile>>(store, PROFILE_KEY);
  if (!p || p.v !== 1 || p.unlocked !== true || typeof p.name !== 'string' || typeof p.phone !== 'string' || typeof p.ts !== 'number') return null;
  if (now - p.ts > PROFILE_TTL_MS) {
    store.remove(PROFILE_KEY);
    return null;
  }
  return { v: 1, unlocked: true, ts: p.ts, name: p.name, phone: p.phone, who: p.who === 'parent' ? 'parent' : 'student' };
}

export function saveProfile(p: Omit<StoredProfile, 'v' | 'unlocked' | 'ts'>, store: SafeStore = local, now: number = Date.now()): boolean {
  return writeJson(store, PROFILE_KEY, { v: 1, unlocked: true, ts: now, ...p } satisfies StoredProfile);
}

export interface RobotDeps {
  submit: (payload: LeadPayload) => Promise<SubmitResult>;
  store: SafeStore;
  /** Timer scale: 1 normally, small for reduced motion and tests. */
  speed: number;
}

const realDeps = (ctx: BootContext): RobotDeps => ({
  submit: (payload) => submitLead(payload),
  store: local,
  speed: ctx.reduced ? 0.15 : 1,
});

export default function initYksRobot(els: HTMLElement[], ctx: BootContext): void {
  const deps = realDeps(ctx);
  els.forEach((root) => bindRobot(root, deps, ctx.reduced));
}

interface Els {
  stepper: HTMLElement;
  wizard: HTMLElement;
  results: HTMLElement;
  summary: HTMLElement;
  main: HTMLElement;
  gateBox: HTMLElement;
  gate: HTMLFormElement;
  gateTitle: HTMLElement | null;
  gateSub: HTMLElement | null;
  gateError: HTMLElement | null;
  unlocking: HTMLElement;
  done: HTMLElement;
  name: HTMLInputElement;
  phone: HTMLInputElement;
  email: HTMLInputElement | null;
  step1: HTMLElement | null;
  step2: HTMLElement | null;
  stepLabel: HTMLElement | null;
  step2Err: HTMLElement | null;
  whoInput: HTMLInputElement | null;
  live: HTMLElement | null;
}

/** Optional parts: older markup (and the tests' small DOM) may leave them out. */
const OPTIONAL = ['gateTitle', 'gateSub', 'gateError', 'email', 'step1', 'step2', 'stepLabel', 'step2Err', 'whoInput', 'live'];

function find(root: HTMLElement): Els | null {
  const q = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel) as T | null;
  const els = {
    stepper: q('[data-yr-stepper]'),
    wizard: q('[data-yr-wizard]'),
    results: q('[data-yr-results]'),
    summary: q('[data-yr-summary]'),
    main: q('[data-yr-main]'),
    gateBox: q('[data-yr-gate-box]'),
    gate: q<HTMLFormElement>('form[data-yr-gate]'),
    gateTitle: q('[data-yr-gate-title]'),
    gateSub: q('[data-yr-gate-sub]'),
    gateError: q('[data-yr-gate-error]'),
    unlocking: q('[data-yr-unlocking]'),
    done: q('[data-yr-done]'),
    name: q<HTMLInputElement>('#yr-name'),
    phone: q<HTMLInputElement>('#yr-phone'),
    email: q<HTMLInputElement>('#yr-email'),
    step1: q('[data-yr-gate-step="1"]'),
    step2: q('[data-yr-gate-step="2"]'),
    stepLabel: q('[data-yr-gate-step-label]'),
    step2Err: q('[data-yr-step2-err]'),
    whoInput: q<HTMLInputElement>('input[data-yr-who-input]'),
    live: q('[data-yr-live]'),
  };
  for (const [k, v] of Object.entries(els)) if (!v && !OPTIONAL.includes(k)) return null;
  return els as Els;
}

/** Binds one robot. Exported for tests (linkedom), which pass their own deps. */
export function bindRobot(root: HTMLElement, deps: RobotDeps, reduced = false): void {
  const els = find(root);
  if (!els || root.dataset.yrBound === '1') return;
  root.dataset.yrBound = '1';
  const win = root.ownerDocument.defaultView ?? window;
  const sourceLabel = root.dataset.yrSource ?? '';
  const profile = loadProfile(deps.store);

  const s: ViewState & { who: 'student' | 'parent'; phoneE164: string } = {
    step: 1, year: '2026', type: '', score: '', nc: null, picked: [], applied: [], trApplied: null,
    trBusy: false, refreshing: false, unlocked: Boolean(profile), unlocking: false, returning: Boolean(profile),
    name: profile?.name ?? '', askedUni: null, askedSent: {}, pct: 0, phase: 0,
    who: profile?.who ?? 'student', phoneE164: profile?.phone ?? '',
  };
  /** Gate form: AG's two steps (role, name, phone -> e-mail, high school, English). */
  const gate = { step: 1 as 1 | 2, lise: '', eng: '', profile: null as RobotProfile | null };
  const timers: number[] = [];
  let sceneTimer = 0;
  let started = false;
  let formStarted = false;
  const later = (ms: number, fn: () => void) => timers.push(win.setTimeout(fn, Math.round(ms * deps.speed)));
  const clearTimers = () => {
    timers.splice(0).forEach((t) => win.clearTimeout(t));
    win.clearInterval(sceneTimer);
  };

  let memoKey = '';
  let memo: RobotMatch | null = null;
  const appliedFields = () => (s.applied.length ? s.applied : s.picked);
  const match = (): RobotMatch => {
    const key = `${[...appliedFields()].sort().join(',')}|${s.type}|${s.score}|${s.trApplied ?? ''}`;
    if (!memo || key !== memoKey) {
      memo = matchRobot({ applied: appliedFields(), type: s.type, score: s.score, trApplied: s.trApplied });
      memoKey = key;
    }
    return memo;
  };

  const start = () => {
    if (started) return;
    started = true;
    track('calculator_start', { tool: 'yks-robot' });
  };

  /** Replaces a region and gives focus back to the control the visitor was on. */
  const swap = (el: HTMLElement, html: string) => {
    const active = root.ownerDocument.activeElement as HTMLElement | null;
    const keys = ['yrField', 'yrToggle', 'yrTr', 'yrAsk', 'yrAction', 'yrFocus'] as const;
    const hit = active && el.contains(active) ? keys.find((k) => active.dataset[k] !== undefined) : undefined;
    const value = hit ? active!.dataset[hit] : undefined;
    el.innerHTML = html;
    if (hit && value !== undefined) {
      const attr = `data-${hit.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
      const next = Array.from(el.querySelectorAll<HTMLElement>(`[${attr}]`)).find((n) => n.getAttribute(attr) === value);
      next?.focus?.({ preventScroll: true });
    }
  };

  const scrollToEl = (el: HTMLElement) => {
    try {
      const top = el.getBoundingClientRect().top + win.scrollY - 90;
      win.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
    } catch {
      /* no layout (tests, very old browsers): skip the scroll */
    }
  };

  /** One persistent polite live region: busy lines, chip details, a refreshed list, the unlock. */
  const announce = (text: string) => {
    if (!els.live || !text) return;
    els.live.textContent = '';
    win.setTimeout(() => {
      if (els.live) els.live.textContent = text;
    }, 30);
  };

  /** Phones get one blurred teaser card instead of two, so the gate is not pushed far down. */
  const narrow = () => {
    try {
      return Boolean(win.matchMedia?.('(max-width: 639px)').matches);
    } catch {
      return false;
    }
  };

  const focusHeading = () => {
    const h = (s.step === 5 ? els.main : els.wizard).querySelector<HTMLElement>('[data-yr-focus]');
    h?.focus?.({ preventScroll: true });
    scrollToEl(root);
  };

  const renderGate = () => {
    const m = match();
    const t = gateTexts(s, m);
    if (els.gateTitle) els.gateTitle.textContent = t.title;
    if (els.gateSub) els.gateSub.textContent = t.sub;
    els.gate.hidden = s.unlocked || s.unlocking;
    if (els.step1 && els.step2) {
      els.step1.hidden = gate.step !== 1;
      els.step2.hidden = gate.step !== 2;
    }
    if (els.stepLabel) els.stepLabel.innerHTML = `<span class="sr-only">Adım </span>${gate.step} / 2`;
    els.unlocking.hidden = !s.unlocking;
    els.done.hidden = !s.unlocked;
    if (s.unlocked) els.done.innerHTML = doneHtml(s, m);
  };

  const renderResults = () => {
    const m = match();
    s.blurCards = narrow() ? 1 : undefined;
    swap(els.summary, summaryHtml(s));
    swap(els.main, mainHtml(s, m, sourceLabel));
    renderGate();
  };

  const render = (focus = false) => {
    els.stepper.innerHTML = stepperHtml(s);
    const atResults = s.step === 5;
    els.wizard.hidden = atResults;
    els.results.hidden = !atResults;
    if (atResults) renderResults();
    else swap(els.wizard, wizardHtml(s, match()));
    if (focus) focusHeading();
  };

  const goStep = (step: Step) => {
    s.step = step;
    render(true);
  };

  // ------------------------------------------------------------ step 1: year, type, score

  /** Step 1 is patched in place, so typing in the score field never loses focus. */
  const patchStep1 = () => {
    const sc = checkScore(s.score);
    els.wizard.querySelectorAll<HTMLElement>('[data-yr-year]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.yrYear === s.year)));
    els.wizard.querySelectorAll<HTMLElement>('[data-yr-type]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.yrType === s.type)));
    const input = els.wizard.querySelector<HTMLInputElement>('[data-yr-score]');
    const err = els.wizard.querySelector<HTMLElement>('[data-yr-score-err]');
    if (input && input.value !== sc.digits) input.value = sc.digits;
    input?.setAttribute('aria-invalid', String(sc.bad));
    if (err) err.hidden = !sc.bad;
    els.wizard.querySelector('[data-yr-action="calculate"]')?.setAttribute('aria-disabled', String(!(s.year && s.type && sc.valid)));
  };

  const calculate = () => {
    const sc = checkScore(s.score);
    if (!s.year || !s.type || !sc.valid) {
      // Say why instead of a silent dead button: the score error, or the first missing choice.
      if (!sc.valid) {
        const err = els.wizard.querySelector<HTMLElement>('[data-yr-score-err]');
        if (err) err.hidden = false;
        els.wizard.querySelector('[data-yr-score]')?.setAttribute('aria-invalid', 'true');
        els.wizard.querySelector<HTMLElement>('[data-yr-score]')?.focus();
      } else {
        els.wizard.querySelector<HTMLElement>(s.type ? '[data-yr-year]' : '[data-yr-type]')?.focus();
      }
      return;
    }
    start();
    s.score = sc.digits;
    s.nc = calculateNc({ year: s.year, type: s.type, score: s.score });
    goStep(2);
    later(1900, () => goStep(3));
  };

  // ------------------------------------------------------------ step 3 -> 4 -> 5

  /** Step 4 is rendered once by goStep(4); each tick only patches it, so focus and the spinner stay. */
  const patchScene = () => {
    const pct = els.wizard.querySelector<HTMLElement>('[data-yr-pct]');
    if (pct) pct.textContent = `${s.pct}%`;
    const sub = els.wizard.querySelector<HTMLElement>('[data-yr-sub]');
    const subText = sceneSub(s.phase);
    if (sub && sub.textContent !== subText) sub.textContent = subText;
    els.wizard.querySelectorAll<HTMLElement>('[data-yr-row]').forEach((li) => {
      const state = sceneState(s.phase, Number(li.dataset.yrRow));
      if (li.dataset.state === state) return;
      li.dataset.state = state;
      const dot = li.querySelector<HTMLElement>('.yr-dot');
      if (dot) dot.innerHTML = state === 'done' ? CHECK_ICON : '';
      const value = li.querySelector<HTMLElement>('strong');
      if (value) value.textContent = state === 'done' ? (li.dataset.value ?? '') : '';
    });
  };

  const runScene = () => {
    s.pct = 0;
    s.phase = 0;
    goStep(4);
    const phases = [16, 36, 60, 82];
    const duration = Math.max(1, 1900 * deps.speed);
    const t0 = Date.now();
    win.clearInterval(sceneTimer);
    sceneTimer = win.setInterval(() => {
      s.pct = Math.min(100, Math.round(((Date.now() - t0) / duration) * 100));
      s.phase = phases.filter((p) => s.pct >= p).length;
      patchScene();
      if (s.pct >= 100) {
        win.clearInterval(sceneTimer);
        later(140, () => {
          goStep(5);
          const m = match();
          track('calculator_result', { tool: 'yks-robot', nc: s.nc, fields: s.applied.join(','), universities: m.de.length });
        });
      }
    }, 60);
  };

  const submitFields = () => {
    if (!s.picked.length) return;
    s.applied = [...s.picked];
    s.trApplied = null;
    runScene();
  };

  const backToScore = () => {
    clearTimers();
    s.refreshing = false;
    s.trBusy = false;
    goStep(1);
  };

  // ------------------------------------------------------------ results: panel, chips, asks

  const togglePanelField = (key: FieldKey) => {
    const base = s.picked.length ? s.picked : s.applied;
    s.picked = toggleField(base, key, MAX_FIELDS);
    swap(els.summary, summaryHtml(s));
  };

  const refresh = () => {
    if (!s.picked.length || s.refreshing) return;
    track('yks_robot_list_refresh', { fields: s.picked.join(',') });
    s.refreshing = true;
    swap(els.summary, summaryHtml(s));
    later(1100, () => {
      s.refreshing = false;
      s.applied = [...s.picked];
      s.trApplied = null;
      renderResults();
      // The refresh button is gone now (the pick equals the list): land on the new result heading.
      els.main.querySelector<HTMLElement>('[data-yr-focus]')?.focus?.({ preventScroll: true });
      announce(`Liste yenilendi: ${match().de.length} üniversite.`);
    });
  };

  const pickTr = (key: string) => {
    if (s.trBusy) return;
    if (s.trApplied === key) {
      s.trApplied = null;
      renderResults();
      return;
    }
    track('yks_robot_department_click', { department: key.split('|')[0] });
    s.trBusy = true;
    renderResults();
    announce(trDetailText(s, match()));
    later(700, () => {
      s.trBusy = false;
      s.trApplied = key;
      renderResults();
      announce(trDetailText(s, match()));
    });
  };

  // ------------------------------------------------------------ leads

  const hidden = (name: string) => els.gate.querySelector<HTMLInputElement>(`[name="${name}"]`)?.value ?? '';
  const pagePath = () => hidden('page_path') || win.location.pathname;

  const payloadFor = (opts: { name: string; phone: string; section: string; ask: string | null; requestType: 'list_unlock' | 'university_interest' }): LeadPayload => {
    const attribution = (() => {
      try {
        captureAttribution({ href: win.location.href, referrer: root.ownerDocument.referrer });
      } catch {
        /* attribution is best effort */
      }
      return readAttribution();
    })();
    const pageKey = pagePath().replace(/^\/|\/$/g, '');
    const leadId = newLeadId();
    const marketing = getConsent() === 'granted';
    return buildPayload({
      leadId,
      form: 'yks-robot',
      placement: `${pageKey}#${opts.section}`,
      page: { path: pagePath(), template: hidden('template') || undefined, title: root.ownerDocument.title },
      fields: { name: opts.name, phone: opts.phone, program: programValue('uni'), country: countryValue('almanya'), who: s.who },
      calc: robotCalcPayload(s, match(), { requestType: opts.requestType, interestedUniversity: opts.ask, profile: gate.profile }),
      marketing,
      meta: collectMetaFields({ leadId, marketingConsent: marketing, attribution }),
      attribution,
      hp: hidden('hp'),
      turnstileToken: hidden('cf-turnstile-response'),
    });
  };

  const setFieldError = (input: HTMLInputElement, on: boolean) => {
    input.setAttribute('aria-invalid', String(on));
    const err = root.querySelector<HTMLElement>(`[id="${input.id}-err"]`);
    if (err) err.hidden = !on;
  };

  const showGateError = (text: string) => {
    if (!els.gateError) return;
    els.gateError.textContent = text;
    els.gateError.hidden = false;
  };

  const unlock = (name: string, phone: string) => {
    s.unlocking = false;
    s.unlocked = true;
    s.name = name;
    s.phoneE164 = phone;
    if (s.askedUni) s.askedSent = { ...s.askedSent, [s.askedUni]: 'sent' };
    saveProfile({ name, phone, who: s.who }, deps.store);
    flushParkedEvent();
    renderResults();
    els.gateBox.focus?.({ preventScroll: true });
    const m = match();
    announce(`Listenin tamamı açıldı: ${m.de.length} üniversite, ${m.lang.length} hazırlık seçeneği.`);
  };

  /** Step 1 of the gate: name and phone. False (with the errors shown) when one is missing. */
  const checkStep1 = (): boolean => {
    const okName = nameOk(els.name.value);
    const okPhone = phoneOk(els.phone.value);
    setFieldError(els.name, !okName);
    setFieldError(els.phone, !okPhone);
    if (okName && okPhone) return true;
    track('form_error', { form: 'yks-robot', fields: [!okName && 'name', !okPhone && 'phone'].filter(Boolean) });
    (okName ? els.phone : els.name).focus();
    return false;
  };

  const twoSteps = () => Boolean(els.step1 && els.step2 && els.email);

  const setGateStep = (step: 1 | 2) => {
    gate.step = step;
    renderGate();
    if (step === 2) els.email?.focus?.({ preventScroll: true });
    else els.name.focus?.({ preventScroll: true });
  };

  /** Step 2: e-mail, high school type and English level, all required as in AG's panel form. */
  const checkStep2 = (): boolean => {
    if (!twoSteps() || !els.email) return true;
    const okEmail = emailOk(els.email.value);
    setFieldError(els.email, !okEmail);
    const missing = !gate.lise ? 'Lise türünü seç.' : !gate.eng ? 'İngilizce seviyeni seç.' : '';
    if (els.step2Err) {
      els.step2Err.hidden = !missing;
      const t = els.step2Err.querySelector<HTMLElement>('[data-yr-step2-err-text]');
      if (t) t.textContent = missing;
    }
    if (okEmail && !missing) return true;
    track('form_error', { form: 'yks-robot', fields: [!okEmail && 'email', !gate.lise && 'lise', !gate.eng && 'english'].filter(Boolean) });
    if (!okEmail) els.email.focus();
    else root.querySelector<HTMLElement>(!gate.lise ? '[data-yr-lise]' : '[data-yr-eng]')?.focus();
    return false;
  };

  const submitGate = async () => {
    if (s.unlocking || s.unlocked) return;
    if (!checkStep1()) {
      if (gate.step !== 1) setGateStep(1);
      return;
    }
    if (twoSteps() && gate.step === 1) {
      track('yks_robot_gate_step', { step: 2 });
      setGateStep(2);
      return;
    }
    if (!checkStep2()) return;
    const name = els.name.value.trim();
    gate.profile = twoSteps() && els.email
      ? { email: els.email.value.trim(), highSchoolType: gate.lise, englishLevel: gate.eng }
      : null;
    if (els.gateError) els.gateError.hidden = true;
    const phone = toE164(els.phone.value) ?? '';
    const payload = payloadFor({ name, phone, section: 'tercih-robotu', ask: s.askedUni, requestType: 'list_unlock' });
    if (payload.hp) {
      // Honeypot filled: behave like a success, send nothing.
      unlock(name, phone);
      return;
    }
    s.unlocking = true;
    renderGate();
    // Not through later(): "Puanı değiştir" clears those timers and must not strand the gate.
    const minWait = new Promise<void>((resolve) => win.setTimeout(resolve, Math.round(1500 * deps.speed)));
    const result = await deps.submit(payload);
    await minWait;
    if (result.ok || result.queued) {
      unlock(name, phone);
      return;
    }
    s.unlocking = false;
    renderGate();
    showGateError('Bilgilerini şu an gönderemedik. Telefon numaranı kontrol edip tekrar dene ya da WhatsApp’tan yaz.');
  };

  const askUni = async (uni: string) => {
    if (s.askedSent[uni] === 'sent') return;
    track('yks_robot_university_ask', { university: uni, unlocked: s.unlocked });
    if (!s.unlocked || !s.phoneE164) {
      s.askedUni = uni;
      renderGate();
      scrollToEl(els.gateBox);
      (gate.step === 2 && els.email ? els.email : els.name).focus?.({ preventScroll: true });
      return;
    }
    s.askedUni = uni;
    s.askedSent = { ...s.askedSent, [uni]: 'sent' };
    renderResults();
    const result = await deps.submit(payloadFor({ name: s.name, phone: s.phoneE164, section: 'universite-sor', ask: uni, requestType: 'university_interest' }));
    if (!result.ok && !result.queued) {
      s.askedSent = { ...s.askedSent, [uni]: 'failed' };
      renderResults();
    } else flushParkedEvent();
  };

  const toGate = () => {
    track('yks_robot_unlock_cta', {});
    scrollToEl(els.gateBox);
    if (!s.unlocked) (gate.step === 2 && els.email ? els.email : els.name).focus?.({ preventScroll: true });
  };

  // ------------------------------------------------------------ events

  root.addEventListener('click', (event) => {
    const t = (event.target as HTMLElement | null)?.closest<HTMLElement>(
      '[data-yr-year], [data-yr-type], [data-yr-field], [data-yr-action], [data-yr-toggle], [data-yr-tr], [data-yr-ask], [data-yr-who], [data-yr-lise], [data-yr-eng], [data-yr-gate-back]',
    );
    if (!t || !root.contains(t)) return;
    const d = t.dataset;
    if (d.yrYear !== undefined || d.yrType !== undefined) {
      start();
      if (d.yrYear !== undefined) s.year = d.yrYear;
      if (d.yrType !== undefined) s.type = d.yrType;
      patchStep1();
      return;
    }
    if (d.yrField !== undefined && isFieldKey(d.yrField)) {
      if (t.getAttribute('aria-disabled') === 'true') return;
      s.picked = toggleField(s.picked, d.yrField, MAX_FIELDS);
      swap(els.wizard, wizardHtml(s, match()));
      return;
    }
    if (d.yrToggle !== undefined && isFieldKey(d.yrToggle)) return togglePanelField(d.yrToggle);
    if (d.yrTr !== undefined) return pickTr(d.yrTr);
    if (d.yrAsk !== undefined) {
      if (t.getAttribute('aria-disabled') !== 'true') void askUni(d.yrAsk);
      return;
    }
    if (d.yrWho !== undefined) {
      s.who = d.yrWho === 'parent' ? 'parent' : 'student';
      root.querySelectorAll<HTMLElement>('[data-yr-who]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.yrWho === s.who)));
      if (els.whoInput) els.whoInput.value = s.who;
      return;
    }
    if (d.yrLise !== undefined || d.yrEng !== undefined) {
      const attr = d.yrLise !== undefined ? 'data-yr-lise' : 'data-yr-eng';
      const value = (d.yrLise ?? d.yrEng) as string;
      if (d.yrLise !== undefined) gate.lise = value;
      else gate.eng = value;
      root.querySelectorAll<HTMLElement>(`[${attr}]`).forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute(attr) === value)));
      if (els.step2Err && !els.step2Err.hidden && gate.lise && gate.eng) els.step2Err.hidden = true;
      return;
    }
    if (d.yrGateBack !== undefined) return setGateStep(1);
    switch (d.yrAction) {
      case 'calculate': return calculate();
      case 'submit-fields': return submitFields();
      case 'back-to-score': return backToScore();
      case 'refresh': return refresh();
      case 'to-gate': return toGate();
    }
  });

  root.addEventListener('input', (event) => {
    const input = event.target as HTMLInputElement | null;
    if (input?.dataset.yrScore !== undefined) {
      start();
      s.score = checkScore(input.value).digits;
      patchStep1();
      return;
    }
    if (input && (input === els.name || input === els.phone || input === els.email)) {
      const ok = input === els.name ? nameOk(input.value) : input === els.phone ? phoneOk(input.value) : emailOk(input.value);
      if (input.getAttribute('aria-invalid') === 'true' && ok) setFieldError(input, false);
    }
  });

  root.addEventListener('keydown', (event) => {
    const input = event.target as HTMLInputElement | null;
    if (event.key === 'Enter' && input?.dataset.yrScore !== undefined) {
      event.preventDefault();
      calculate();
    }
  });

  els.gate.addEventListener('focusin', () => {
    if (formStarted) return;
    formStarted = true;
    track('form_start', { form: 'yks-robot', placement: `${pagePath().replace(/^\/|\/$/g, '')}#tercih-robotu` });
  });

  els.gate.addEventListener('submit', (event) => {
    event.preventDefault();
    void submitGate();
  });

  render(false);
}
