// Phone step selector of the full process (mock J16, assets/cg-mobile.js part 2). Anchor:
// data-cg="stepper" on the process section, which holds one [data-cgs-stepper]. On phones
// (max-width: 767px) `.chat.cg-st-on` shows only the current step of each thread; the 5 coloured
// segments, the "n / 5" counter and previous/next buttons move between steps. Wider screens show
// every step (the class is removed). Nothing is removed from the HTML.
import type { BootContext } from './boot';

export default function initStepper(els: HTMLElement[], ctx: BootContext): void {
  for (const root of els) {
    const st = root.querySelector<HTMLElement>('[data-cgs-stepper]');
    const chat = st?.closest<HTMLElement>('.chat');
    if (!st || !chat) continue;
    const mq = window.matchMedia('(max-width: 767px)');
    const panels = Array.from(chat.querySelectorAll<HTMLElement>('.thread'));
    const segs = Array.from(st.querySelectorAll<HTMLButtonElement>('[data-cgs-go]'));
    const counter = st.querySelector<HTMLElement>('[data-cgs-count]');
    const prev = chat.querySelector<HTMLButtonElement>('[data-cgs-prev]');
    const next = chat.querySelector<HTMLButtonElement>('[data-cgs-next]');
    const total = segs.length;
    let cur = 0;

    const render = () => {
      panels.forEach((p) =>
        Array.from(p.children)
          .filter((el) => el.classList.contains('step'))
          .forEach((s, i) => s.classList.toggle('is-cur', i === cur)),
      );
      segs.forEach((b, i) => {
        b.classList.toggle('is-done', i < cur);
        if (i === cur) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
      });
      if (counter) counter.textContent = `${cur + 1} / ${total}`;
      chat.classList.toggle('is-last', cur === total - 1);
      if (prev) prev.hidden = cur === 0;
      if (next) next.hidden = cur === total - 1;
    };

    const go = (i: number, keepView = false) => {
      const n = Math.max(0, Math.min(total - 1, i));
      if (n === cur) return;
      cur = n;
      render();
      if (!keepView) {
        const y = st.getBoundingClientRect().top;
        if (y < 84 || y > window.innerHeight * 0.6) {
          window.scrollTo({ top: window.scrollY + y - 88, behavior: ctx.reduced ? 'auto' : 'smooth' });
        }
      }
    };

    segs.forEach((b, i) => b.addEventListener('click', () => go(i, true)));
    prev?.addEventListener('click', () => go(cur - 1));
    next?.addEventListener('click', () => go(cur + 1));
    const apply = () => chat.classList.toggle('cg-st-on', mq.matches);
    render();
    apply();
    mq.addEventListener('change', apply);
  }
}
