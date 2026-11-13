/*
  Campus Global, direction C: "Nasıl çalışıyoruz" logo assembly (new code only; the page script and cg-extra.js are not edited).
  Each mini logo (.step-mark) is "armed" (newest piece waits off-place) and completes once, when it first scrolls into view.
  Panels that start hidden (the parent tab) build the first time they are shown; tab switches never replay it.
  prefers-reduced-motion: reduce, or no IntersectionObserver => nothing is armed, every mark stays finished.
*/
(() => {
  'use strict';
  const marks = Array.from(document.querySelectorAll('.step-mark'));
  if (!marks.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      // one frame after arming, so the off-place state is painted before the transition starts
      requestAnimationFrame(() => en.target.classList.add('is-built'));
    });
  }, { threshold: 0.6 });
  marks.forEach(m => { m.classList.add('is-armed'); io.observe(m); });
})();
