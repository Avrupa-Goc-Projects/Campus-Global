// Result ticker (mock J15, assets/cg-extra.js "Ticker"). Anchor: data-cg="ticker" on
// section.cg-ticker. The HTML holds every result once; this module appends one clone per item with
// aria-hidden="true" for the seamless -50% loop, sets --cg-dur (at least 24 s, scrollWidth/2/55),
// wires the pause button and pauses while off screen. Reduced motion: no clones, no animation
// (the CSS makes the marquee scrollable).
import type { BootContext } from './boot';

export default function initTicker(els: HTMLElement[], ctx: BootContext): void {
  if (ctx.reduced) return;
  for (const ticker of els) {
    const track = ticker.querySelector<HTMLElement>('[data-cg-marquee] .cg-track');
    if (!track || track.dataset.cgCloned) continue;
    track.dataset.cgCloned = '1';
    Array.from(track.children).forEach((li) => {
      const c = li.cloneNode(true) as HTMLElement;
      c.setAttribute('aria-hidden', 'true');
      track.appendChild(c);
    });
    const setSpeed = () => track.style.setProperty('--cg-dur', `${Math.max(24, Math.round(track.scrollWidth / 2 / 55))}s`);
    setSpeed();
    window.addEventListener('resize', setSpeed, { passive: true });
    const btn = ticker.querySelector<HTMLButtonElement>('[data-cg-pause]');
    btn?.addEventListener('click', () => {
      const on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', on ? 'Akışı sürdür' : 'Akışı durdur');
      ticker.classList.toggle('is-paused', on);
    });
    new IntersectionObserver((es) => es.forEach((e) => ticker.classList.toggle('is-off', !e.isIntersecting))).observe(ticker);
  }
}
