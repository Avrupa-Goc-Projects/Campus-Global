// Constants of the lead platform. Values that wait for the client are named here, not inlined.
import { site } from '@/data/site';

/** `site` field of the lead payload. */
export const LEAD_SITE = new URL(site.url).hostname;

/** Same-origin endpoint (WP-14). A form POST without JS gets a 303 to THANK_YOU_PATH. */
export const LEAD_ENDPOINT = '/api/lead';

/** Dedicated route in urls.ts (T12, noindex). The client appends `?f=<form>`. */
export const THANK_YOU_PATH = '/tesekkurler/';

/** Version of the KVKK notice at /kvkk/ (its adoption date); change it whenever that text changes. */
export const KVKK_TEXT_VERSION = '2026-11-11';

/**
 * Q7 (legal): may first-touch attribution be kept in localStorage for 30 days before consent?
 * Until it is answered, attribution stays in sessionStorage only (plan 11.1).
 */
export const PERSIST_FIRST_TOUCH = false;
export const FIRST_TOUCH_DAYS = 30;

export const QUEUE_KEY = 'cg-lead-queue';
export const QUEUE_MAX = 20;
export const QUEUE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
export const QUEUE_MAX_TRIES = 5;

export const CONSENT_KEY = 'cg-consent-v2';
export const PENDING_EVENT_KEY = 'cg-pending-event';
export const ATTR_FIRST_KEY = 'cg-attr-first';
export const ATTR_LAST_KEY = 'cg-attr-last';
export const REF_KEY = 'cg_influencer_ref';

/** Form kinds accepted by the payload (plan 11.1). `yks-robot`: the YKS robot's gate and per-university questions. */
export const FORM_KINDS = ['lead', 'soru', 'calc', 'eligibility', 'office', 'yks-robot'] as const;
export type FormKind = (typeof FORM_KINDS)[number];

/** Form kinds whose payload carries the tool state as `calc` (the Worker keeps it for the same kinds). */
export const CALC_FORMS: readonly FormKind[] = ['calc', 'eligibility', 'yks-robot'];
