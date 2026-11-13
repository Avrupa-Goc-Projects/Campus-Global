// Button ripple (mock J15, assets/cg-extra.js "Button ripple"). Anchor: data-cg="ripple" on the hero
// and the short form; once loaded it serves every `.btn`, `.mbar-cta` and `.mbar-item` on the page
// through one delegated pointerdown listener, as in the mock. Off under reduced motion.
import type { BootContext } from './boot';

let bound = false;

export default function initRipple(_els: HTMLElement[], ctx: BootContext): void {
  if (ctx.reduced || bound) return;
  bound = true;
  document.addEventListener(
    'pointerdown',
    (e) => {
      const b = (e.target as Element | null)?.closest?.<HTMLElement>('.btn, .mbar-cta, .mbar-item');
      if (!b || (b as HTMLButtonElement).disabled) return;
      if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
      b.style.overflow = 'hidden';
      const r = b.getBoundingClientRect();
      const s = document.createElement('span');
      s.className = 'cg-rip cg-ripple-run';
      s.style.left = `${e.clientX - r.left}px`;
      s.style.top = `${e.clientY - r.top}px`;
      b.appendChild(s);
      s.addEventListener('animationend', () => s.remove(), { once: true });
      setTimeout(() => s.remove(), 900);
    },
    { passive: true },
  );
}
