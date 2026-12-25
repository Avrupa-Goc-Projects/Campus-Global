// Meta Pixel + CAPI browser fields (spec 2026-12-24). `_fbp` is never invented; `_fbc` only from cookie or real `fbclid`.
import type { Attribution } from './attribution';
import type { FormKind, LeadPayload } from './payload';

export const META_PIXEL_ID = '1115142594363113';

export interface MetaFields {
  webEventId: string;
  fbp: string | null;
  fbc: string | null;
  fbclid: string | null;
  eventSourceUrl: string | null;
  clientUserAgent: string | null;
}

/** Reads a first-party cookie value from `document.cookie` or a test string. */
export function readCookie(name: string, cookieStr = ''): string | null {
  const src =
    cookieStr || (typeof document !== 'undefined' && typeof document.cookie === 'string' ? document.cookie : '');
  if (!src) return null;
  const parts = src.split(';');
  for (const part of parts) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) {
      const v = rest.join('=').trim();
      return v ? decodeURIComponent(v) : null;
    }
  }
  return null;
}

/** Meta `_fbc` format from a click id (not from gclid). */
export function synthesizeFbc(fbclid: string, now = Date.now()): string {
  return `fb.1.${now}.${fbclid}`;
}

/** Page URL without the fragment, for CAPI `event_source_url`. */
export function cleanEventSourceUrl(href: string): string {
  try {
    const u = new URL(href);
    return `${u.origin}${u.pathname}${u.search}`;
  } catch {
    return href.replace(/#.*$/, '').slice(0, 500);
  }
}

function pickFbclid(attribution?: Attribution): string | null {
  const last = attribution?.last?.fbclid;
  if (typeof last === 'string' && last.trim()) return last.trim().slice(0, 200);
  const first = attribution?.first?.fbclid;
  if (typeof first === 'string' && first.trim()) return first.trim().slice(0, 200);
  return null;
}

function fbclidFromHref(href: string): string | null {
  try {
    const v = new URL(href).searchParams.get('fbclid');
    return v && v.trim() ? v.trim().slice(0, 200) : null;
  } catch {
    return null;
  }
}

/** Collects Meta attachment fields for `/api/lead`. */
export function collectMetaFields(opts: {
  leadId: string;
  marketingConsent: boolean;
  href?: string;
  userAgent?: string;
  cookie?: string;
  attribution?: Attribution;
  now?: number;
}): MetaFields & { marketingConsent: boolean } {
  const href =
    opts.href ??
    (typeof window !== 'undefined' && window.location?.href ? window.location.href : '');
  const cookie = opts.cookie ?? '';
  const fbp = readCookie('_fbp', cookie);
  const fbcCookie = readCookie('_fbc', cookie);
  const fbclid = pickFbclid(opts.attribution) ?? (href ? fbclidFromHref(href) : null);
  const fbc = fbcCookie ?? (fbclid ? synthesizeFbc(fbclid, opts.now ?? Date.now()) : null);
  const ua =
    opts.userAgent ??
    (typeof navigator !== 'undefined' && typeof navigator.userAgent === 'string' ? navigator.userAgent : '');
  return {
    webEventId: opts.leadId,
    fbp: fbp ? fbp.slice(0, 200) : null,
    fbc: fbc ? fbc.slice(0, 200) : null,
    fbclid,
    eventSourceUrl: href ? cleanEventSourceUrl(href) : null,
    clientUserAgent: ua ? ua.slice(0, 500) : null,
    marketingConsent: opts.marketingConsent === true,
  };
}

type FbqFn = (...args: unknown[]) => void;

/** Browser Lead after the server accepted the form (`eventID` = `lead_id`). */
export function trackMetaLead(payload: LeadPayload): void {
  if (typeof window === 'undefined') return;
  const host = typeof location !== 'undefined' ? location.hostname : '';
  if (host === 'localhost' || host === '127.0.0.1' || host === '::1') return;
  if (payload.marketingConsent !== true && payload.consent.marketing !== true) return;
  const w = window as Window & { fbq?: FbqFn };
  if (typeof w.fbq !== 'function') return;
  try {
    const eventId = payload.webEventId || payload.lead_id;
    w.fbq('track', 'Lead', { content_category: payload.form satisfies FormKind }, { eventID: eventId });
  } catch {
    /* tracking must never block a delivered lead */
  }
}