// Attribution capture (plan 11.1): port of AG ag-lead.js `captureAttribution` plus the CG
// cg-ref-persist.js influencer ref. First touch is kept per session (30 days in localStorage once
// Q7 allows it, see PERSIST_FIRST_TOUCH), last touch is kept in sessionStorage.
import { ATTR_FIRST_KEY, ATTR_LAST_KEY, FIRST_TOUCH_DAYS, PERSIST_FIRST_TOUCH, REF_KEY } from './config';
import { local, readJson, session, writeJson, type SafeStore } from './storage';

export const TRACKING_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'gclid',
  'gbraid',
  'wbraid',
  'fbclid',
  'ttclid',
  'msclkid',
] as const;

export type Touch = { captured_at?: string; landing_page?: string; referrer?: string } & Partial<
  Record<(typeof TRACKING_KEYS)[number], string>
>;

export interface Attribution {
  first: Touch;
  last: Touch;
  influencer_ref: string | null;
}

export interface AttributionEnv {
  /** Full page URL (location.href). */
  href: string;
  referrer: string;
  now?: Date;
  /** Where first touch and the ref live. Defaults to localStorage when allowed, else sessionStorage. */
  firstStore?: SafeStore;
  lastStore?: SafeStore;
}

const REF_PATTERN = /^[a-zA-Z0-9À-ɏ._-]{1,80}$/;
const REF_PARAMS = ['ref', 'influencer', 'utm_ref'];
const MAX_VALUE = 200;
const MAX_URL = 500;

/** Influencer ref sanitiser from cg-ref-persist.js: letters (incl. Turkish), digits, dot, underscore, dash. */
export function sanitizeRef(value: unknown): string | null {
  const v = String(value ?? '').trim();
  return REF_PATTERN.test(v) ? v : null;
}

function defaultStore(): SafeStore {
  return PERSIST_FIRST_TOUCH ? local : session;
}

interface Expiring<T> {
  v: T;
  exp: number | null;
}

function readExpiring<T>(store: SafeStore, key: string, now: number): T | null {
  const entry = readJson<Expiring<T>>(store, key);
  if (!entry || typeof entry !== 'object' || !('v' in entry)) return null;
  if (entry.exp !== null && entry.exp < now) {
    store.remove(key);
    return null;
  }
  return entry.v;
}

function writeExpiring(store: SafeStore, key: string, value: unknown, now: number, days: number | null): void {
  const exp = days === null ? null : now + days * 24 * 60 * 60 * 1000;
  writeJson(store, key, { v: value, exp } satisfies Expiring<unknown>);
}

/** Reads UTM/click ids and the influencer ref from a URL. Pure. */
export function parseLanding(href: string): { params: Touch; ref: string | null } {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return { params: {}, ref: null };
  }
  const params: Touch = {};
  for (const key of TRACKING_KEYS) {
    const v = url.searchParams.get(key);
    if (v) params[key] = v.trim().slice(0, MAX_VALUE);
  }
  let ref: string | null = null;
  for (const name of REF_PARAMS) {
    ref = sanitizeRef(url.searchParams.get(name));
    if (ref) break;
  }
  return { params, ref };
}

function landingPage(href: string): string {
  return href.split('#')[0].slice(0, MAX_URL);
}

/**
 * Captures the touch of the current page view and returns the stored attribution. Safe to call on
 * every page load: first touch is written once, last touch only when the URL carries tracking
 * params (or nothing is stored yet), the ref only when the URL carries one.
 */
export function captureAttribution(env: AttributionEnv): Attribution {
  const nowDate = env.now ?? new Date();
  const now = nowDate.getTime();
  const firstStore = env.firstStore ?? defaultStore();
  const lastStore = env.lastStore ?? session;
  const days = firstStore === session ? null : FIRST_TOUCH_DAYS;

  const { params, ref } = parseLanding(env.href);
  const hasParams = Object.keys(params).length > 0;
  const touch: Touch = {
    captured_at: nowDate.toISOString(),
    landing_page: landingPage(env.href),
    referrer: String(env.referrer ?? '').slice(0, MAX_URL),
    ...params,
  };

  let first = readExpiring<Touch>(firstStore, ATTR_FIRST_KEY, now);
  if (!first) {
    first = touch;
    writeExpiring(firstStore, ATTR_FIRST_KEY, first, now, days);
  }
  let last = readJson<Touch>(lastStore, ATTR_LAST_KEY);
  if (!last || hasParams) {
    last = touch;
    writeJson(lastStore, ATTR_LAST_KEY, last);
  }
  if (ref) writeExpiring(firstStore, REF_KEY, ref, now, days);
  const storedRef = ref ?? readExpiring<string>(firstStore, REF_KEY, now);

  return { first, last, influencer_ref: sanitizeRef(storedRef) };
}

/** Stored attribution without writing anything (used when a form is submitted). */
export function readAttribution(env: Pick<AttributionEnv, 'firstStore' | 'lastStore' | 'now'> = {}): Attribution {
  const now = (env.now ?? new Date()).getTime();
  const firstStore = env.firstStore ?? defaultStore();
  const lastStore = env.lastStore ?? session;
  return {
    first: readExpiring<Touch>(firstStore, ATTR_FIRST_KEY, now) ?? {},
    last: readJson<Touch>(lastStore, ATTR_LAST_KEY) ?? {},
    influencer_ref: sanitizeRef(readExpiring<string>(firstStore, REF_KEY, now)),
  };
}
