// Consent-first analytics (plan 11.6). Nothing reaches `dataLayer` (and `dataLayer` is not even
// created) before the visitor accepts. Every module that wants to measure something calls track().
import { CONSENT_KEY, PENDING_EVENT_KEY } from './config';
import { local, readJson, session, writeJson } from './storage';

export type ConsentState = 'granted' | 'denied' | null;

interface StoredConsent {
  v: 1;
  analytics: boolean;
  at: string;
}

export function getConsent(): ConsentState {
  const stored = readJson<StoredConsent>(local, CONSENT_KEY);
  if (!stored || typeof stored.analytics !== 'boolean') return null;
  return stored.analytics ? 'granted' : 'denied';
}

export function setConsent(analytics: boolean): void {
  writeJson(local, CONSENT_KEY, { v: 1, analytics, at: new Date().toISOString() } satisfies StoredConsent);
}

type DataLayerWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

/** Pushes an event to dataLayer when analytics consent is granted. Returns whether it was pushed. */
export function track(event: string, params: Record<string, unknown> = {}): boolean {
  if (typeof window === 'undefined' || getConsent() !== 'granted') return false;
  const w = window as DataLayerWindow;
  if (typeof w.gtag === 'function') {
    // Direct GA4 (gtag.js): plain objects pushed to dataLayer are ignored, events go through gtag().
    w.gtag('event', event, params);
    return true;
  }
  // GTM, or no tag loaded yet: a plain object on dataLayer.
  const layer = (w.dataLayer = w.dataLayer ?? []);
  layer.push({ event, ...params });
  return true;
}

interface PendingEvent {
  event: string;
  params: Record<string, unknown>;
}

/**
 * A lead is confirmed on the page that sends it, but the browser then navigates to /tesekkurler/.
 * The event is parked in sessionStorage and pushed by the next page that runs consent.ts, and
 * only when consent is granted. Without consent it stays parked (never pushed early); the
 * session ends and it disappears.
 */
export function parkEvent(event: string, params: Record<string, unknown>): void {
  writeJson(session, PENDING_EVENT_KEY, { event, params } satisfies PendingEvent);
}

/** Pushes the parked event if consent is granted. Returns true when something was pushed. */
export function flushParkedEvent(): boolean {
  if (getConsent() !== 'granted') return false;
  const pending = readJson<PendingEvent>(session, PENDING_EVENT_KEY);
  if (!pending?.event) return false;
  session.remove(PENDING_EVENT_KEY);
  return track(pending.event, pending.params);
}
