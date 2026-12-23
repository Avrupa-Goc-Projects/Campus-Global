// Lead delivery (plan 11.1): server first. `sendLead` talks to /api/lead; `submitLead` adds the
// retry queue; `flushPendingLeads` retries queued leads on the next page load. No WhatsApp-first
// completion, and generate_lead is only parked after a 2xx (see analytics.ts).
import { LEAD_ENDPOINT, THANK_YOU_PATH } from './config';
import { enqueue, flushQueue, readQueue, type QueueOptions } from './queue';
import type { LeadPayload } from './payload';
import { parkEvent } from './analytics';
import { trackMetaLead } from './meta';

export type SendOutcome = 'sent' | 'rejected' | 'retry';

export interface SendResult {
  outcome: SendOutcome;
  status: number;
  duplicate?: boolean;
}

type FetchLike = (input: string, init: RequestInit) => Promise<Pick<Response, 'ok' | 'status' | 'json'>>;

/**
 * One POST. 2xx is sent, 4xx other than 408/429 is rejected for good (retrying cannot help),
 * network errors, 408, 429 and 5xx are worth a retry.
 */
export async function sendLead(payload: LeadPayload, fetchImpl: FetchLike = fetch as FetchLike): Promise<SendResult> {
  try {
    const res = await fetchImpl(LEAD_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
      credentials: 'same-origin',
    });
    if (res.ok) {
      let duplicate = false;
      try {
        const body = (await res.json()) as { duplicate?: boolean };
        duplicate = body?.duplicate === true;
      } catch {
        /* a 2xx without a JSON body still counts as delivered */
      }
      try {
        if (typeof window !== 'undefined') {
          const skTrack = (window as Window & { skTrack?: (event: string, label?: string) => void }).skTrack;
          if (typeof skTrack === 'function') skTrack('form_submit', payload.form || 'lead');
        }
      } catch {
        /* tracker must never block a delivered lead */
      }
      trackMetaLead(payload);
      return { outcome: 'sent', status: res.status, duplicate };
    }
    const transient = res.status >= 500 || res.status === 408 || res.status === 429;
    return { outcome: transient ? 'retry' : 'rejected', status: res.status };
  } catch {
    return { outcome: 'retry', status: 0 };
  }
}

export interface SubmitResult {
  ok: boolean;
  /** The lead is stored in the retry queue (it will be sent on a later page load). */
  queued: boolean;
  status: number;
}

/** Sends a lead; on a retryable failure it goes into the queue. On a 2xx it parks `generate_lead`. */
export async function submitLead(
  payload: LeadPayload,
  deps: { fetch?: FetchLike; queue?: QueueOptions } = {},
): Promise<SubmitResult> {
  const result = await sendLead(payload, deps.fetch);
  if (result.outcome === 'sent') {
    parkEvent('generate_lead', { form: payload.form, lead_id: payload.lead_id, placement: payload.placement });
    return { ok: true, queued: false, status: result.status };
  }
  const queued = result.outcome === 'retry' ? enqueue(payload, deps.queue) : false;
  return { ok: false, queued, status: result.status };
}

/** Retries queued leads (call on page load, after a short delay). Does nothing when the queue is empty. */
export async function flushPendingLeads(
  deps: { fetch?: FetchLike; queue?: QueueOptions } = {},
): Promise<{ sent: number; left: number }> {
  if (readQueue(deps.queue).length === 0) return { sent: 0, left: 0 };
  return flushQueue(async (payload) => (await sendLead(payload, deps.fetch)).outcome, deps.queue);
}

/** Thank-you URL with the form kind (the page reads `f`). */
export function thankYouUrl(form: string): string {
  return `${THANK_YOU_PATH}?f=${encodeURIComponent(form)}`;
}
