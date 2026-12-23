// Meta Conversions API — Lead events after the site accepted a lead (spec 2026-12-24).

export interface CapiLeadInput {
  leadId: string;
  webEventId: string;
  phone: string;
  name: string;
  marketingConsent: boolean;
  fbp?: string | null;
  fbc?: string | null;
  fbclid?: string | null;
  eventSourceUrl?: string | null;
  clientUserAgent?: string | null;
  eventTimeIso: string;
  clientIp?: string | null;
}

export interface CapiReceiptStore {
  /** Returns true when this (pixel, event, id) was already sent successfully. */
  has(pixelId: string, eventName: string, eventId: string): boolean;
  mark(pixelId: string, eventName: string, eventId: string): void;
}

export function createMemoryCapiReceiptStore(): CapiReceiptStore {
  const seen = new Set<string>();
  const key = (pixelId: string, eventName: string, eventId: string) => `${pixelId}\0${eventName}\0${eventId}`;
  return {
    has: (pixelId, eventName, eventId) => seen.has(key(pixelId, eventName, eventId)),
    mark: (pixelId, eventName, eventId) => void seen.add(key(pixelId, eventName, eventId)),
  };
}

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function normalizePhoneE164(phone: string): string {
  return phone.replace(/\D/g, '');
}

export const MAX_EVENT_AGE_SEC = 7 * 24 * 60 * 60;

function eventUnixSeconds(iso: string): number {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? Math.floor(t / 1000) : Math.floor(Date.now() / 1000);
}

export function isEventFresh(eventTimeSec: number, nowSec = Math.floor(Date.now() / 1000)): boolean {
  if (!Number.isFinite(eventTimeSec)) return true;
  return nowSec - eventTimeSec <= MAX_EVENT_AGE_SEC;
}

export interface SendCapiOpts {
  pixelId: string;
  token: string;
  testEventCode?: string;
  fetch: typeof fetch;
  receipt: CapiReceiptStore;
}

/** Sends a Lead to Graph when marketing consent is true. Duplicate event ids are skipped. Errors are swallowed. */
export async function sendCapiLeadEvent(input: CapiLeadInput, opts: SendCapiOpts): Promise<void> {
  if (input.marketingConsent !== true) return;
  if (!opts.pixelId || !opts.token) return;
  const eventId = (input.webEventId || input.leadId).slice(0, 64);
  const eventName = 'Lead';
  if (opts.receipt.has(opts.pixelId, eventName, eventId)) return;
  if (!isEventFresh(eventUnixSeconds(input.eventTimeIso))) return;

  const ph = await sha256Hex(normalizePhoneE164(input.phone));
  const userData: Record<string, unknown> = {
    ph: [ph],
    client_user_agent: input.clientUserAgent ?? undefined,
    client_ip_address: input.clientIp ?? undefined,
    fbp: input.fbp ?? undefined,
    fbc: input.fbc ?? undefined,
  };
  const event: Record<string, unknown> = {
    event_name: eventName,
    event_time: eventUnixSeconds(input.eventTimeIso),
    event_id: eventId,
    action_source: 'website',
    event_source_url: input.eventSourceUrl ?? undefined,
    user_data: userData,
  };

  const body: Record<string, unknown> = {
    data: [event],
    access_token: opts.token,
  };
  if (opts.testEventCode) body.test_event_code = opts.testEventCode;

  const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(opts.pixelId)}/events`;
  try {
    const res = await opts.fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) opts.receipt.mark(opts.pixelId, eventName, eventId);
    else console.warn(JSON.stringify({ evt: 'meta_capi_failed', status: res.status, eventId }));
  } catch (err) {
    console.warn(
      JSON.stringify({
        evt: 'meta_capi_failed',
        error: err instanceof Error ? err.message.slice(0, 120) : 'error',
        eventId,
      }),
    );
  }
}