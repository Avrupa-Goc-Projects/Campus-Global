// Always-on module (anchored on the consent banner root): captures UTM, click ids and the
// influencer ref on every page, retries queued leads from an earlier failed send, and makes sure
// the lead forms are wired even when a form's own markup lacks `data-cg="forms"`.
import type { BootContext } from './boot';
import { captureAttribution } from '@/lib/lead/attribution';
import { readQueue } from '@/lib/lead/queue';

const FLUSH_DELAY_MS = 1500;

export default function init(els: HTMLElement[], ctx: BootContext): void {
  captureAttribution({ href: location.href, referrer: document.referrer });

  // Lead client chunk is only fetched when something is waiting in the queue.
  if (readQueue().length > 0) {
    window.setTimeout(() => {
      void import('@/lib/lead/client').then((m) => m.flushPendingLeads());
    }, FLUSH_DELAY_MS);
  }

  // QuestionForm (WP-06) may not carry the data-cg anchor; bind it from here.
  const unanchored = document.querySelector('form#soru:not([data-cg~="forms"])');
  if (unanchored) void import('./forms').then((m) => m.default(els, ctx));
}
