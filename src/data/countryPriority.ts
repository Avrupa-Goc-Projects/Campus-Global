// Destination priority (user decision 2026-11-04). Tile grids, the lead form country list and any
// other country list put these first, in this order; other countries keep their authored order.
export const COUNTRY_PRIORITY = ['italya', 'almanya', 'polonya', 'macaristan', 'cekya', 'ingiltere', 'amerika'] as const;

const rank = new Map<string, number>(COUNTRY_PRIORITY.map((id, i) => [id, i]));

/** Sort key: priority index, or Infinity for countries outside the list. */
export function priorityRank(countryId: string): number {
  return rank.get(countryId) ?? Number.POSITIVE_INFINITY;
}

/** Stable sort by priority; items outside the list keep their relative order after the priority ones. */
export function byPriority<T>(items: readonly T[], idOf: (item: T) => string): T[] {
  return items
    .map((item, i) => ({ item, i, r: priorityRank(idOf(item)) }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((x) => x.item);
}
