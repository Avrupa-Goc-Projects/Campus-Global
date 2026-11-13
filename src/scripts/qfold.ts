// Phone-only: the mid-page question form (#soru) starts as its head plus one button and opens on
// tap (2026-11-07, user: less scrolling on phones). Anchor: data-cg="qfold" on form.qbox.
// The hiding CSS (mobile.css) only matches `.q-folded`, which this script adds, so without JS the
// form is fully visible. Opening focuses the name field so the keyboard comes up right away.

const MQ = '(max-width: 767px)';

export default function initQfold(els: HTMLElement[]): void {
  if (!window.matchMedia(MQ).matches) return;
  for (const form of els) {
    const body = form.querySelector<HTMLElement>('.qbox-body');
    if (!body) continue;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn-primary btn-lg w-full q-open';
    b.textContent = 'Numaranı bırak, seni arayalım';
    b.setAttribute('aria-expanded', 'false');
    body.before(b);
    form.classList.add('q-folded');
    b.addEventListener('click', () => {
      form.classList.remove('q-folded');
      b.remove();
      form.querySelector<HTMLInputElement>('#q-name')?.focus();
    });
  }
}
