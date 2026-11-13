// Consent banner and consent-first analytics (plan 11.6). No tag loads and nothing reaches
// dataLayer before the visitor accepts. GA4 (`G-...`) or GTM (`GTM-...`) is injected from
// PUBLIC_GA_ID only after consent and only when that variable is set (TODO(client), Q11).
// Also counts phone and WhatsApp link clicks (delegated), after consent.
import type { BootContext } from './boot';
import { flushParkedEvent, getConsent, setConsent, track } from '@/lib/lead/analytics';

type TagWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void } & Record<string, unknown>;

let tagLoaded = false;

function gaId(): string {
  const raw: unknown = import.meta.env.PUBLIC_GA_ID;
  return typeof raw === 'string' && /^(G|GTM)-[A-Z0-9]+$/.test(raw.trim()) ? raw.trim() : '';
}

/** Injects the analytics tag once. Returns false when no id is configured. */
export function loadTag(): boolean {
  const id = gaId();
  if (!id || tagLoaded) return tagLoaded;
  const w = window as unknown as TagWindow;
  w.dataLayer = w.dataLayer ?? [];
  const script = document.createElement('script');
  script.async = true;
  if (id.startsWith('GTM-')) {
    w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  } else {
    w.gtag = function gtag(..._args: unknown[]) {
      // gtag.js reads Arguments objects from dataLayer, not arrays.
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
    w.gtag('js', new Date());
    w.gtag('config', id);
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  }
  document.head.appendChild(script);
  tagLoaded = true;
  return true;
}

function disableTag(): void {
  const id = gaId();
  if (id) (window as unknown as TagWindow)[`ga-disable-${id}`] = true;
}

export default function init(els: HTMLElement[], _ctx: BootContext): void {
  const banner = els.find((el) => el.id === 'cg-consent') ?? document.getElementById('cg-consent');

  const decide = (analytics: boolean) => {
    setConsent(analytics);
    if (banner) banner.hidden = true;
    if (analytics) {
      loadTag();
      flushParkedEvent();
    } else {
      disableTag();
    }
  };

  const state = getConsent();
  if (state === 'granted') {
    loadTag();
    flushParkedEvent();
  } else if (state === null && banner && gaId()) {
    // Only ask when a tag is configured: without PUBLIC_GA_ID nothing can load, so nothing needs
    // consent and the phone first screen stays as in mock C (no banner over the hero and #mbar).
    banner.hidden = false;
  }

  banner?.addEventListener('click', (e) => {
    const choice = (e.target as Element | null)?.closest<HTMLElement>('[data-consent]')?.dataset.consent;
    if (choice === 'grant') decide(true);
    else if (choice === 'deny') decide(false);
  });

  // The cookie policy page (or the footer) can put `data-consent-open` on a button to change the choice.
  document.addEventListener('click', (e) => {
    const target = e.target as Element | null;
    if (target?.closest('[data-consent-open]') && banner) {
      e.preventDefault();
      banner.hidden = false;
      banner.querySelector<HTMLElement>('[data-consent]')?.focus();
      return;
    }
    const link = target?.closest<HTMLAnchorElement>('a[href]');
    if (!link) return;
    const href = link.getAttribute('href') ?? '';
    if (href.startsWith('tel:')) track('phone_click', { placement: link.closest('#mbar') ? 'mbar' : 'page' });
    else if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href) && !link.closest('#wa-sheet')) {
      track('whatsapp_click', { placement: 'page' });
    }
  });
}
