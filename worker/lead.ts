// POST /api/lead (plan 11.3). Validates a lead from the site forms and hands it to the configured
// sink: log only (`sink`), the Make.com hook (`make`), the CRM (`crm`), both, or a local store first
// (`db`, the self-hosted server in server/: SQLite plus an outbox). The browser client is
// src/lib/lead/client.ts (WP-13): a 4xx is final there (not queued), 5xx/408/429 are retried later.
//
// Types are declared locally on purpose: the root tsconfig uses the DOM lib, which clashes with the
// global @cloudflare/workers-types declarations.
import { site } from '../src/data/site';
import { nationalPhone } from '../src/lib/lead/validate';
import {
  createMemoryCapiReceiptStore,
  sendCapiLeadEvent,
  type CapiReceiptStore,
} from './capi-lead';

export interface RateLimiterBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

export interface Env {
  /** Static assets binding (wrangler `assets.binding`). */
  ASSETS: { fetch(request: Request): Promise<Response> };
  /** `sink` (default outside production), `make`, `crm`, `both`, `db` (needs `Deps.store`). */
  LEAD_MODE?: string;
  /** `production` makes sink or unset LEAD_MODE fail closed with 503. */
  DEPLOY_ENV?: string;
  /** CRM webhook, for example https://portal.campusglobal.com.tr/api/webhooks/leads (TODO(client) Q1). */
  CRM_URL?: string;
  /** Secret, set with `wrangler secret put CRM_SECRET`. Never in the repo. */
  CRM_SECRET?: string;
  /** CRM `formSite` value. TODO(client) Q1: the allowed value for Campus Global is not confirmed. */
  CRM_FORM_SITE?: string;
  /** CRM `source` value. TODO(client) Q1: omitted from the body when unset. */
  CRM_SOURCE?: string;
  MAKE_HOOK_URL?: string;
  /** Optional Cloudflare Turnstile secret (Q8). When set, a valid token becomes mandatory. */
  TURNSTILE_SECRET?: string;
  /** Optional Workers Rate Limiting binding (wrangler `ratelimits`). */
  RATE_LIMITER?: RateLimiterBinding;
  /** Meta CAPI (server env only; never commit the token). Default pixel: Campus Global. */
  META_PIXEL_ID?: string;
  META_CAPI_TOKEN?: string;
  META_TEST_EVENT_CODE?: string;
}

/** Result of storing a lead locally (mode `db`). `duplicate` is true when the lead id was already stored. */
export interface StoreResult {
  duplicate: boolean;
}

export interface Deps {
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  now?: () => Date;
  uuid?: () => string;
  /**
   * Mode `db`: persists the lead before the answer (the self-hosted server injects a SQLite store).
   * Without it, mode `db` fails closed with 503, so a Worker without storage never drops a lead.
   */
  store?: (lead: Lead) => Promise<StoreResult>;
  /** Client IP for the rate limit and Turnstile. Default: the `CF-Connecting-IP` header (Cloudflare). */
  clientIp?: (request: Request) => string | null;
  /** Dedupes Meta CAPI Lead sends by `(pixel, event_name, event_id)`. */
  capiReceipt?: CapiReceiptStore;
}

export const MAX_BODY_BYTES = 16 * 1024;
export const THANK_YOU_PATH = '/tesekkurler/';
export const FORM_KINDS = ['lead', 'soru', 'calc', 'eligibility', 'office', 'yks-robot'] as const;
export type FormKind = (typeof FORM_KINDS)[number];

/** Attempts against the CRM: the first try plus two retries (plan 11.3 step 6). */
export const CRM_ATTEMPTS = 3;
export const CRM_TIMEOUT_MS = 5000;
export const CRM_BACKOFF_MS = [300, 900] as const;

const SITE_FALLBACK = 'campusglobal.com.tr';
const LEAD_ID_RE = /^[A-Za-z0-9._-]{8,64}$/;
const FIELD_MAX = 200;
const CALC_MAX_BYTES = 8 * 1024;

export interface Lead {
  leadId: string;
  receivedAt: string;
  clientCreatedAt: string | null;
  site: string;
  form: FormKind;
  placement: string;
  pagePath: string;
  pageTemplate: string | null;
  pageTitle: string | null;
  name: string;
  /** E.164 (+90...). */
  phone: string;
  program: string | null;
  country: string | null;
  who: 'student' | 'parent' | null;
  office: string | null;
  preferredDay: string | null;
  calc: Record<string, unknown> | null;
  consent: { kvkkVersion: string; acceptedAt: string; marketing: boolean };
  attribution: Record<string, unknown> | null;
  turnstileToken: string | null;
  webEventId: string;
  fbp: string | null;
  fbc: string | null;
  fbclid: string | null;
  eventSourceUrl: string | null;
  clientUserAgent: string | null;
}

export type RequestKind = 'json' | 'form';

export type ParseOutcome =
  | { kind: 'ok'; lead: Lead; requestKind: RequestKind }
  | { kind: 'honeypot'; leadId: string; form: FormKind; requestKind: RequestKind }
  | { kind: 'invalid'; error: string; fields: string[]; requestKind: RequestKind };

// ---------------------------------------------------------------- small helpers

const asRecord = (v: unknown): Record<string, unknown> | null =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;

/** Trimmed string without control characters, cut to `max`; empty and non-strings become null. */
function clean(value: unknown, max = FIELD_MAX): string | null {
  if (typeof value !== 'string') return null;
  const s = value.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);
  return s === '' ? null : s;
}

function truthyConsent(value: unknown): boolean {
  if (value === true || value === 1) return true;
  if (typeof value === 'string') return ['1', 'true', 'on', 'yes', 'evet'].includes(value.trim().toLowerCase());
  return false;
}

function asFormKind(value: unknown): FormKind {
  return (FORM_KINDS as readonly string[]).includes(String(value)) ? (value as FormKind) : 'lead';
}

function cleanPath(value: unknown): string {
  const s = clean(value, 300);
  return s !== null && s.startsWith('/') && !s.startsWith('//') ? s : '/';
}

function cleanLeadId(value: unknown, uuid: () => string): string {
  const s = typeof value === 'string' ? value.trim() : '';
  return LEAD_ID_RE.test(s) ? s : uuid();
}

function cleanIso(value: unknown): string | null {
  const s = clean(value, 40);
  if (s === null) return null;
  const t = Date.parse(s);
  return Number.isNaN(t) ? null : new Date(t).toISOString();
}

function cleanCalc(value: unknown): Record<string, unknown> | null {
  let obj: unknown = value;
  if (typeof value === 'string') {
    if (value.trim() === '' || value.length > CALC_MAX_BYTES) return null;
    try {
      obj = JSON.parse(value);
    } catch {
      return null;
    }
  }
  const rec = asRecord(obj);
  if (rec === null || Object.keys(rec).length === 0) return null;
  return JSON.stringify(rec).length <= CALC_MAX_BYTES ? rec : null;
}

/** Masks all but the first two and last two digits: `+905321234567` becomes `+90********67`. */
export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length <= 4) return '*'.repeat(digits.length);
  const prefix = phone.startsWith('+') ? '+' : '';
  return `${prefix}${digits.slice(0, 2)}${'*'.repeat(digits.length - 4)}${digits.slice(-2)}`;
}

/** Reads at most `max` bytes. Returns null when the body is larger. */
export async function readLimited(request: Request, max: number): Promise<string | null> {
  const declared = Number(request.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > max) return null;
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    chunks.push(value);
  }
  const buf = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    buf.set(c, offset);
    offset += c.byteLength;
  }
  return new TextDecoder().decode(buf);
}

// ---------------------------------------------------------------- parsing

/** Both body formats are reduced to this flat shape before validation. */
interface Raw {
  hp: unknown;
  form: unknown;
  leadId: unknown;
  createdAt: unknown;
  site: unknown;
  placement: unknown;
  pagePath: unknown;
  template: unknown;
  title: unknown;
  name: unknown;
  phone: unknown;
  program: unknown;
  country: unknown;
  who: unknown;
  office: unknown;
  preferredDay: unknown;
  calc: unknown;
  kvkk: unknown;
  kvkkVersion: unknown;
  marketing: unknown;
  attribution: unknown;
  turnstile: unknown;
  webEventId: unknown;
  fbp: unknown;
  fbc: unknown;
  fbclid: unknown;
  marketingConsent: unknown;
  eventSourceUrl: unknown;
  clientUserAgent: unknown;
}

/** JSON body of plan 11.1. Top-level `name`/`phone`/... are accepted too, to be forgiving. */
function rawFromJson(body: Record<string, unknown>): Raw {
  const fields = asRecord(body.fields) ?? {};
  const page = asRecord(body.page) ?? {};
  const consent = asRecord(body.consent) ?? {};
  const pick = (key: string) => fields[key] ?? body[key];
  return {
    hp: body.hp,
    form: body.form,
    leadId: body.lead_id,
    createdAt: body.created_at,
    site: body.site,
    placement: body.placement,
    pagePath: page.path ?? body.page_path,
    template: page.template ?? body.template,
    title: page.title ?? body.page_title,
    name: pick('name'),
    phone: pick('phone'),
    program: pick('program'),
    country: pick('country'),
    who: pick('who'),
    office: pick('office'),
    preferredDay: pick('preferred_day'),
    calc: body.calc,
    kvkk: consent.kvkk_notice_accepted ?? body.kvkk,
    kvkkVersion: consent.kvkk_text_version,
    marketing: consent.marketing ?? body.marketing ?? body.marketingConsent,
    attribution: body.attribution,
    turnstile: body.turnstile_token ?? body['cf-turnstile-response'],
    webEventId: body.webEventId ?? body.lead_id,
    fbp: body.fbp,
    fbc: body.fbc,
    fbclid: body.fbclid,
    marketingConsent: body.marketingConsent ?? consent.marketing,
    eventSourceUrl: body.eventSourceUrl,
    clientUserAgent: body.clientUserAgent,
  };
}

/** Flat urlencoded body of a no-JS form POST (`kvkk` is `1` or `true`, `calc` a JSON string). */
function rawFromForm(params: URLSearchParams): Raw {
  const get = (key: string) => params.get(key) ?? undefined;
  return {
    hp: get('hp'),
    form: get('form'),
    leadId: get('lead_id'),
    createdAt: undefined,
    site: undefined,
    placement: get('placement'),
    pagePath: get('page_path'),
    template: get('template'),
    title: get('page_title'),
    name: get('name'),
    phone: get('phone'),
    program: get('program'),
    country: get('country'),
    who: get('who'),
    office: get('office'),
    preferredDay: get('preferred_day'),
    calc: get('calc'),
    kvkk: get('kvkk'),
    kvkkVersion: undefined,
    marketing: get('marketing'),
    attribution: undefined,
    turnstile: get('cf-turnstile-response'),
    webEventId: get('lead_id'),
    fbp: undefined,
    fbc: undefined,
    fbclid: undefined,
    marketingConsent: get('marketing'),
    eventSourceUrl: undefined,
    clientUserAgent: undefined,
  };
}

const HOST_RE = /^[a-z0-9.-]{3,100}$/i;

/** Pure: turns a parsed body into a validated Lead, a silent honeypot hit, or a list of bad fields. */
export function parseLead(
  body: Record<string, unknown> | URLSearchParams,
  requestKind: RequestKind,
  deps: Required<Pick<Deps, 'now' | 'uuid'>>,
  requestHost = SITE_FALLBACK,
): ParseOutcome {
  const raw = body instanceof URLSearchParams ? rawFromForm(body) : rawFromJson(body);
  const form = asFormKind(raw.form);
  const leadId = cleanLeadId(raw.leadId, deps.uuid);

  // Honeypot first: a bot gets the same answer as a human, nothing is forwarded (plan 11.3 step 2).
  if (typeof raw.hp === 'string' && raw.hp.trim() !== '') {
    return { kind: 'honeypot', leadId, form, requestKind };
  }

  const name = clean(raw.name, 120);
  const e164 = (() => {
    const national = nationalPhone(raw.phone);
    return national === null ? null : `+90${national}`;
  })();
  const fields: string[] = [];
  if (name === null || [...name].length < 2) fields.push('name');
  if (e164 === null) fields.push('phone');
  if (!truthyConsent(raw.kvkk)) fields.push('kvkk');
  if (fields.length > 0 || name === null || e164 === null) {
    return { kind: 'invalid', error: fields.length ? 'invalid_fields' : 'invalid', fields, requestKind };
  }

  const receivedAt = deps.now().toISOString();
  const who = raw.who === 'parent' || raw.who === 'student' ? raw.who : null;
  const site = clean(raw.site, 100);
  const calcAllowed = form === 'calc' || form === 'eligibility' || form === 'yks-robot';
  return {
    kind: 'ok',
    requestKind,
    lead: {
      leadId,
      receivedAt,
      clientCreatedAt: cleanIso(raw.createdAt),
      site: site !== null && HOST_RE.test(site) ? site : requestHost,
      form,
      placement: clean(raw.placement, 160) ?? 'unknown',
      pagePath: cleanPath(raw.pagePath),
      pageTemplate: clean(raw.template, 16),
      pageTitle: clean(raw.title, 200),
      name,
      phone: e164,
      program: clean(raw.program, 40),
      country: clean(raw.country, 60),
      who,
      office: clean(raw.office, 60),
      preferredDay: clean(raw.preferredDay, 30),
      calc: calcAllowed ? cleanCalc(raw.calc) : null,
      consent: {
        kvkkVersion: clean(raw.kvkkVersion, 60) ?? (requestKind === 'form' ? 'form-post' : 'unknown'),
        acceptedAt: receivedAt,
        marketing: truthyConsent(raw.marketing) || truthyConsent(raw.marketingConsent),
      },
      attribution: asRecord(raw.attribution),
      turnstileToken: clean(raw.turnstile, 2048),
      webEventId: (() => {
        const s = typeof raw.webEventId === 'string' ? raw.webEventId.trim() : '';
        return LEAD_ID_RE.test(s) ? s : leadId;
      })(),
      fbp: clean(raw.fbp, 200),
      fbc: clean(raw.fbc, 200),
      fbclid: clean(raw.fbclid, 200),
      eventSourceUrl: clean(raw.eventSourceUrl, 500),
      clientUserAgent: clean(raw.clientUserAgent, 500),
    },
  };
}

const DEFAULT_META_PIXEL = '1115142594363113';

async function maybeSendCapi(
  lead: Lead,
  env: Env,
  deps: ResolvedDeps,
  request: Request,
): Promise<void> {
  if (lead.consent.marketing !== true) return;
  const token = env.META_CAPI_TOKEN?.trim();
  if (!token) return;
  const pixelId = (env.META_PIXEL_ID?.trim() || DEFAULT_META_PIXEL).slice(0, 32);
  const receipt = deps.capiReceipt ?? createMemoryCapiReceiptStore();
  await sendCapiLeadEvent(
    {
      leadId: lead.leadId,
      webEventId: lead.webEventId,
      phone: lead.phone,
      name: lead.name,
      marketingConsent: true,
      fbp: lead.fbp,
      fbc: lead.fbc,
      fbclid: lead.fbclid,
      eventSourceUrl: lead.eventSourceUrl,
      clientUserAgent: lead.clientUserAgent,
      eventTimeIso: lead.clientCreatedAt ?? lead.receivedAt,
      clientIp: deps.clientIp(request),
    },
    {
      pixelId,
      token,
      testEventCode: env.META_TEST_EVENT_CODE?.trim() || undefined,
      fetch: deps.fetch,
      receipt,
    },
  );
}

// ---------------------------------------------------------------- sinks

/** First word(s) as `firstName`, the rest as `lastName` (CRM contract of Apply2Campus). */
export function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { firstName: parts[0] ?? '-', lastName: '-' };
  return { firstName: parts[0], lastName: parts.slice(1).join(' ') };
}

const WHO_LABEL = { student: 'Öğrenci', parent: 'Veli' } as const;

const FORM_LABEL: Record<FormKind, string> = {
  lead: 'Ücretsiz ön görüşme',
  soru: 'Kısa soru formu',
  calc: 'Hesaplama formu',
  eligibility: 'Uygunluk formu',
  office: 'Ofis randevusu',
  'yks-robot': 'YKS tercih robotu',
};

const PROGRAM_LABEL: Record<string, string> = {
  dil: 'Dil okulu',
  universite: 'Üniversite (lisans)',
  yukseklisans: 'Yüksek lisans',
  lise: 'Yurtdışında lise',
  yazokulu: 'Yaz okulu',
  workandstudy: 'Work & Study',
  workandtravel: 'Work & Travel',
  diploma: 'Diploma & sertifika',
  teach: 'Teach in USA',
  sinav: 'Sınav hazırlığı',
  kararsiz: 'Henüz karar vermedi',
};

const DAY_LABEL: Record<string, string> = {
  'fark-etmez': 'Fark etmez',
  pazartesi: 'Pazartesi',
  sali: 'Salı',
  carsamba: 'Çarşamba',
  persembe: 'Perşembe',
  cuma: 'Cuma',
};

const REF_LABEL: Record<string, string> = {
  instagramchat: 'Instagram sohbet',
  instagram: 'Instagram',
  facebook: 'Facebook',
  google: 'Google',
  tiktok: 'TikTok',
  youtube: 'YouTube',
};

function labelOf(map: Record<string, string>, value: string | null | undefined): string | null {
  if (!value) return null;
  return map[value] ?? value;
}

function pageUrlOf(lead: Lead): string {
  return `https://${lead.site}${lead.pagePath}`;
}

function formLabelOf(lead: Lead): string {
  return FORM_LABEL[lead.form] ?? `Web formu (${lead.form})`;
}

function placementLabel(placement: string): string | null {
  const p = placement.trim();
  if (!p) return null;
  if (/ucretsiz-danismanlik|ön-görüşme|on-goruşme|on-gorusme/i.test(p)) return 'Ücretsiz ön görüşme formu';
  if (p.includes('#')) {
    const hash = p.slice(p.indexOf('#') + 1).replace(/[-_]+/g, ' ').trim();
    return hash || p;
  }
  return p;
}

/** Human-readable attribution for CRM notes (no raw utm dumps). */
function attributionLabel(attribution: Record<string, unknown> | null): string | null {
  if (attribution === null) return null;
  const ref = clean(attribution.influencer_ref, 80);
  if (ref) return labelOf(REF_LABEL, ref) ?? ref;
  for (const touch of ['last', 'first'] as const) {
    const t = asRecord(attribution[touch]);
    if (t === null) continue;
    const source = clean(t.utm_source, 80);
    if (source) return labelOf(REF_LABEL, source) ?? source;
    const medium = clean(t.utm_medium, 80);
    if (medium) return medium;
  }
  return null;
}

/**
 * CRM `notes` / öğrenci mesajı: danışmanın okuyacağı Türkçe özet.
 * Yapılandırılmış alanlar (ülke, sayfa, form) ayrıca JSON’da gider.
 */
export function buildCrmNotes(lead: Lead): string {
  const lines: string[] = [];
  const add = (label: string, value: string | null | undefined) => {
    if (value) lines.push(`${label}: ${value}`);
  };
  add('İlgilenen', lead.who ? WHO_LABEL[lead.who] : null);
  add('Program', labelOf(PROGRAM_LABEL, lead.program));
  add('Ülke', lead.country);
  add('Ofis', lead.office);
  add('Tercih edilen gün', labelOf(DAY_LABEL, lead.preferredDay));
  add('Form konumu', placementLabel(lead.placement));
  if (lead.pageTitle) add('Sayfa başlığı', lead.pageTitle);
  add('Referans', attributionLabel(lead.attribution));
  if (lead.calc) {
    const compact = Object.entries(lead.calc)
      .filter(([, v]) => v != null && String(v).trim() !== '')
      .map(([k, v]) => `${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`)
      .slice(0, 8);
    if (compact.length) lines.push(`Hesaplama — ${compact.join(' · ')}`);
  }
  return lines.join('\n');
}

/** @deprecated Prefer buildCrmNotes; kept for Make payload compatibility. */
export function buildMessage(lead: Lead): string {
  const lines = [
    `Form: ${formLabelOf(lead)}`,
    `Sayfa: ${pageUrlOf(lead)}`,
    buildCrmNotes(lead),
    `Kayıt no: ${lead.leadId}`,
  ].filter(Boolean);
  return lines.join('\n');
}

/**
 * CRM webhook body. Structured fields map into CRM lead card; `notes` becomes
 * the readable "Öğrenci mesajı". `message` keeps a short parseable Form/Sayfa pair.
 */
export function toCrmBody(lead: Lead, env: Pick<Env, 'CRM_FORM_SITE' | 'CRM_SOURCE'>): Record<string, unknown> {
  const { firstName, lastName } = splitName(lead.name);
  const ref = lead.attribution ? clean(lead.attribution.influencer_ref, 80) : null;
  const pageUrl = pageUrlOf(lead);
  const formSource = formLabelOf(lead);
  const notes = buildCrmNotes(lead);
  return {
    firstName,
    lastName,
    fullName: lead.name,
    phone: lead.phone,
    ...(env.CRM_SOURCE ? { source: env.CRM_SOURCE } : { source: 'FORM' }),
    formKind: 'WEB_FORM',
    formSite: env.CRM_FORM_SITE || 'CampusGlobal',
    formSource,
    form_source: formSource,
    form_label: formSource,
    pageUrl,
    page_url: pageUrl,
    ...(lead.country ? { country: lead.country, interestedCountry: lead.country } : {}),
    ...(lead.who ? { who: lead.who, kimin_icin: WHO_LABEL[lead.who] } : {}),
    ...(lead.program ? { program: labelOf(PROGRAM_LABEL, lead.program) ?? lead.program } : {}),
    ...(ref ? { referrer: ref, influencer_ref: ref } : {}),
    scenario: `site-${lead.form}`,
    // CRM parseLegacyFormMessage understands Form/Sayfa; leftover stays empty.
    message: `Form: ${formSource}\nSayfa: ${pageUrl}`,
    // Shown as "Öğrenci mesajı" after CRM maps `notes`.
    notes,
    externalId: lead.leadId,
    lead_id: lead.webEventId,
    webEventId: lead.webEventId,
    ...(lead.fbp ? { fbp: lead.fbp } : {}),
    ...(lead.fbc ? { fbc: lead.fbc } : {}),
    ...(lead.fbclid ? { fbclid: lead.fbclid } : {}),
    marketingConsent: lead.consent.marketing === true,
    ...(lead.eventSourceUrl ? { eventSourceUrl: lead.eventSourceUrl } : {}),
    ...(lead.clientUserAgent ? { clientUserAgent: lead.clientUserAgent } : {}),
  };
}

/** Make.com body: the normalised lead, flat, in camelCase. TODO(client): confirm the hook's scenario. */
export function toMakeBody(lead: Lead): Record<string, unknown> {
  return {
    leadId: lead.leadId,
    receivedAt: lead.receivedAt,
    site: lead.site,
    form: lead.form,
    placement: lead.placement,
    pagePath: lead.pagePath,
    pageTemplate: lead.pageTemplate,
    pageTitle: lead.pageTitle,
    name: lead.name,
    phone: lead.phone,
    program: lead.program,
    country: lead.country,
    who: lead.who,
    office: lead.office,
    preferredDay: lead.preferredDay,
    calc: lead.calc,
    consent: lead.consent,
    attribution: lead.attribution,
    message: buildMessage(lead),
  };
}

export type SinkResult =
  | { ok: true; duplicate: boolean; leadId: string }
  | { ok: false; status: 502 | 503; error: string };

const transient = (status: number) => status >= 500 || status === 408 || status === 429;

interface PostOptions {
  url: string;
  headers: Record<string, string>;
  body: unknown;
}

/**
 * POSTs JSON with up to CRM_ATTEMPTS tries. A 5xx, 408, 429, network error or timeout is retried
 * after a backoff; any other status is final. Returns the last response, or null when every try
 * threw.
 */
export async function postWithRetry(
  opts: PostOptions,
  deps: Required<Pick<Deps, 'fetch' | 'sleep'>>,
  label: string,
): Promise<{ status: number; json: Record<string, unknown> | null; attempts: number } | null> {
  let last: { status: number; json: Record<string, unknown> | null; attempts: number } | null = null;
  for (let attempt = 1; attempt <= CRM_ATTEMPTS; attempt++) {
    try {
      const res = await deps.fetch(opts.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...opts.headers },
        body: JSON.stringify(opts.body),
        signal: AbortSignal.timeout(CRM_TIMEOUT_MS),
      });
      const json = asRecord(await res.json().catch(() => null));
      last = { status: res.status, json, attempts: attempt };
      if (!transient(res.status)) return last;
      console.warn(JSON.stringify({ evt: 'lead_sink_retry', sink: label, status: res.status, attempt }));
    } catch (err) {
      last = null;
      console.warn(
        JSON.stringify({ evt: 'lead_sink_retry', sink: label, error: err instanceof Error ? `${err.name}: ${err.message}`.slice(0, 160) : 'error', attempt }),
      );
    }
    if (attempt < CRM_ATTEMPTS) await deps.sleep(CRM_BACKOFF_MS[attempt - 1] ?? 1000);
  }
  return last;
}

async function sendToCrm(lead: Lead, env: Env, deps: ResolvedDeps): Promise<SinkResult> {
  if (!env.CRM_URL || !env.CRM_SECRET) {
    console.error(JSON.stringify({ evt: 'lead_config_error', error: 'CRM_URL or CRM_SECRET is not set', leadId: lead.leadId }));
    return { ok: false, status: 503, error: 'not_configured' };
  }
  const res = await postWithRetry(
    {
      url: env.CRM_URL,
      headers: {
        Authorization: `Bearer ${env.CRM_SECRET}`,
        'x-make-scenario': `campusglobal-site-${lead.form}`,
        'Idempotency-Key': lead.leadId,
      },
      body: toCrmBody(lead, env),
    },
    deps,
    'crm',
  );
  if (res !== null && res.status >= 200 && res.status < 300) {
    const crmId = typeof res.json?.leadId === 'string' ? res.json.leadId : lead.leadId;
    return { ok: true, duplicate: res.json?.duplicate === true, leadId: crmId };
  }
  // A CRM 4xx is our fault (secret, body shape), not the visitor's. Answer 502 so the client
  // queues the lead instead of treating the answer as final and dropping it.
  console.error(
    JSON.stringify({ evt: 'lead_crm_failed', status: res?.status ?? 0, attempts: res?.attempts ?? CRM_ATTEMPTS, leadId: lead.leadId }),
  );
  return { ok: false, status: 502, error: 'crm_unavailable' };
}

async function sendToMake(lead: Lead, env: Env, deps: ResolvedDeps): Promise<boolean> {
  if (!env.MAKE_HOOK_URL) {
    console.error(JSON.stringify({ evt: 'lead_config_error', error: 'MAKE_HOOK_URL is not set', leadId: lead.leadId }));
    return false;
  }
  const res = await postWithRetry({ url: env.MAKE_HOOK_URL, headers: {}, body: toMakeBody(lead) }, deps, 'make');
  const ok = res !== null && res.status >= 200 && res.status < 300;
  if (!ok) console.error(JSON.stringify({ evt: 'lead_make_failed', status: res?.status ?? 0, leadId: lead.leadId }));
  return ok;
}

/** Sink mode: log only, with the phone masked and no name. */
function logSink(lead: Lead): void {
  console.log(
    JSON.stringify({
      evt: 'lead_sink',
      leadId: lead.leadId,
      form: lead.form,
      placement: lead.placement,
      page: lead.pagePath,
      template: lead.pageTemplate,
      program: lead.program,
      country: lead.country,
      who: lead.who,
      phone: maskPhone(lead.phone),
      nameLength: [...lead.name].length,
      hasCalc: lead.calc !== null,
    }),
  );
}

export type LeadMode = 'sink' | 'make' | 'crm' | 'both' | 'db';
export const LEAD_MODES: readonly LeadMode[] = ['sink', 'make', 'crm', 'both', 'db'];

/** Deps after defaults; `store` and `capiReceipt` stay optional. */
type ResolvedDeps = Required<Omit<Deps, 'store' | 'capiReceipt'>> & Pick<Deps, 'store' | 'capiReceipt'>;

/**
 * Resolves the delivery mode. Outside production an unset or unknown value is `sink`. In
 * production only `make`, `crm`, `both` and `db` are valid; anything else fails closed (plan 11.3 step 8).
 */
export function resolveMode(env: Pick<Env, 'LEAD_MODE' | 'DEPLOY_ENV'>): LeadMode | null {
  const value = (env.LEAD_MODE ?? '').trim().toLowerCase();
  const valid = (LEAD_MODES as readonly string[]).includes(value);
  if (env.DEPLOY_ENV === 'production') return valid && value !== 'sink' ? (value as LeadMode) : null;
  return valid ? (value as LeadMode) : 'sink';
}

/** Mode `db`: store first, answer from the store. Forwarding (e-mail, Make, CRM) is the server's outbox job. */
async function storeLocally(lead: Lead, deps: ResolvedDeps): Promise<SinkResult> {
  if (!deps.store) {
    console.error(JSON.stringify({ evt: 'lead_config_error', error: 'LEAD_MODE db needs a store (self-hosted server only)', leadId: lead.leadId }));
    return { ok: false, status: 503, error: 'not_configured' };
  }
  try {
    const { duplicate } = await deps.store(lead);
    return { ok: true, duplicate, leadId: lead.leadId };
  } catch (err) {
    // Not stored (disk full, locked file): 502 so the browser client queues the lead and retries.
    console.error(
      JSON.stringify({ evt: 'lead_store_failed', error: err instanceof Error ? err.message.slice(0, 160) : 'error', leadId: lead.leadId }),
    );
    return { ok: false, status: 502, error: 'store_unavailable' };
  }
}

export async function deliver(lead: Lead, mode: LeadMode, env: Env, deps: ResolvedDeps): Promise<SinkResult> {
  if (mode === 'db') return storeLocally(lead, deps);
  if (mode === 'sink') {
    logSink(lead);
    return { ok: true, duplicate: false, leadId: lead.leadId };
  }
  if (mode === 'crm') return sendToCrm(lead, env, deps);
  if (mode === 'make') {
    return (await sendToMake(lead, env, deps))
      ? { ok: true, duplicate: false, leadId: lead.leadId }
      : { ok: false, status: 502, error: 'make_unavailable' };
  }
  // both: the CRM decides the answer, Make is a best-effort copy during the migration.
  const [crm] = await Promise.all([sendToCrm(lead, env, deps), sendToMake(lead, env, deps)]);
  return crm;
}

// ---------------------------------------------------------------- guards

/** Cloudflare Turnstile siteverify (Q8). Only called when TURNSTILE_SECRET is set. */
export async function verifyTurnstile(
  token: string | null,
  secret: string,
  ip: string | null,
  fetchImpl: typeof fetch,
): Promise<boolean> {
  if (token === null) return false;
  try {
    const form = new URLSearchParams({ secret, response: token });
    if (ip) form.set('remoteip', ip);
    const res = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(CRM_TIMEOUT_MS),
    });
    const json = asRecord(await res.json().catch(() => null));
    return json?.success === true;
  } catch {
    return false;
  }
}

/** A browser form post always sends Origin; a different host is a cross-site post. No Origin passes (curl, tests). */
export function originAllowed(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (origin === null || origin === 'null') return origin === null;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------- responses

const BASE_HEADERS = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } as const;

function json(status: number, body: Record<string, unknown>, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...BASE_HEADERS, ...extra },
  });
}

function thankYou(request: Request, form: FormKind): Response {
  const location = new URL(`${THANK_YOU_PATH}?f=${encodeURIComponent(form)}`, request.url).toString();
  return new Response(null, { status: 303, headers: { Location: location, ...BASE_HEADERS } });
}

/** Minimal Turkish page for a no-JS form post that failed. Names the phone so the visitor can still reach us. */
function formErrorPage(status: number, message: string): Response {
  const html = `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Formu gönderemedik</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:32rem;margin:15vh auto;padding:0 16px;color:#10241f}a{color:#0a6b5d}</style></head>
<body><main><h1>Formu gönderemedik</h1><p>${message}</p>
<p><a href="tel:${site.phone.tel}">Bizi arayın: ${site.phone.display}</a></p>
<p><a href="javascript:history.back()">Forma geri dön</a></p></main></body></html>`;
  return new Response(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', ...BASE_HEADERS },
  });
}

function fail(kind: RequestKind, status: number, error: string, message: string, extra: Record<string, unknown> = {}, headers: Record<string, string> = {}): Response {
  if (kind === 'form') {
    const res = formErrorPage(status, message);
    for (const [k, v] of Object.entries(headers)) res.headers.set(k, v);
    return res;
  }
  return json(status, { ok: false, error, ...extra }, headers);
}

const FIELD_MESSAGES: Record<string, string> = {
  name: 'Ad soyad alanı eksik.',
  phone: 'Telefon numarası geçerli görünmüyor.',
  kvkk: 'Devam etmek için KVKK onayı gerekli.',
};

// ---------------------------------------------------------------- handler

export async function handleLead(request: Request, env: Env, partial: Deps = {}): Promise<Response> {
  const deps: ResolvedDeps = {
    // Wrapped: calling the global fetch as a property of this object throws 'Illegal invocation' in workerd.
    fetch: partial.fetch ?? ((input, init) => fetch(input, init)),
    sleep: partial.sleep ?? ((ms) => new Promise<void>((resolve) => setTimeout(resolve, ms))),
    now: partial.now ?? (() => new Date()),
    uuid: partial.uuid ?? (() => crypto.randomUUID()),
    store: partial.store,
    capiReceipt: partial.capiReceipt,
    clientIp: partial.clientIp ?? ((req) => req.headers.get('cf-connecting-ip')),
  };

  if (request.method !== 'POST') {
    return json(405, { ok: false, error: 'method_not_allowed' }, { Allow: 'POST' });
  }
  if (!originAllowed(request)) return json(403, { ok: false, error: 'forbidden_origin' });

  const contentType = (request.headers.get('content-type') ?? '').toLowerCase();
  const requestKind: RequestKind = contentType.includes('application/json') ? 'json' : 'form';
  const isForm = contentType.includes('application/x-www-form-urlencoded');

  // Fail closed before anything else: a real lead must never vanish into a mis-set sink (C#17).
  const mode = resolveMode(env);
  if (mode === null) {
    console.error(
      JSON.stringify({ evt: 'lead_config_error', error: 'production needs LEAD_MODE crm, make, both or db', mode: env.LEAD_MODE ?? null }),
    );
    return fail(requestKind, 503, 'not_configured', 'Form geçici olarak kullanılamıyor.', {}, { 'Retry-After': '300' });
  }

  if (requestKind === 'form' && !isForm) {
    return json(415, { ok: false, error: 'unsupported_media_type' });
  }

  const text = await readLimited(request, MAX_BODY_BYTES);
  if (text === null) return fail(requestKind, 413, 'payload_too_large', 'Gönderilen form çok büyük.');

  let parsed: ParseOutcome;
  if (requestKind === 'json') {
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      return json(400, { ok: false, error: 'invalid_json' });
    }
    const rec = asRecord(body);
    if (rec === null) return json(400, { ok: false, error: 'invalid_json' });
    parsed = parseLead(rec, 'json', deps, new URL(request.url).hostname);
  } else {
    parsed = parseLead(new URLSearchParams(text), 'form', deps, new URL(request.url).hostname);
  }

  if (parsed.kind === 'honeypot') {
    // Silent success, nothing forwarded (plan 11.3 step 2).
    console.log(JSON.stringify({ evt: 'lead_honeypot', form: parsed.form }));
    return requestKind === 'form'
      ? thankYou(request, parsed.form)
      : json(200, { ok: true, leadId: parsed.leadId, duplicate: false });
  }
  if (parsed.kind === 'invalid') {
    const message = parsed.fields.map((f) => FIELD_MESSAGES[f]).filter(Boolean).join(' ') || 'Form bilgileri eksik.';
    return fail(requestKind, 400, parsed.error, message, { fields: parsed.fields });
  }

  const { lead } = parsed;
  const ip = deps.clientIp(request);

  if (env.RATE_LIMITER) {
    let allowed = true;
    try {
      allowed = (await env.RATE_LIMITER.limit({ key: ip ?? 'unknown' })).success;
    } catch {
      allowed = true; // a broken limiter must not lose leads
    }
    if (!allowed) {
      return fail(requestKind, 429, 'rate_limited', 'Çok fazla deneme yapıldı, lütfen biraz sonra tekrar deneyin.', {}, { 'Retry-After': '60' });
    }
  }

  if (env.TURNSTILE_SECRET && !(await verifyTurnstile(lead.turnstileToken, env.TURNSTILE_SECRET, ip, deps.fetch))) {
    return fail(requestKind, 400, 'turnstile_failed', 'Güvenlik doğrulaması tamamlanamadı.');
  }

  const result = await deliver(lead, mode, env, deps);
  if (!result.ok) {
    return fail(requestKind, result.status, result.error, 'Formunuzu şu anda iletemedik, lütfen tekrar deneyin veya bizi arayın.', {}, { 'Retry-After': '60' });
  }
  await maybeSendCapi(lead, env, deps, request);
  return requestKind === 'form'
    ? thankYou(request, lead.form)
    : json(200, { ok: true, leadId: result.leadId, duplicate: result.duplicate });
}
