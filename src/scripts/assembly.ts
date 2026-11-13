// Logo assembly of the process step marks (mock J17, assets/cg-process.js). Anchor:
// data-cg="assembly" on the process section. Each `.step-mark` is armed (its newest piece waits
// off-place) and completes once, the first time it is 60% visible; panels that start hidden build
// when first shown, and tab switches never replay it. Reduced motion: nothing is armed, every mark
// stays finished.
import type { BootContext } from './boot';

export default function initAssembly(els: HTMLElement[], ctx: BootContext): void {
  if (ctx.reduced || !('IntersectionObserver' in window)) return;
  const marks = els.flatMap((root) => Array.from(root.querySelectorAll<SVGElement>('.step-mark')));
  if (!marks.length) return;
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        // one frame after arming, so the off-place state is painted before the transition starts
        requestAnimationFrame(() => en.target.classList.add('is-built'));
      }),
    { threshold: 0.6 },
  );
  marks.forEach((m) => {
    m.classList.add('is-armed');
    io.observe(m);
  });
}
