// Lead forms (J11, plan 11.2): inline validation and the real send for `form#lead-form`
// (LeadForm), `form#soru` (QuestionForm, WP-06 markup) and any `form[data-lead]`.
// Progressive enhancement: the forms are real <form method="post" action="/api/lead"> elements;
// this module only takes over when it runs. DOM contract for QuestionForm: `#soru`, `#q-name`,
// `#q-phone`, `#q-kvkk` (+ `-err` siblings), `#q-done`; fields are found by `name` (name, phone,
// kvkk, optional program, country, hp), so the hidden inputs of LeadHidden.astro are optional.
import type { BootContext, PageConfig } from './boot';
import { captureAttribution, readAttribution, type Attribution } from '@/lib/lead/attribution';
import { submitLead, thankYouUrl, type SubmitResult } from '@/lib/lead/client';
import { getConsent, track } from '@/lib/lead/analytics';
import { collectMetaFields } from '@/lib/lead/meta';
import { FORM_KINDS, type FormKind } from '@/lib/lead/config';
import { countryValue, normalizeCountry, normalizeProgram, programValue } from '@/lib/lead/options';
import { buildPayload, newLeadId, type LeadPayload } from '@/lib/lead/payload';
import { hasErrors, nameOk, phoneOk, toE164, validateLead, type FieldErrors } from '@/lib/lead/validate';
import { initStore } from '@/lib/store';
import { site } from '@/data/site';

export interface FormDeps {
  page: PageConfig;
  doc: Document;
  win: Window;
  submit: (payload: LeadPayload) => Promise<SubmitResult>;
  navigate: (url: string) => void;
  attribution: () => Attribution;
}

const ERR_FIELDS = ['name', 'phone', 'kvkk'] as const;

function realDeps(ctx: BootContext): FormDeps {
  return {
    page: ctx.page,
    doc: document,
    win: window,
    submit: (payload) => submitLead(payload),
    navigate: (url) => window.location.assign(url),
    attribution: () => {
      captureAttribution({ href: location.href, referrer: document.referrer });
      return readAttribution();
    },
  };
}

function setError(input: HTMLElement | null, errEl: HTMLElement | null, on: boolean): void {
  input?.setAttribute('aria-invalid', on ? 'true' : 'false');
  if (errEl) errEl.hidden = !on;
}

/** Student/parent wording: seg buttons, `[data-l-student]` labels and the hidden `who` inputs. */
export function setWho(doc: Document, who: 'student' | 'parent'): void {
  doc.querySelectorAll<HTMLElement>('#lead-form [data-who]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.who === who));
  });
  doc.querySelectorAll<HTMLElement>('[data-l-student]').forEach((el) => {
    el.textContent = (who === 'parent' ? el.dataset.lParent : el.dataset.lStudent) ?? el.textContent;
  });
  doc.querySelectorAll<HTMLInputElement>('form[data-lead] input[name="who"]').forEach((i) => {
    i.value = who;
  });
}

function currentWho(doc: Document, page: PageConfig): 'student' | 'parent' {
  const pressed = doc.querySelector<HTMLElement>('#lead-form [data-who][aria-pressed="true"]')?.dataset.who;
  if (pressed === 'parent' || pressed === 'student') return pressed;
  return page.who === 'parent' ? 'parent' : 'student';
}

function parseCalc(raw: string | undefined): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function showFailure(form: HTMLFormElement, doc: Document, parent: boolean, queued: boolean): void {
  let box = form.querySelector<HTMLElement>('[data-form-error]');
  if (!box) {
    box = doc.createElement('div');
    box.className = 'err';
    box.setAttribute('role', 'alert');
    box.setAttribute('data-form-error', '');
    box.style.cssText = 'flex-wrap:wrap;margin-top:0.9rem;gap:0.4rem 1rem';
    form.querySelector('button[type="submit"]')?.before(box);
  }
  const stored = queued ? ' Bilgilerin bu cihazda saklandı, bağlantı düzelince yeniden deneyeceğiz.' : '';
  const text = parent
    ? `Talebinizi şu an gönderemedik.${stored} Beklemek istemezseniz arayın ya da WhatsApp’tan yazın.`
    : `Talebini şu an gönderemedik.${stored} Beklemek istemezsen ara ya da WhatsApp’tan yaz.`;
  const message = doc.createElement('span');
  message.textContent = text;
  const call = doc.createElement('a');
  call.className = 'link';
  call.href = `tel:${site.phone.tel}`;
  call.textContent = `Ara: ${site.phone.display}`;
  const wa = doc.createElement('button');
  wa.type = 'button';
  wa.className = 'link';
  wa.setAttribute('data-wa', '');
  wa.textContent = 'WhatsApp’tan yaz';
  box.replaceChildren(message, call, wa);
  box.hidden = false;
}

/** Binds one lead form. Exported for tests. */
export function bindLeadForm(form: HTMLFormElement, deps: FormDeps): void {
  if (form.dataset.cgBound === '1') return;
  form.dataset.cgBound = '1';
  form.noValidate = true;
  const { doc, win } = deps;

  const field = (name: string) => form.querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`);
  const nameInput = field('name') as HTMLInputElement | null;
  const phoneInput = field('phone') as HTMLInputElement | null;
  const kvkkInput = (field('kvkk') ?? form.querySelector('input[type="checkbox"]')) as HTMLInputElement | null;
  if (!nameInput || !phoneInput || !kvkkInput) return;
  const errOf = (input: HTMLElement) => form.querySelector<HTMLElement>(`[id="${input.id}-err"]`);
  const inputs = { name: nameInput, phone: phoneInput, kvkk: kvkkInput };
  const submitBtn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const idle = submitBtn?.textContent ?? '';

  const leadIdInput = field('lead_id');
  const leadId = leadIdInput?.value || newLeadId();
  if (leadIdInput) leadIdInput.value = leadId;

  let busy = false;
  let started = false;
  const kind = (): FormKind => {
    const declared = field('form')?.value as FormKind | undefined;
    if (declared && FORM_KINDS.includes(declared)) return declared;
    return form.id === 'soru' ? 'soru' : 'lead';
  };
  const pageKey = () => (win.location.pathname === '/' ? 'home' : win.location.pathname.replace(/^\/|\/$/g, ''));

  const isOk = {
    name: () => nameOk(nameInput.value),
    phone: () => phoneOk(phoneInput.value),
    kvkk: () => kvkkInput.checked,
  };
  for (const key of ERR_FIELDS) {
    const clear = () => {
      if (inputs[key].getAttribute('aria-invalid') === 'true' && isOk[key]()) setError(inputs[key], errOf(inputs[key]), false);
    };
    inputs[key].addEventListener('input', clear);
    inputs[key].addEventListener('change', clear);
  }
  phoneInput.addEventListener('blur', () => {
    if (phoneInput.value.trim()) setError(phoneInput, errOf(phoneInput), !isOk.phone());
  });
  nameInput.addEventListener('blur', () => {
    if (nameInput.value.trim()) setError(nameInput, errOf(nameInput), !isOk.name());
  });
  form.addEventListener('focusin', () => {
    if (started) return;
    started = true;
    track('form_start', { form: kind(), placement: field('placement')?.value ?? `${pageKey()}#${form.id}` });
  });

  form.querySelectorAll<HTMLElement>('[data-who]').forEach((b) => {
    b.addEventListener('click', () => setWho(doc, b.dataset.who === 'parent' ? 'parent' : 'student'));
  });

  const collect = (): LeadPayload => {
    const shared = (id: string) => doc.getElementById(id) as HTMLSelectElement | null;
    const program = normalizeProgram(field('program')?.value || shared('f-program')?.value || programValue(deps.page.program));
    const country = normalizeCountry(field('country')?.value || shared('f-country')?.value || countryValue(deps.page.country));
    const hiddenWho = field('who')?.value;
    const marketing =
      getConsent() === 'granted' || (field('marketing') as HTMLInputElement | null)?.checked === true;
    const attribution = deps.attribution();
    return buildPayload({
      leadId,
      form: kind(),
      placement: field('placement')?.value || `${pageKey()}#${form.id}`,
      page: {
        path: field('page_path')?.value || win.location.pathname,
        template: field('template')?.value || undefined,
        title: doc.title,
      },
      fields: {
        name: nameInput.value,
        phone: toE164(phoneInput.value),
        program,
        country,
        who: hiddenWho === 'parent' || hiddenWho === 'student' ? hiddenWho : currentWho(doc, deps.page),
        office: field('office')?.value,
        preferred_day: field('preferred_day')?.value,
      },
      calc: parseCalc(field('calc')?.value),
      marketing,
      meta: collectMetaFields({ leadId, marketingConsent: marketing, attribution }),
      attribution,
      hp: field('hp')?.value ?? '',
      turnstileToken: field('cf-turnstile-response')?.value,
    });
  };

  const setBusy = (on: boolean) => {
    busy = on;
    if (!submitBtn) return;
    submitBtn.disabled = on;
    submitBtn.setAttribute('aria-busy', String(on));
    submitBtn.textContent = on ? 'Gönderiliyor' : idle;
  };
  win.addEventListener('pageshow', (e) => {
    if ((e as PageTransitionEvent).persisted) setBusy(false);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (busy) return;
    const errors: FieldErrors = validateLead({ name: nameInput.value, phone: phoneInput.value, kvkk: kvkkInput.checked });
    for (const key of ERR_FIELDS) setError(inputs[key], errOf(inputs[key]), errors[key]);
    if (hasErrors(errors)) {
      const bad = ERR_FIELDS.filter((k) => errors[k]);
      track('form_error', { form: kind(), fields: bad });
      inputs[bad[0]].focus();
      return;
    }
    if ((field('hp')?.value ?? '') !== '') {
      // Honeypot filled: behave like a success, send nothing.
      deps.navigate(thankYouUrl(kind()));
      return;
    }
    const box = form.querySelector<HTMLElement>('[data-form-error]');
    if (box) box.hidden = true;
    setBusy(true);
    const payload = collect();
    resetTurnstile(win, form);
    void deps.submit(payload).then((result) => {
      if (result.ok) {
        deps.navigate(thankYouUrl(kind()));
        return;
      }
      setBusy(false);
      showFailure(form, doc, currentWho(doc, deps.page) === 'parent', result.queued);
    });
  });
}

/**
 * A Turnstile token is single-use: after it is read for one submit, ask the widget for a new one so a
 * second submit (a retry after an error) does not reuse it. No-op when the widget is not rendered.
 */
export function resetTurnstile(win: Window, scope: ParentNode): void {
  const widget = scope.querySelector('.cf-turnstile');
  const api = (win as Window & { turnstile?: { reset(el?: Element): void } }).turnstile;
  if (!widget || !api) return;
  try {
    api.reset(widget);
  } catch {
    /* widget not rendered yet */
  }
}

/** boot.ts entry: binds every lead form on the page (anchor elements and the known ids). */
export default function init(els: HTMLElement[], ctx: BootContext): void {
  initStore(ctx.page); // shared selection (WP-06): keeps selects, chips and hidden inputs in step
  const deps = realDeps(ctx);
  const forms = new Set<HTMLFormElement>();
  document.querySelectorAll<HTMLFormElement>('form#soru, form#lead-form, form[data-lead]').forEach((f) => forms.add(f));
  for (const el of els) if (el instanceof HTMLFormElement) forms.add(el);
  forms.forEach((f) => bindLeadForm(f, deps));
  document.addEventListener('cg:who', (e) => {
    const who = (e as CustomEvent<string>).detail;
    setWho(document, who === 'parent' ? 'parent' : 'student');
  });
  setWho(document, ctx.page.who === 'parent' ? 'parent' : currentWho(document, ctx.page));
}
