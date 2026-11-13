// YKS robot driver (src/scripts/yks-robot.ts) against a small DOM with the island's data attributes:
// the full flow (score -> NC -> fields -> scene -> preview), the gate (no checkbox, yks-robot payload
// with calc), the remembered unlock and a card's question after the unlock.
import { parseHTML } from 'linkedom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bindRobot, loadProfile, PROFILE_KEY, saveProfile } from '@/scripts/yks-robot';
import { matchRobot } from '@/components/tools/yks-robot-math';
import { stepperHtml, wizardHtml, type ViewState } from '@/components/tools/yks-robot-view';
import type { LeadPayload } from '@/lib/lead/payload';
import type { SafeStore } from '@/lib/lead/storage';

const initial = {
  step: 1, year: '2026', type: '', score: '', nc: null, picked: [], applied: [], trApplied: null, trBusy: false,
  refreshing: false, unlocked: false, unlocking: false, returning: false, name: '', askedUni: null, askedSent: {}, pct: 0, phase: 0,
} satisfies ViewState;

const MARKUP = `
<section data-cg="yks-robot" data-yr-source="Kaynak satırı"><div data-yr-root>
  <div data-yr-stepper>${stepperHtml(initial)}</div>
  <div data-yr-wizard>${wizardHtml(initial, matchRobot({ applied: [], type: '', score: '', trApplied: null }))}</div>
  <p data-yr-live></p>
  <div data-yr-results hidden>
    <aside><div data-yr-summary></div>
      <div data-yr-gate-box id="yr-gate">
        <form data-yr-gate>
          <input type="hidden" name="page_path" value="/araclar/yks-ile-almanya-tercih-robotu/">
          <input type="hidden" name="template" value="T10"><input type="text" name="hp" value="">
          <input type="hidden" name="who" value="student" data-yr-who-input>
          <span data-yr-gate-step-label></span><span data-yr-gate-title></span><span data-yr-gate-sub></span>
          <div data-yr-gate-step="1">
            <button type="button" data-yr-who="student" aria-pressed="true"></button><button type="button" data-yr-who="parent" aria-pressed="false"></button>
            <input id="yr-name" name="name"><p id="yr-name-err" hidden></p>
            <input id="yr-phone" name="phone"><p id="yr-phone-err" hidden></p>
            <button type="submit">Devam</button>
          </div>
          <div data-yr-gate-step="2" hidden>
            <input id="yr-email" name="email"><p id="yr-email-err" hidden></p>
            <button type="button" data-yr-lise="Anadolu" aria-pressed="false"></button><button type="button" data-yr-lise="Fen" aria-pressed="false"></button>
            <button type="button" data-yr-eng="B1" aria-pressed="false"></button><button type="button" data-yr-eng="B2" aria-pressed="false"></button>
            <p data-yr-step2-err hidden><span data-yr-step2-err-text></span></p>
            <button type="submit">Listeyi aç</button><button type="button" data-yr-gate-back>Geri</button>
          </div>
          <div data-yr-gate-error hidden></div>
        </form>
        <div data-yr-unlocking hidden></div><div data-yr-done hidden></div>
      </div>
    </aside>
    <div data-yr-main></div>
  </div>
</div></section>`;

let doc: Document;
let win: Window & typeof globalThis;
let sent: LeadPayload[];
let store: SafeStore;
let data: Map<string, string>;

const wait = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));
const $ = <T extends Element = HTMLElement>(sel: string) => doc.querySelector<T>(sel)!;
const click = (sel: string) => $(sel).dispatchEvent(new win.Event('click', { bubbles: true }));
const type = (sel: string, value: string) => {
  const el = $<HTMLInputElement>(sel);
  el.value = value;
  el.dispatchEvent(new win.Event('input', { bubbles: true }));
};

function mount(result: { ok: boolean; queued: boolean; status: number } = { ok: true, queued: false, status: 200 }, speed = 0) {
  const root = $('[data-cg="yks-robot"]');
  bindRobot(root, { submit: async (p) => (sent.push(p), result), store, speed });
}

/** linkedom has focus() but no activeElement: record the last focused element (restored after each test). */
function trackFocus(): () => Element | null {
  let focused: Element | null = null;
  vi.spyOn(win.HTMLElement.prototype, 'focus').mockImplementation(function (this: HTMLElement) {
    focused = this;
  });
  Object.defineProperty(doc, 'activeElement', { configurable: true, get: () => focused });
  return () => focused;
}

const submitGate = () => $('form[data-yr-gate]').dispatchEvent(new win.Event('submit', { cancelable: true }));

/** Both gate steps filled in and sent. */
async function fillGate(phone = '0532 123 45 67') {
  type('#yr-name', 'Ayşe Yılmaz');
  type('#yr-phone', phone);
  submitGate();
  type('#yr-email', 'ayse@example.com');
  click('[data-yr-lise="Fen"]');
  click('[data-yr-eng="B2"]');
  submitGate();
  await wait(10);
}

async function toResults() {
  click('[data-yr-type="SAY"]');
  type('[data-yr-score]', '440');
  click('[data-yr-action="calculate"]');
  await wait(5);
  expect($('[data-yr-nc]').textContent).toBe('1,9');
  click('[data-yr-field="BT"]');
  click('[data-yr-field="MUH"]');
  click('[data-yr-action="submit-fields"]');
  await wait(120);
  expect($('[data-yr-results]').hidden).toBe(false);
}

beforeEach(() => {
  const dom = parseHTML(`<!doctype html><html><body>${MARKUP}</body></html>`);
  doc = dom.document as unknown as Document;
  win = dom.window as unknown as Window & typeof globalThis;
  (globalThis as { window?: unknown }).window = win;
  sent = [];
  data = new Map();
  store = { get: (k) => data.get(k) ?? null, set: (k, v) => (data.set(k, v), true), remove: (k) => void data.delete(k) };
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
  vi.restoreAllMocks();
});

describe('yks-robot driver', () => {
  it('keeps the calculate button locked until year, type and a 100-560 score are in', () => {
    mount();
    const btn = () => $('[data-yr-action="calculate"]').getAttribute('aria-disabled');
    expect(btn()).toBe('true');
    click('[data-yr-type="EA"]');
    type('[data-yr-score]', '99');
    expect($('[data-yr-score-err]').hidden).toBe(false);
    expect(btn()).toBe('true');
    type('[data-yr-score]', '3x50');
    expect($<HTMLInputElement>('[data-yr-score]').value).toBe('350');
    expect(btn()).toBe('false');
  });

  it('runs score -> NC -> fields -> results and shows a 3-card preview with the lock', async () => {
    mount();
    await toResults();
    const main = $('[data-yr-main]');
    expect(main.querySelectorAll('.yr-uni:not(.yr-uni-locked)')).toHaveLength(3);
    expect(main.querySelectorAll('.yr-uni-locked')).toHaveLength(2);
    expect(main.querySelector('.yr-plus')?.textContent).toContain('+10');
    expect(main.querySelectorAll('.yr-lang')).toHaveLength(3);
    expect(main.querySelectorAll('[data-yr-tr]')).toHaveLength(8);
    expect($('[data-yr-gate-title]').textContent).toBe('12 üniversite kilitli');
    expect(main.textContent).toContain('Kaynak satırı');
  });

  it('allows three fields at most in step 3', async () => {
    mount();
    click('[data-yr-type="SAY"]');
    type('[data-yr-score]', '440');
    click('[data-yr-action="calculate"]');
    await wait(5);
    for (const k of ['BT', 'MUH', 'EKO', 'TB']) click(`[data-yr-field="${k}"]`);
    expect(doc.querySelectorAll('[data-yr-field][aria-pressed="true"]')).toHaveLength(3);
    expect($('[data-yr-field="TB"]').getAttribute('aria-disabled')).toBe('true');
  });

  it('applies a panel change only after "Listeyi yenile"', async () => {
    const focused = trackFocus();
    mount();
    await toResults();
    const firstTitle = () => $('[data-yr-main] .yr-uni-title').textContent;
    const before = firstTitle();
    // The panel suggests MED (a neighbour of BT); then BT and MUH are removed: the pick is [MED].
    click('[data-yr-toggle="MED"]');
    click('[data-yr-toggle="BT"]');
    click('[data-yr-toggle="MUH"]');
    expect(firstTitle()).toBe(before);
    expect($('[data-yr-action="refresh"]').textContent).toBe('Listeyi yenile');
    click('[data-yr-action="refresh"]');
    await wait(5);
    expect(firstTitle()).not.toBe(before);
    // The refresh button is gone: focus lands on the result heading and the live region says so.
    expect(focused()).toBe($('[data-yr-main] [data-yr-focus]'));
    await wait(40);
    expect($('[data-yr-live]').textContent).toMatch(/^Liste yenilendi: \d+ üniversite\.$/);
  });

  it('patches the step-4 scene in place, so the heading, spinner and status line stay the same nodes', async () => {
    const focused = trackFocus();
    mount(undefined, 0.25);
    click('[data-yr-type="SAY"]');
    type('[data-yr-score]', '440');
    click('[data-yr-action="calculate"]');
    await wait(520);
    click('[data-yr-field="BT"]');
    click('[data-yr-action="submit-fields"]');
    const heading = $('[data-yr-wizard] [data-yr-focus]');
    const spin = $('[data-yr-wizard] .yr-spin');
    const sub = $('[data-yr-sub]');
    expect(focused()).toBe(heading);
    await wait(250);
    expect($('[data-yr-wizard] [data-yr-focus]')).toBe(heading);
    expect($('[data-yr-wizard] .yr-spin')).toBe(spin);
    expect($('[data-yr-sub]')).toBe(sub);
    expect(focused()).toBe(heading);
    expect(Number.parseInt($('[data-yr-pct]').textContent ?? '0', 10)).toBeGreaterThan(0);
    expect(doc.querySelectorAll('[data-yr-row][data-state="done"]').length).toBeGreaterThan(0);
    await wait(500);
    expect($('[data-yr-results]').hidden).toBe(false);
  });

  it('announces the department chip detail in the persistent live region', async () => {
    mount();
    await toResults();
    click('[data-yr-tr]');
    await wait(40);
    expect($('[data-yr-live]').textContent).not.toBe('');
  });

  it('validates the gate, sends a yks-robot lead with calc and the notice consent, then unlocks and remembers it', async () => {
    mount();
    await toResults();
    submitGate();
    await wait(5);
    expect(sent).toHaveLength(0);
    expect($('#yr-name-err').hidden).toBe(false);
    type('#yr-name', 'Ayşe Yılmaz');
    type('#yr-phone', '0532 123 45 67');
    click('[data-yr-who="parent"]');
    expect($<HTMLInputElement>('input[data-yr-who-input]').value).toBe('parent');
    // Step 1 done: step 2 opens, nothing is sent yet.
    submitGate();
    await wait(5);
    expect(sent).toHaveLength(0);
    expect($('[data-yr-gate-step="2"]').hidden).toBe(false);
    expect($('[data-yr-gate-step="1"]').hidden).toBe(true);
    expect($('[data-yr-gate-step-label]').textContent).toContain('2 / 2');
    // Step 2 needs e-mail, high school type and English level.
    submitGate();
    await wait(5);
    expect(sent).toHaveLength(0);
    expect($('#yr-email-err').hidden).toBe(false);
    type('#yr-email', 'ayse@example.com');
    click('[data-yr-lise="Fen"]');
    submitGate();
    await wait(5);
    expect(sent).toHaveLength(0);
    expect($('[data-yr-step2-err-text]').textContent).toBe('İngilizce seviyeni seç.');
    click('[data-yr-eng="B2"]');
    expect($('[data-yr-eng="B2"]').getAttribute('aria-pressed')).toBe('true');
    submitGate();
    await wait(10);
    expect(sent).toHaveLength(1);
    const p = sent[0];
    expect(p.form).toBe('yks-robot');
    expect(p.fields).toMatchObject({ name: 'Ayşe Yılmaz', phone: '+905321234567', who: 'parent', program: 'universite', country: 'Almanya' });
    expect(p.consent.kvkk_notice_accepted).toBe(true);
    expect(p.calc).toMatchObject({
      tool: 'yks-robot', inputs: { yksScore: '440', scoreType: 'SAY' }, result: { nc: 1.9 }, fields: { applied: ['BT', 'MUH'] },
      profile: { email: 'ayse@example.com', highSchoolType: 'Fen', englishLevel: 'B2' },
    });
    expect($('[data-yr-main]').querySelectorAll('.yr-uni:not(.yr-uni-locked)')).toHaveLength(15);
    expect($('form[data-yr-gate]').hidden).toBe(true);
    expect(loadProfile(store)).toMatchObject({ name: 'Ayşe Yılmaz', phone: '+905321234567', who: 'parent' });
  });

  it('keeps the list locked and explains when the lead is rejected', async () => {
    mount({ ok: false, queued: false, status: 400 });
    await toResults();
    await fillGate('05321234567');
    expect(sent).toHaveLength(1);
    expect($('[data-yr-gate-error]').hidden).toBe(false);
    expect($('[data-yr-main]').querySelectorAll('.yr-uni-locked')).toHaveLength(2);
  });

  it('opens the list for a returning visitor and sends a card question without the form', async () => {
    saveProfile({ name: 'Ayşe Yılmaz', phone: '+905321234567', who: 'student' }, store);
    mount();
    await toResults();
    expect($('[data-yr-main]').querySelectorAll('.yr-uni-locked')).toHaveLength(0);
    expect($('[data-yr-done]').textContent).toContain('Tekrar hoş geldin, Ayşe');
    expect($('[data-yr-done]').textContent).toContain('Bu üniversiteyi sor');
    expect($('[data-yr-done]').textContent).not.toContain('arayacak');
    const ask = $('[data-yr-ask]');
    const uni = ask.getAttribute('data-yr-ask');
    ask.dispatchEvent(new win.Event('click', { bubbles: true }));
    await wait(5);
    expect(sent).toHaveLength(1);
    expect(sent[0].calc).toMatchObject({ requestType: 'university_interest', interestedUniversity: uni });
    expect(sent[0].placement).toBe('araclar/yks-ile-almanya-tercih-robotu#universite-sor');
    expect($(`[data-yr-ask="${uni}"]`).textContent).toBe('Talebin iletildi ✓');
  });

  it('forgets a stored unlock after 30 days', () => {
    saveProfile({ name: 'A B', phone: '+905321234567', who: 'student' }, store, 0);
    expect(loadProfile(store, 31 * 24 * 60 * 60 * 1000)).toBeNull();
    expect(data.has(PROFILE_KEY)).toBe(false);
  });
});
