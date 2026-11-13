// /araclar/ tool guide (ToolGuide.astro). Anchor: data-cg="tool-guide". A "Nereden başlamalıyım?"
// choice rings the tools for that situation and fades the others; tapping it again clears it.
import type { BootContext } from './boot';

export default function initToolGuide(els: HTMLElement[], _ctx: BootContext): void {
  for (const root of els) {
    const hints = [...root.querySelectorAll<HTMLButtonElement>('[data-hint]')];
    const rows = [...root.querySelectorAll<HTMLElement>('[data-tool]')];
    hints.forEach((h) => h.addEventListener('click', () => {
      const on = h.getAttribute('aria-pressed') !== 'true';
      hints.forEach((x) => x.setAttribute('aria-pressed', String(on && x === h)));
      const paths = on ? (h.dataset.hint ?? '').split(' ') : [];
      root.classList.toggle('has-hint', on);
      rows.forEach((r) => r.classList.toggle('is-hint', paths.includes(r.dataset.tool ?? '')));
    }));
  }
}
