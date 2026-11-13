// Preview-only switch of the home proof panel (ProofPanel.astro): V1 current, V2 calm editorial.
export default function initProofSwitch(els: HTMLElement[]): void {
  for (const root of els) {
    const panes = [...root.querySelectorAll<HTMLElement>('[data-proof-v]')];
    const btns = [...root.querySelectorAll<HTMLButtonElement>('[data-proof-show]')];
    btns.forEach((b) => b.addEventListener('click', () => {
      panes.forEach((p) => (p.hidden = p.dataset.proofV !== b.dataset.proofShow));
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
  }
}
