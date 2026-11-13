// Hero parallax (mock J15, assets/cg-extra.js "Hero parallax"). Anchor: data-cg="parallax" on
// #hero-player. Its wrapper column moves down gently with the page, desktop only:
// translateY = scrollY * 0.07, clamped to 0-38 px, one rAF per scroll burst. Off under reduced
// motion and below 1024px (the transform is cleared).
import type { BootContext } from './boot';

export function parallaxOffset(scrollY: number, desktop: boolean): number {
  return desktop ? Math.min(38, Math.max(0, scrollY * 0.07)) : 0;
}

export default function initParallax(els: HTMLElement[], ctx: BootContext): void {
  const wrap = els[0]?.parentElement;
  if (!wrap || ctx.reduced) return;
  const mq = window.matchMedia('(min-width: 1024px)');
  wrap.classList.add('cg-hero-par');
  let ticking = false;
  const apply = () => {
    ticking = false;
    const y = parallaxOffset(window.scrollY, mq.matches);
    wrap.style.transform = y ? `translate3d(0,${y.toFixed(1)}px,0)` : '';
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(apply);
      }
    },
    { passive: true },
  );
  window.addEventListener('resize', apply, { passive: true });
  apply();
}
