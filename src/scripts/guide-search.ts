// Blog search (2026-11-23). Anchor: data-cg="guide-search" on the results section of /rehber/ and of each category
// page. Filters the section's `li[data-s]` cards as the visitor types (src/lib/guides/search.ts rules), shows the
// count in an aria-live line, an empty state, and keeps ?q= in the URL (replaceState). On the hub the results
// section is hidden until there is a query, and the blog rows ([data-search-hide]) step aside while it shows.
// Buttons and links with data-q (suggestions, country chips and tiles) run a search in place.
import { foldText, matchesQuery, queryWords } from '@/lib/guides/search';

export interface SearchDom {
  doc: Document;
  root: HTMLElement;
  win?: Pick<Window, 'location' | 'history'>;
}

/** Wires one page; returns run(query) for tests. */
export function bindGuideSearch({ doc, root, win }: SearchDom): (q: string) => number {
  const input = doc.querySelector<HTMLInputElement>('[data-guide-search-input]');
  const form = doc.querySelector<HTMLFormElement>('[data-guide-search-form]');
  const items = Array.from(root.querySelectorAll<HTMLElement>('li[data-s]'));
  const count = root.querySelector<HTMLElement>('[data-search-count]');
  const empty = root.querySelector<HTMLElement>('[data-search-empty]');
  const hub = root.dataset.searchScope === 'hub';
  const others = Array.from(doc.querySelectorAll<HTMLElement>('[data-search-hide]'));
  const chips = Array.from(root.querySelectorAll<HTMLElement>('.gfilter [data-q]'));

  const run = (raw: string): number => {
    const words = queryWords(raw);
    let shown = 0;
    for (const li of items) {
      const ok = matchesQuery(words, li.dataset.s ?? '');
      li.hidden = !ok;
      if (ok) shown++;
    }
    const active = words.length > 0;
    if (hub) {
      root.hidden = !active;
      others.forEach((el) => (el.hidden = active));
    }
    if (count) count.textContent = active ? `${shown} rehber` : '';
    if (empty) empty.hidden = !active || shown > 0;
    const folded = foldText(raw);
    chips.forEach((c) => c.setAttribute('aria-pressed', String(foldText(c.dataset.q ?? '') === folded)));
    if (win) {
      const url = new URL(win.location.href);
      if (active) url.searchParams.set('q', raw.trim());
      else url.searchParams.delete('q');
      win.history.replaceState(win.history.state, '', `${url.pathname}${url.search}${url.hash}`);
    }
    return shown;
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  input?.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => run(input.value), 60);
  });
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    run(input?.value ?? '');
  });
  const setQuery = (q: string): number => {
    if (input) input.value = q;
    return run(q);
  };
  doc.addEventListener('click', (e) => {
    const el = (e.target as Element | null)?.closest<HTMLElement>('[data-q]');
    if (!el || !input) return;
    e.preventDefault();
    const q = el.dataset.q ?? '';
    // A pressed country chip clears the filter again.
    setQuery(el.closest('.gfilter') && el.getAttribute('aria-pressed') === 'true' ? '' : q);
    if (el.closest('[data-search-hide]')) input.scrollIntoView?.({ block: 'start' });
  });

  const initial = win ? new URL(win.location.href).searchParams.get('q') ?? '' : '';
  if (initial.trim()) setQuery(initial);
  return setQuery;
}

export default function initGuideSearch(els: HTMLElement[]): void {
  const root = els[0];
  if (root) bindGuideSearch({ doc: document, root, win: window });
}
