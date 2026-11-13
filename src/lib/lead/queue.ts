// Retry queue for leads the server did not confirm (plan 11.1): localStorage `cg-lead-queue`,
// at most 20 entries, 7 days, 5 tries. Retried on the next page load (oldest first).
import { QUEUE_KEY, QUEUE_MAX, QUEUE_MAX_AGE_MS, QUEUE_MAX_TRIES } from './config';
import { local, readJson, writeJson, type SafeStore } from './storage';
import type { LeadPayload } from './payload';

export interface QueueEntry {
  id: string;
  queued_at: number;
  tries: number;
  payload: LeadPayload;
}

export interface QueueOptions {
  store?: SafeStore;
  now?: number;
}

function prune(entries: QueueEntry[], now: number): QueueEntry[] {
  return entries
    .filter(
      (e) =>
        e &&
        typeof e.id === 'string' &&
        typeof e.queued_at === 'number' &&
        now - e.queued_at <= QUEUE_MAX_AGE_MS &&
        (e.tries ?? 0) < QUEUE_MAX_TRIES &&
        typeof e.payload === 'object',
    )
    .slice(-QUEUE_MAX);
}

export function readQueue(opts: QueueOptions = {}): QueueEntry[] {
  const store = opts.store ?? local;
  const raw = readJson<QueueEntry[]>(store, QUEUE_KEY);
  return prune(Array.isArray(raw) ? raw : [], opts.now ?? Date.now());
}

function save(entries: QueueEntry[], store: SafeStore): boolean {
  return writeJson(store, QUEUE_KEY, entries);
}

/** Adds a lead (deduplicated by lead_id). Returns false when storage is unavailable. */
export function enqueue(payload: LeadPayload, opts: QueueOptions = {}): boolean {
  const store = opts.store ?? local;
  const now = opts.now ?? Date.now();
  const entries = readQueue({ store, now }).filter((e) => e.id !== payload.lead_id);
  entries.push({ id: payload.lead_id, queued_at: now, tries: 0, payload });
  return save(entries.slice(-QUEUE_MAX), store);
}

export function dequeue(id: string, opts: QueueOptions = {}): void {
  const store = opts.store ?? local;
  save(
    readQueue(opts).filter((e) => e.id !== id),
    store,
  );
}

function bumpTries(id: string, opts: QueueOptions): void {
  const store = opts.store ?? local;
  save(
    readQueue(opts).map((e) => (e.id === id ? { ...e, tries: e.tries + 1 } : e)),
    store,
  );
}

/**
 * Sends queued leads one by one, oldest first. A delivered lead (or one the server refuses for
 * good) leaves the queue; a transient failure counts a try and stops, to be retried next load.
 * `send` resolves 'sent' | 'rejected' | 'retry'.
 */
export async function flushQueue(
  send: (payload: LeadPayload) => Promise<'sent' | 'rejected' | 'retry'>,
  opts: QueueOptions = {},
): Promise<{ sent: number; left: number }> {
  let sent = 0;
  for (const entry of readQueue(opts)) {
    const result = await send(entry.payload);
    if (result === 'retry') {
      bumpTries(entry.id, opts);
      break;
    }
    dequeue(entry.id, opts);
    if (result === 'sent') sent += 1;
  }
  return { sent, left: readQueue(opts).length };
}
