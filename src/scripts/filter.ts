// Destination filter (mock J10, index.html lines 1694-1705). Anchor: data-cg="filter" on
// section#ulkeler. The chip counts are already in the HTML (computed at build time from the same
// tiles); this module toggles aria-pressed and the tiles' `hidden`, and points each shown tile at
// the page of the active line (`data-href-<key>` on a.dest; "Hepsi" restores the default link).
export default function initFilter(els: HTMLElement[]): void {
  for (const root of els) {
    const items = Array.from(root.querySelectorAll<HTMLElement>('#dest-grid > li, .dest-grid > li[data-programs]'));
    const chips = Array.from(root.querySelectorAll<HTMLButtonElement>('.fchip[data-filter]'));
    const links = items
      .map((li) => li.querySelector<HTMLAnchorElement>('a.dest'))
      .filter((a): a is HTMLAnchorElement => a !== null)
      .map((a) => ({ a, base: a.getAttribute('href') ?? '' }));
    chips.forEach((ch) => {
      const f = ch.dataset.filter ?? 'all';
      const match = (li: HTMLElement) => f === 'all' || (li.dataset.programs ?? '').split(' ').includes(f);
      ch.addEventListener('click', () => {
        chips.forEach((x) => x.setAttribute('aria-pressed', String(x === ch)));
        items.forEach((li) => {
          li.hidden = !match(li);
        });
        links.forEach(({ a, base }) => {
          a.setAttribute('href', (f !== 'all' && a.getAttribute(`data-href-${f}`)) || base);
        });
      });
    });
  }
}
