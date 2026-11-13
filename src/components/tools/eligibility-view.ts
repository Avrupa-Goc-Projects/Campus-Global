// Markup of the eligibility tool (/araclar/uygunluk-kontrolu/), as pure string functions.
// EligibilityCheck.astro renders step 1 with them (first HTML), src/scripts/eligibility.ts renders
// every later state with the same functions. Classes are mock C's own: `.poll` card, `.poll-opt`
// options, `.topic` result cards, `.pill` badge. Tool-only helpers are `.tool-*` (EligibilityCheck.astro).
import {
  BUDGETS, DEPARTMENTS, EDUCATION, HIGH_SCHOOL_GPA, LANGUAGES, LEVELS, YKS,
  scoreStep, stepDone, stepsFor,
  type Answers, type Choice, type CountryResult, type EligibilityResult, type StepId,
} from '@/data/uniMatch';
import { ALERT_ICON, CHECK_ICON, boldMarks, esc, typo } from './html';

interface Question {
  /** `data-step` value of the answer buttons (the answers key). */
  step: keyof Answers;
  label: string;
  hint?: string;
  options: readonly Choice[];
}

/** Question groups of one step. The score step has one (GPA) or two (YKS + GPA) questions. */
export function questionsFor(step: StepId, a: Answers): Question[] {
  switch (step) {
    case 'education':
      return [{ step: 'education', label: '1. Eğitim durumunuz nedir?', options: EDUCATION }];
    case 'scores': {
      const s = scoreStep(a.education);
      if (!s) return [];
      return [
        ...(s.askYks ? [{ step: 'yks' as const, label: '2. YKS durumunuz', options: YKS }] : []),
        { step: 'gpa' as const, label: s.askYks ? 'Lise ortalamanız' : `2. ${s.label}`, options: s.gpaOptions },
      ];
    }
    case 'dept':
      return [{ step: 'dept', label: '3. Hangi alanda okumak istiyorsunuz?', options: DEPARTMENTS }];
    case 'lang':
      return [{ step: 'lang', label: '4. Yabancı dil bilginiz nedir?', hint: 'En iyi bildiğiniz dil', options: LANGUAGES }];
    case 'level':
      return [{ step: 'level', label: '5. Bu dildeki seviyeniz nedir?', options: LEVELS }];
    case 'budget':
      return [{ step: 'budget', label: '6. İlk sene için tahmini bütçeniz', hint: 'Her şey dahil', options: BUDGETS }];
    default:
      return [];
  }
}

const STEP_TITLE: Record<string, string> = {
  education: 'Eğitim durumu',
  scores: 'Not / YKS',
  dept: 'Alan',
  lang: 'Dil',
  level: 'Seviye',
  budget: 'Bütçe',
};

const labelOf = (list: readonly Choice[], value: string) => list.find((c) => c.value === value)?.label ?? value;

/** One-line answer of a finished step, shown in the collapsed summary row. */
export function answerText(step: StepId, a: Answers): string {
  switch (step) {
    case 'education': return labelOf(EDUCATION, a.education);
    case 'scores': {
      const s = scoreStep(a.education);
      const gpa = labelOf(s?.gpaOptions ?? HIGH_SCHOOL_GPA, a.gpa);
      return [s?.askYks ? labelOf(YKS, a.yks) : '', a.gpa ? gpa : ''].filter(Boolean).join(' · ');
    }
    case 'dept': return labelOf(DEPARTMENTS, a.dept);
    case 'lang': return labelOf(LANGUAGES, a.lang);
    case 'level': return labelOf(LEVELS, a.level);
    case 'budget': return labelOf(BUDGETS, a.budget);
    default: return '';
  }
}

function optionHtml(q: Question, o: Choice, a: Answers): string {
  const pressed = a[q.step] === o.value;
  return (
    `<li><button type="button" class="poll-opt" data-step="${q.step}" data-choice="${esc(o.value)}" aria-pressed="${pressed}">` +
    `<span class="min-w-0"><span class="poll-name">${esc(o.label)}</span>${o.hint ? `<span class="poll-hint">${esc(o.hint)}</span>` : ''}</span>` +
    `<span class="poll-check" aria-hidden="true">${CHECK_ICON}</span></button></li>`
  );
}

function questionHtml(q: Question, a: Answers, index: number): string {
  const id = `el-q-${q.step}`;
  return (
    `<div class="tool-q${index > 0 ? ' mt-6' : ''}" role="group" aria-labelledby="${id}">` +
    `<p class="poll-q" id="${id}">${esc(q.label)}</p>` +
    (q.hint ? `<p class="poll-hint mt-1">${esc(q.hint)}</p>` : '') +
    `<ul class="poll-list">${q.options.map((o) => optionHtml(q, o, a)).join('')}</ul></div>`
  );
}

/**
 * The step area: finished steps as one-line summaries (button, "Değiştir"), the open step as its
 * question(s), and the calculate button once every needed answer is in.
 */
export function stepsHtml(a: Answers): string {
  const steps = stepsFor(a).filter((s) => s !== 'calculate');
  const open = steps.find((s) => !stepDone(s, a)) ?? null;
  const parts: string[] = [];
  for (const step of steps) {
    if (step !== open && stepDone(step, a)) {
      parts.push(
        `<button type="button" class="poll-opt tool-done" data-action="edit" data-step="${step}">` +
          `<span class="min-w-0"><span class="poll-hint">${esc(STEP_TITLE[step])}</span><span class="poll-name">${esc(typo(answerText(step, a)))}</span></span>` +
          `<span class="tool-edit">Değiştir</span></button>`,
      );
    } else if (step === open) {
      parts.push(questionsFor(step, a).map((q, i) => questionHtml(q, a, i)).join(''));
    }
  }
  return parts.join('');
}

/** Pressed-state aware step area for an edited step (the user reopened a finished step). */
export function stepsHtmlEditing(a: Answers, editing: StepId): string {
  const steps = stepsFor(a).filter((s) => s !== 'calculate');
  return steps
    .map((step) =>
      step === editing
        ? questionsFor(step, a).map((q, i) => questionHtml(q, a, i)).join('')
        : stepDone(step, a)
          ? `<button type="button" class="poll-opt tool-done" data-action="edit" data-step="${step}"><span class="min-w-0"><span class="poll-hint">${esc(STEP_TITLE[step])}</span><span class="poll-name">${esc(typo(answerText(step, a)))}</span></span><span class="tool-edit">Değiştir</span></button>`
          : '',
    )
    .join('');
}

/** True when the calculate button shows (all needed answers given). */
export function canCalculate(a: Answers): boolean {
  return stepsFor(a).includes('calculate');
}

export function calculateButtonHtml(a: Answers): string {
  return `<button type="button" class="btn btn-primary btn-lg mt-6 w-full" data-action="calculate">${a.education === 'lise_okuyor' ? 'Danışmanla görüş' : 'Uygun ülkeleri bul'}</button>`;
}

function flagHtml(code: string): string {
  // Only the 20 vendored flag-icons exist (flags.css); other countries show no flag.
  return FLAG_CODES.has(code) ? `<span class="fi fis cg-flag fi-${esc(code)}" aria-hidden="true"></span>` : '';
}

// Mirror of src/components/ui/flag-codes.ts without importing the whole module graph into the client.
const FLAG_CODES = new Set(['ae', 'au', 'ca', 'ch', 'cz', 'de', 'es', 'fr', 'gb', 'gb-sct', 'hu', 'ie', 'it', 'kr', 'mt', 'nl', 'nz', 'pl', 'us', 'za']);

function calloutHtml(tone: 'warning' | 'advantage', text: string): string {
  return `<p class="tool-note" data-tone="${tone}">${tone === 'warning' ? ALERT_ICON : CHECK_ICON}<span>${esc(typo(text))}</span></p>`;
}

/** Country id to built page path (computed at build time, so production never links a dropped page). */
export type CountryLinks = Readonly<Record<string, string>>;

function countryHtml(c: CountryResult, links: CountryLinks): string {
  const both = !!c.bachelorBody && !!c.masterBody;
  return (
    `<li class="topic tool-country"><div class="tool-country-head"><h3 class="h3">${flagHtml(c.flag)}<span>${esc(c.name)}</span></h3>` +
    `<span class="pill">${esc(c.badge)}</span></div>` +
    (c.bachelorBody
      ? `<div class="tool-level">${both ? '<p class="tool-level-name">Lisans</p>' : ''}${c.bachelorCallouts.map((n) => calloutHtml(n.tone, n.text)).join('')}<p>${esc(typo(c.bachelorBody))}</p></div>`
      : '') +
    (c.masterBody
      ? `<div class="tool-level">${both ? '<p class="tool-level-name">Yüksek lisans</p>' : ''}<p>${esc(typo(c.masterBody))}</p></div>`
      : '') +
    (c.languageNote ? `<p class="tool-note" data-tone="lang">${boldMarks(c.languageNote)}</p>` : '') +
    (links[c.id] ? `<p class="mt-3"><a class="link" href="${esc(links[c.id])}">${esc(c.name)} sayfasına git</a></p>` : '') +
    `</li>`
  );
}

/** Result block under the tool (the `aria-live` region content). Empty string = nothing to show yet. */
export function resultHtml(result: EligibilityResult | null, links: CountryLinks = {}): string {
  if (!result) return '';
  if (result.kind === 'early') {
    return (
      `<div class="note-card"><h3 class="h3">Erken planlamak avantaj</h3>` +
      `<p class="mt-2">Henüz liseden mezun olmadığınız için alternatifleri öğrenmek adına danışmanlarımızla iletişime geçebilirsiniz. Erken planlama yapmak, dil yeterliliğini sağlamak ve sürece şimdiden hazırlanmak büyük avantaj sağlar.</p></div>`
    );
  }
  if (result.kind === 'empty') {
    return (
      `<div class="note-card"><h3 class="h3">Özel planlama gerekli</h3>` +
      `<p class="mt-2">Seçtiğiniz kriterlere uyan standart bir rota bulunamadı. Size özel alternatifler için formu doldurabilirsiniz.</p></div>`
    );
  }
  return (
    `<h3 class="h3">Size uygun ülkeler</h3>` +
    `<p class="mt-1 text-[0.98rem] text-ink-700">Kriterlerinize göre değerlendirebileceğiniz seçenekler. Bu liste ön elemedir; kabul, burs ya da vize anlamına gelmez.</p>` +
    `<ul class="tool-countries mt-4">${result.countries.map((c) => countryHtml(c, links)).join('')}</ul>`
  );
}
