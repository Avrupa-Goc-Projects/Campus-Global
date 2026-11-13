// "Diğer" menu (mock J2b, index.html lines 1399-1401). Anchor: data-cg="details-close" on
// details.nav-more. An open menu closes on a click outside it or on one of its links.

export default function initDetailsClose(): void {
  document.addEventListener('click', (e) => {
    const target = e.target as Element | null;
    document.querySelectorAll<HTMLDetailsElement>('details.nav-more[open]').forEach((d) => {
      if (!target || !d.contains(target) || target.closest('.nav-menu a')) d.open = false;
    });
  });
}
