// Preview-only switcher of the related block (RelatedCards.astro): V1 list, V2 next read, V3
// illustrated row. Anchor: data-cg="related-switch" on section#ilgili. Every page opens on V2
// (user 2026-11-06); a click changes only that page's block.
export default function initRelatedSwitch(els: HTMLElement[]): void {
  for (const root of els) {
    const panes = [...root.querySelectorAll<HTMLElement>('[data-rel-v]')];
    const btns = [...root.querySelectorAll<HTMLButtonElement>('[data-rel-show]')];
    btns.forEach((b) => b.addEventListener('click', () => {
      const v = b.dataset.relShow ?? 'v1';
      panes.forEach((p) => (p.hidden = p.dataset.relV !== v));
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
  }
}
