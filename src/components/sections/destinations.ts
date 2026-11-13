// Destination tile resolution for DestinationGrid (C15). Pure and synchronous, so templates can call
// resolveTiles() with the same input to build the ItemList JSON-LD from exactly the rendered tiles
// (plan 6.4: ItemList only for visible tile lists).
//
// Gates (plan section 7): a country/line pair renders only when its countryLines row passes
// destinationIsShown(): preview shows `conditional` rows (marked `conditional: true`), production
// only `confirmed` ones. A pair without a row (e.g. Amerika Work & Travel) counts as conditional.
// Links go through resolveLink() in strict mode: a tile whose page is not built (or not written)
// is dropped in every environment, so no tile links to a 404.
import countries from '@/data/countries.json';
import countryLines from '@/data/countryLines.json';
import { isFlagCode, type FlagCode } from '@/components/ui/flag-codes';
import { line, resolveLink, type LineId } from '@/data/nav';
import { destinationIsShown, type CountryLineStatus } from '@/lib/gates';
import { isProd } from '@/lib/placeholder';
import { byPriority } from '@/data/countryPriority';

export interface TileInput {
  /** countries.json id, e.g. "almanya". */
  country: string;
  /** Lines shown as tags (home tiles list several). */
  lines?: LineId[];
  /** Single-line shorthand (inner hubs and the `pages` frontmatter shape). */
  line?: LineId;
  /** Line whose country page the tile links to; default the first shown line. */
  hrefLine?: LineId;
  /** Tile sub-line override (e.g. "Yaz dil kampı"); default the shown lines' nav labels. */
  tags?: string;
}

export interface ResolvedTile {
  country: string;
  name: string;
  flag: FlagCode | null;
  href: string;
  /** Path for JSON-LD (same as href). */
  path: string;
  tags: string;
  /** Mock filter keys (lines.json mockKey) for data-programs. */
  programs: string[];
  lines: LineId[];
  /** True when any shown line is not confirmed yet (preview only). */
  conditional: boolean;
  /** Built page per shown line, keyed by the filter key (mockKey): the home filter swaps the tile link. */
  lineHrefs: Record<string, string>;
}

interface CountryRow {
  id: string;
  nameTr: string;
  flag: string;
}
interface LineRow {
  id: string;
  country: string;
  line: string;
  status: CountryLineStatus;
  path: string;
}

const countryById = new Map((countries as CountryRow[]).map((c) => [c.id, c]));
const rowById = new Map((countryLines as LineRow[]).map((r) => [r.id, r]));

export function resolveTiles(tiles: readonly TileInput[], prod: boolean = isProd): ResolvedTile[] {
  const out: ResolvedTile[] = [];
  for (const t of tiles) {
    const c = countryById.get(t.country);
    if (!c) throw new Error(`DestinationGrid: unknown country "${t.country}"`);
    const wanted = t.lines ?? (t.line ? [t.line] : []);
    if (wanted.length === 0) throw new Error(`DestinationGrid: tile "${t.country}" has no line`);
    const shown = wanted.filter((l) => destinationIsShown(rowById.get(`${t.country}-${l}`)?.status ?? 'conditional', prod));
    if (shown.length === 0) continue;
    const target = t.hrefLine && shown.includes(t.hrefLine) ? t.hrefLine : shown[0];
    const row = rowById.get(`${t.country}-${target}`);
    const path = row?.path ?? line(target).hubPath;
    // Strict: a tile whose country page is not built is dropped, so no tile 404s (invariant 4).
    const href = resolveLink(path, true);
    if (href === null) continue;
    out.push({
      country: t.country,
      name: c.nameTr,
      flag: isFlagCode(c.flag) ? c.flag : null,
      href,
      path: href,
      tags: t.tags ?? shown.map((l) => line(l).navLabel).join(', '),
      programs: shown.map((l) => line(l).mockKey ?? l),
      lines: shown,
      conditional: shown.some((l) => rowById.get(`${t.country}-${l}`)?.status !== 'confirmed'),
      lineHrefs: Object.fromEntries(
        shown.flatMap((l) => {
          const h = resolveLink(rowById.get(`${t.country}-${l}`)?.path ?? line(l).hubPath, true);
          return h ? [[line(l).mockKey ?? l, h]] : [];
        }),
      ),
    });
  }
  return byPriority(out, (t) => t.country);
}

/** Filter chip counts, computed from the rendered tiles (the mock computed them in JS). */
export function filterCounts(tiles: readonly ResolvedTile[], filters: readonly { line: LineId | 'all' }[]): number[] {
  return filters.map((f) => (f.line === 'all' ? tiles.length : tiles.filter((t) => t.lines.includes(f.line as LineId)).length));
}
