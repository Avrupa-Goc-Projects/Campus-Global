// Social proof notification (SocialProofToast.astro). Anchor: data-cg="social-proof".
// First card after 8 s, each stays 6 s, then a 14 s pause; one pass through the items per visit.
// Hover or focus holds the current card. The card links to the free consultation form.
// Waits while the hero or a video row is on screen (the card would cover the story rings or the first
// video) and hides while a form or the lead section is visible (same [data-hide-cta] rule as the sticky bar).
import type { BootContext } from './boot';

interface Row { name: string; text: string; ago: string; flag: string; photo: string }
const KEY = 'cg-sp-off';

export default function initSocialProof(els: HTMLElement[], ctx: BootContext): void {
  const el = els[0];
  if (!el) return;
  try { if (sessionStorage.getItem(KEY)) return; } catch { /* storage blocked: show anyway */ }
  let rows: Row[] = [];
  try { rows = JSON.parse(el.dataset.items ?? '[]'); } catch { return; }
  if (rows.length === 0) return;

  const set = (sel: string, fn: (n: HTMLElement) => void) => { const n = el.querySelector<HTMLElement>(sel); if (n) fn(n); };
  let i = 0;
  let timer: number | undefined;
  let held = false;
  let nearForm = false;

  const show = () => {
    if (i >= rows.length) return;
    if (nearForm) { timer = window.setTimeout(show, 4000); return; }
    const r = rows[i];
    set('[data-sp-name]', (n) => (n.textContent = r.name));
    set('[data-sp-text]', (n) => (n.textContent = r.text));
    set('[data-sp-ago]', (n) => (n.textContent = r.ago));
    set('[data-sp-photo]', (n) => n.setAttribute('src', r.photo));
    set('[data-sp-flag]', (n) => n.setAttribute('src', `/flags/${r.flag}.svg`));
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('is-in'));
    timer = window.setTimeout(hide, 6000);
  };
  const hide = () => {
    if (held) { timer = window.setTimeout(hide, 1500); return; }
    el.classList.remove('is-in');
    window.setTimeout(() => (el.hidden = true), ctx.reduced ? 0 : 300);
    i += 1;
    if (i < rows.length) timer = window.setTimeout(show, 14000);
  };

  el.addEventListener('pointerenter', () => (held = true));
  el.addEventListener('pointerleave', () => (held = false));
  el.addEventListener('focusin', () => (held = true));
  el.addEventListener('focusout', () => (held = false));
  // Closing it, or following it to the form, ends the notifications for this visit.
  const stop = () => {
    window.clearTimeout(timer);
    el.classList.remove('is-in');
    el.hidden = true;
    try { sessionStorage.setItem(KEY, '1'); } catch { /* ignore */ }
  };
  el.querySelector('[data-sp-close]')?.addEventListener('click', stop);
  el.querySelector('.sp-link')?.addEventListener('click', stop);

  if ('IntersectionObserver' in window) {
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }
      nearForm = seen.size > 0;
      if (nearForm && el.classList.contains('is-in')) { window.clearTimeout(timer); hide(); }
    }, { threshold: 0.15 });
    // Video rows too (2026-11-12): the bottom-left card would sit on the first video card.
    document.querySelectorAll('[data-hide-cta], [aria-labelledby="hero-title"], [data-cg~="video-wall"]').forEach((n) => io.observe(n));
  }
  timer = window.setTimeout(show, 8000);
}
