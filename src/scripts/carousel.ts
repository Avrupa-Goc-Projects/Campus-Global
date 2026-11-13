// Review carousel (mock J15, assets/cg-extra.js "Reviews carousel"). Anchor: data-cg="carousel"
// on a container holding [data-cg-car]. Auto-advance every 5.5 s; pauses on hover, focus, touch,
// off screen (25%), hidden tab and the user pause button. Arrow keys on the track, dots with
// aria-current. Reduced motion: no auto-advance, instant scroll.
import type { BootContext } from './boot';

export default function initCarousel(els: HTMLElement[], ctx: BootContext): void {
  const cars = els.flatMap((root) =>
    root.matches('[data-cg-car]') ? [root] : Array.from(root.querySelectorAll<HTMLElement>('[data-cg-car]')),
  );
  for (const car of cars) {
    const track = car.querySelector<HTMLElement>('.cg-car-track');
    if (!track) continue;
    const cards = Array.from(track.querySelectorAll<HTMLElement>('.cg-rev'));
    if (!cards.length) continue;
    const dots = Array.from(car.querySelectorAll<HTMLButtonElement>('[data-cg-dot]'));
    const prev = car.querySelector('[data-cg-prev]');
    const next = car.querySelector('[data-cg-next]');
    const pauseBtn = car.querySelector<HTMLButtonElement>('[data-cg-pause]');
    let userPaused = false;
    let hover = false;
    let offscreen = true;
    let timer: ReturnType<typeof setInterval> | null = null;
    let raf = 0;

    const left = (c: HTMLElement) => c.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft || '0');
    const setDots = (i: number) => dots.forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
    const go = (i: number, smooth = true) => {
      const idx = (i + cards.length) % cards.length;
      track.scrollTo({ left: left(cards[idx]), behavior: smooth && !ctx.reduced ? 'smooth' : 'auto' });
      setDots(idx);
    };
    const nearest = () => {
      const x = track.scrollLeft;
      let best = 0;
      let d = Infinity;
      cards.forEach((c, k) => {
        const dd = Math.abs(left(c) - x);
        if (dd < d) {
          d = dd;
          best = k;
        }
      });
      return best;
    };
    const canRun = () => !ctx.reduced && !userPaused && !hover && !offscreen && !document.hidden;
    const restart = () => {
      if (timer) clearInterval(timer);
      timer = canRun() ? setInterval(() => go(nearest() + 1), 5500) : null;
    };

    track.addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => setDots(nearest()));
      },
      { passive: true },
    );
    prev?.addEventListener('click', () => {
      go(nearest() - 1);
      restart();
    });
    next?.addEventListener('click', () => {
      go(nearest() + 1);
      restart();
    });
    dots.forEach((d, k) =>
      d.addEventListener('click', () => {
        go(k);
        restart();
      }),
    );
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        go(nearest() + 1);
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(nearest() - 1);
      }
    });
    (['mouseenter', 'focusin', 'touchstart', 'pointerdown'] as const).forEach((ev) =>
      car.addEventListener(ev, () => { hover = true; restart(); }, { passive: true }),
    );
    (['mouseleave', 'focusout'] as const).forEach((ev) => car.addEventListener(ev, () => { hover = false; restart(); }));
    car.addEventListener('touchend', () => setTimeout(() => { hover = false; restart(); }, 4000), { passive: true });
    document.addEventListener('visibilitychange', restart);
    pauseBtn?.addEventListener('click', () => {
      userPaused = pauseBtn.getAttribute('aria-pressed') !== 'true';
      pauseBtn.setAttribute('aria-pressed', String(userPaused));
      pauseBtn.setAttribute('aria-label', userPaused ? 'Otomatik geçişi sürdür' : 'Otomatik geçişi durdur');
      restart();
    });
    setDots(0);
    new IntersectionObserver((es) => es.forEach((e) => { offscreen = !e.isIntersecting; restart(); }), { threshold: 0.25 }).observe(car);
  }
}
