// Hand-drawn emphasis (user 2026-11-05): Rough Notation (MIT, rough-notation@0.5.1) draws one
// underline / box / circle around [data-rough] elements once, when they come into view. Anchor:
// data-cg="rough" on the hero (so tool results rendered later, e.g. the NC grade, are picked up
// too by the MutationObserver). Reduced motion: drawn without animation.
import { annotate } from 'rough-notation';
import type { BootContext } from './boot';

type Kind = 'underline' | 'box' | 'circle';
const STYLE: Record<Kind, { color: string; strokeWidth: number; padding: number; multiline?: boolean }> = {
  underline: { color: '#03D6BA', strokeWidth: 4, padding: 2, multiline: true },
  box: { color: '#03D6BA', strokeWidth: 2.5, padding: 5 },
  circle: { color: '#D71900', strokeWidth: 2.5, padding: 10 },
};

export default function initRough(_els: HTMLElement[], ctx: BootContext): void {
  if (!('IntersectionObserver' in window)) return;
  const seen = new WeakSet<Element>();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      const el = e.target as HTMLElement;
      const kind = (el.dataset.rough as Kind) in STYLE ? (el.dataset.rough as Kind) : 'underline';
      const a = annotate(el, { type: kind, iterations: 2, animate: !ctx.reduced, animationDuration: 900, ...STYLE[kind] });
      window.setTimeout(() => a.show(), 350);
    }
  }, { threshold: 0.6 });
  const scan = () => document.querySelectorAll('[data-rough]').forEach((el) => {
    if (seen.has(el)) return;
    seen.add(el);
    io.observe(el);
  });
  scan();
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
}
