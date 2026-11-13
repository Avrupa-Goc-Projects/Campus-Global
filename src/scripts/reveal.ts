// Scroll reveal (mock J15, assets/cg-extra.js "Reveal targets" + the shared observer). Anchor:
// data-cg="reveal" on any section; once loaded it handles the whole page like the mock:
// - the blocks of every `main > section` except the hero (direct children of `:scope > .mx-auto`;
//   group lists such as grids, poll lists and counters reveal child by child, stagger 90 ms, max 4),
// - process chat messages `.thread .msg` one by one (`cg-rv-msg`) and their separators,
// - [data-cg-watch] elements (map pins drop, star pop, ring fill: CSS keyed on `.is-in`).
// The CSS hides `.cg-js .cg-rv` only inside (prefers-reduced-motion: no-preference); reduced motion
// gets no classes at all, so nothing is hidden. Fix while porting (plan 10.2, reveal flash): a
// block that is already on screen when this runs gets `.cg-rv` and `.is-in` in the same frame, so
// it is never hidden after it has been painted.
import type { BootContext } from './boot';

const GROUP = /(^|\s)(grid|how-grid|dest-grid|proof-grid|cg-counters|cg-lower|poll-list|next-steps|cg-proof-head|cg-strip-stats)(\s|$)/;

function isGroup(el: Element): boolean {
  return /^(UL|OL)$/.test(el.tagName) || GROUP.test(typeof el.className === 'string' ? el.className : '');
}

/** Elements the mock marks for reveal, in document order (exported for tests). */
export function revealTargets(doc: Document): { el: HTMLElement; i: number; kind?: string }[] {
  const out: { el: HTMLElement; i: number; kind?: string }[] = [];
  const seen = new Set<Element>();
  const mark = (el: Element | null, i: number, kind?: string) => {
    if (!(el instanceof HTMLElement) || seen.has(el) || el.dataset.cgRv) return;
    seen.add(el);
    out.push({ el, i, kind });
  };
  doc.querySelectorAll<HTMLElement>('main > section').forEach((sec) => {
    if (sec.getAttribute('aria-labelledby') === 'hero-title') return;
    const wrap = sec.querySelector<HTMLElement>(':scope > .mx-auto') ?? sec;
    Array.from(wrap.children).forEach((blk, i) => {
      if (blk.tagName === 'STYLE' || blk.tagName === 'SCRIPT' || blk.tagName === 'TEMPLATE') return;
      if (isGroup(blk) && blk.children.length > 1 && !blk.matches('.cg-track, .cg-car-track')) {
        Array.from(blk.children).forEach((c, j) => mark(c, j));
      } else mark(blk, i);
    });
  });
  doc.querySelectorAll('.thread .msg').forEach((m) => mark(m, 0, 'cg-rv-msg'));
  doc.querySelectorAll('.thread .sep').forEach((m) => mark(m, 0));
  return out;
}

function onScreen(el: Element): boolean {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight && r.width > 0;
}

export default function initReveal(_els: HTMLElement[], ctx: BootContext): void {
  if (ctx.reduced) return;
  const watch = Array.from(document.querySelectorAll<HTMLElement>('[data-cg-watch]'));
  const targets = revealTargets(document);
  const finish = (el: HTMLElement) => {
    if (!el.classList.contains('cg-rv')) return;
    let gone = false;
    const clean = () => {
      if (gone) return;
      gone = true;
      el.classList.remove('cg-rv', 'cg-rv-msg');
      el.style.removeProperty('--cg-d');
    };
    el.addEventListener('transitionend', (e) => {
      if (e.target === el && e.propertyName === 'opacity') clean();
    });
    setTimeout(clean, 1800);
  };
  const reveal = (el: HTMLElement) => {
    el.classList.add('is-in');
    finish(el);
  };

  if (!('IntersectionObserver' in window)) {
    watch.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        reveal(en.target as HTMLElement);
      }),
    { rootMargin: '0px 0px -8% 0px', threshold: 0 },
  );
  for (const { el, i, kind } of targets) {
    el.dataset.cgRv = '1';
    const visible = onScreen(el);
    el.classList.add('cg-rv');
    if (kind) el.classList.add(kind);
    el.style.setProperty('--cg-d', `${Math.min(i, 4) * 90}ms`);
    if (visible) reveal(el);
    else io.observe(el);
  }
  watch.forEach((el) => io.observe(el));
}
