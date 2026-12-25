// Consent banner and consent-first analytics (plan 11.6). No tag loads and nothing reaches
// dataLayer before the visitor accepts. GA4 (`G-...`) or GTM (`GTM-...`) is injected from
// PUBLIC_GA_ID only after consent and only when that variable is set (TODO(client), Q11).
// Microsoft Clarity loads the same way from PUBLIC_CLARITY_ID (the project id from clarity.ms).
// Also counts phone and WhatsApp link clicks (delegated), after consent.
import type { BootContext } from './boot';
import { flushParkedEvent, getConsent, setConsent, track } from '@/lib/lead/analytics';
import { META_PIXEL_ID } from '@/lib/lead/meta';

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

function clarityId(): string {
  const raw: unknown = import.meta.env.PUBLIC_CLARITY_ID;
  return typeof raw === 'string' && /^[a-z0-9]{6,20}$/i.test(raw.trim()) ? raw.trim() : '';
}

let clarityLoaded = false;

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[] };

/** Injects Microsoft Clarity once, after consent, with the consent v2 signal. */
export function loadClarity(): boolean {
  const id = clarityId();
  if (!id || clarityLoaded) return clarityLoaded;
  const w = window as unknown as TagWindow & { clarity?: ClarityFn };
  if (!w.clarity) {
    const queue: ClarityFn = function clarity(..._args: unknown[]) {
      // eslint-disable-next-line prefer-rest-params
      (queue.q = queue.q ?? []).push(arguments);
    };
    w.clarity = queue;
  }
  // The site measures, it does not advertise: analytics granted, ads storage denied.
  w.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${encodeURIComponent(id)}`;
  document.head.appendChild(script);
  clarityLoaded = true;
  return true;
}

let pixelLoaded = false;
let pageViewTracked = false;

type FbqFn = ((...args: unknown[]) => void) & {
  queue?: unknown[];
  loaded?: boolean;
  version?: string;
  callMethod?: (...args: unknown[]) => void;
  push?: FbqFn;
};

/** Injects Meta Pixel after analytics consent; PageView fires once per page load. */
function localMetaHost(): boolean {
  const host = typeof location !== 'undefined' ? location.hostname : '';
  return host === 'localhost' || host === '127.0.0.1' || host === '::1';
}

export function loadMetaPixel(): boolean {
  if (localMetaHost() || getConsent() !== 'granted') return false;
  const w = window as Window & { fbq?: FbqFn; _fbq?: FbqFn };
  if (!w.fbq) {
    const n: FbqFn = function fbq() {
      // fbevents.js replaces the stub with callMethod; later Lead calls must go there, not stay queued.
      // eslint-disable-next-line prefer-rest-params
      if (n.callMethod) n.callMethod.apply(n, arguments);
      // eslint-disable-next-line prefer-rest-params
      else (n.queue = n.queue ?? []).push(arguments);
    };
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    w.fbq = n;
    if (!w._fbq) w._fbq = n;
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);
    pixelLoaded = true;
  } else {
    pixelLoaded = true;
  }
  if (!pageViewTracked && typeof w.fbq === 'function') {
    w.fbq('init', META_PIXEL_ID);
    w.fbq('track', 'PageView');
    pageViewTracked = true;
  }
  return pixelLoaded;
}

function loadAll(): void {
  loadTag();
  loadClarity();
  loadMetaPixel();
}

function tellCounter(ok: boolean): void {
  const w = window as Window & {
    __skConsent?: { analytics: boolean; marketing: boolean };
    skConsent?: (choice: { analytics: boolean; marketing: boolean }) => void;
  };
  w.__skConsent = { analytics: ok, marketing: ok };
  if (typeof w.skConsent === 'function') w.skConsent(w.__skConsent);
}

function disableTag(): void {
  const w = window as unknown as TagWindow & { clarity?: ClarityFn };
  const id = gaId();
  if (id) w[`ga-disable-${id}`] = true;
  if (clarityLoaded && w.clarity) w.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
}

export default function init(els: HTMLElement[], _ctx: BootContext): void {
  const banner = els.find((el) => el.id === 'cg-consent') ?? document.getElementById('cg-consent');

  const decide = (analytics: boolean) => {
    setConsent(analytics);
    if (banner) banner.hidden = true;
    if (analytics) {
      loadAll();
      flushParkedEvent();
    } else {
      disableTag();
    }
    tellCounter(analytics);
  };

  const state = getConsent();
  if (state === 'granted') {
    loadAll();
    flushParkedEvent();
    tellCounter(true);
  } else if (state === 'denied') {
    tellCounter(false);
  } else if (state === null && banner) {
    // Meta Pixel loads only after grant; GA4/Clarity load when their PUBLIC_* ids are set at build time.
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
    if (href.startsWith('tel:')) {
      track('phone_click', { placement: link.closest('#mbar') ? 'mbar' : 'page' });
      const label = (link.textContent || '').trim();
      const w = window as Window & { fbq?: (...args: unknown[]) => void };
      if (/^[+\d\s()-]+$/.test(label) && typeof w.fbq === 'function') {
        w.fbq('track', 'Contact', { content_category: 'telefon' });
      }
    }
    else if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href) && !link.closest('#wa-sheet')) {
      track('whatsapp_click', { placement: 'page' });
    }
  });
}
