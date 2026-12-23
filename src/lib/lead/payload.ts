// Lead payload (plan 11.1). The /api/lead Worker (WP-14) maps it to the CRM shape.
import { CALC_FORMS, KVKK_TEXT_VERSION, LEAD_SITE, type FormKind } from './config';
import type { Attribution } from './attribution';
import type { MetaFields } from './meta';

export interface LeadPayload {
  lead_id: string;
  created_at: string;
  site: string;
  form: FormKind;
  placement: string;
  page: { path: string; template?: string; title: string };
  fields: Record<string, string>;
  /** Tool state and result, only for calc, eligibility and yks-robot forms. */
  calc?: Record<string, unknown>;
  consent: {
    kvkk_notice_accepted: true;
    kvkk_text_version: string;
    accepted_at: string;
    marketing: boolean;
  };
  attribution: Attribution;
  hp: string;
  /** Cloudflare Turnstile token, only when the widget is rendered (PUBLIC_TURNSTILE_SITE_KEY set). */
  turnstile_token?: string;
  /** Meta browser + CAPI dedup (spec 2026-12-24); `webEventId` equals `lead_id`. */
  webEventId: string;
  fbp?: string | null;
  fbc?: string | null;
  fbclid?: string | null;
  marketingConsent: boolean;
  eventSourceUrl?: string | null;
  clientUserAgent?: string | null;
}

export interface PayloadInput {
  leadId: string;
  form: FormKind;
  placement: string;
  page: { path: string; template?: string; title: string };
  /** Raw field values; empty ones are dropped. */
  fields: Record<string, string | undefined | null>;
  calc?: Record<string, unknown> | null;
  marketing?: boolean;
  attribution: Attribution;
  hp?: string;
  /** Value of the widget's `cf-turnstile-response` input, when the form has one. */
  turnstileToken?: string | null;
  /** Meta attachment; defaults from `leadId` when omitted. */
  meta?: MetaFields & { marketingConsent?: boolean };
  now?: Date;
}

/** `lead_id`: crypto.randomUUID() with the AG fallback `l-<ts36>-<rand>`. */
export function newLeadId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  } catch {
    /* insecure context */
  }
  return `l-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function buildPayload(input: PayloadInput): LeadPayload {
  const iso = (input.now ?? new Date()).toISOString();
  const fields: Record<string, string> = {};
  for (const [key, value] of Object.entries(input.fields)) {
    const v = typeof value === 'string' ? value.trim() : '';
    if (v) fields[key] = v;
  }
  const payload: LeadPayload = {
    lead_id: input.leadId,
    created_at: iso,
    site: LEAD_SITE,
    form: input.form,
    placement: input.placement,
    page: {
      path: input.page.path,
      ...(input.page.template ? { template: input.page.template } : {}),
      title: input.page.title,
    },
    fields,
    consent: {
      kvkk_notice_accepted: true,
      kvkk_text_version: KVKK_TEXT_VERSION,
      accepted_at: iso,
      marketing: input.marketing === true,
    },
    attribution: input.attribution,
    hp: input.hp ?? '',
  };
  const token = typeof input.turnstileToken === 'string' ? input.turnstileToken.trim() : '';
  if (token) payload.turnstile_token = token;
  if (CALC_FORMS.includes(input.form) && input.calc && Object.keys(input.calc).length > 0) {
    payload.calc = input.calc;
  }
  const meta = input.meta;
  const marketingConsent = meta?.marketingConsent === true || input.marketing === true;
  payload.consent.marketing = marketingConsent;
  payload.webEventId = meta?.webEventId ?? input.leadId;
  payload.marketingConsent = marketingConsent;
  if (meta?.fbp) payload.fbp = meta.fbp;
  else if (meta && meta.fbp === null) payload.fbp = null;
  if (meta?.fbc) payload.fbc = meta.fbc;
  else if (meta && meta.fbc === null) payload.fbc = null;
  if (meta?.fbclid) payload.fbclid = meta.fbclid;
  if (meta?.eventSourceUrl) payload.eventSourceUrl = meta.eventSourceUrl;
  if (meta?.clientUserAgent) payload.clientUserAgent = meta.clientUserAgent;
  return payload;
}
