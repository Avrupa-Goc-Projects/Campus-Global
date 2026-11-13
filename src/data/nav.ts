// Header, mobile menu and shared link data for the chrome (WP-05). Labels are copied from mock C
// (index.html header, #mnav); paths come from src/data/lines.json (hubPath), never typed here
// (invariant 4). Link resolution is in resolveLink() below.
import lines from '@/data/lines.json';
import type { IconName } from '@/data/icons';
import { isProd } from '@/lib/placeholder';
import { href, normalizePath, routeIndex } from '@/lib/urls';
import type { lineId } from '@/content.config';
import type { z } from 'astro/zod';

export type LineId = z.infer<typeof lineId>;

interface LineRecord {
  id: LineId;
  title: string;
  navLabel: string;
  icon: string;
  hubPath: string;
  inMoreMenu: boolean;
  navOrder: number;
  mockKey: string | null;
}

const lineList = lines as LineRecord[];

/** Line record by id. Throws for an unknown id so a typo fails the build. */
export function line(id: LineId): LineRecord {
  const found = lineList.find((l) => l.id === id);
  if (!found) throw new Error(`nav: unknown line "${id}"`);
  return found;
}

/**
 * One chrome link. Either a line (path = its hubPath) or an explicit route path.
 * `program`: emit the mock's `data-program` attribute (its value is the line's mockKey, the
 * vocabulary the mock scripts and form selects use). The mock sets it only on the 6 main lines.
 * `onlyIfBuilt`: render only once the route exists in this build (Phase 2 routes, Q12).
 */
export interface NavEntry {
  label: string;
  line?: LineId;
  path?: string;
  program?: boolean;
  icon?: IconName;
  onlyIfBuilt?: boolean;
  /** Path used when `path` does not render in this build (with onlyIfBuilt: not built yet). */
  fallback?: string;
}

/** A NavEntry after resolution: ready to render. */
export interface ResolvedLink {
  label: string;
  href: string;
  line?: LineId;
  program?: string;
  icon?: IconName;
}

const warned = new Set<string>();

/**
 * Resolves a chrome link path against routeIndex (src/lib/urls.ts).
 * - Known and built route: href(path).
 * - Known route that a production gate dropped: null (the caller omits the link).
 * - Route not written yet (content WPs still pending): on preview the planned path is kept, so the
 *   chrome looks like the mock and check-links lists it; in production the link is omitted
 *   (decision U1) and a build warning names it.
 * `strict` (onlyIfBuilt entries) returns null for any route that is not known and built.
 */
export function resolveLink(path: string, strict = false): string | null {
  const key = normalizePath(path);
  const record = routeIndex.get(key);
  if (record) return record.built ? href(key) : null;
  if (strict) return null;
  if (isProd) {
    if (!warned.has(key)) {
      warned.add(key);
      console.warn(`[chrome] link to unknown route omitted in production: ${key}`);
    }
    return null;
  }
  return key;
}

/** Resolves entries in order and drops the ones that do not render in this build. */
export function resolveEntries(entries: readonly NavEntry[]): ResolvedLink[] {
  const out: ResolvedLink[] = [];
  for (const entry of entries) {
    const lineRec = entry.line ? line(entry.line) : null;
    const path = entry.path ?? lineRec?.hubPath;
    if (!path) throw new Error(`nav: entry "${entry.label}" has neither line nor path`);
    const resolved = resolveLink(path, entry.onlyIfBuilt === true) ?? (entry.fallback ? resolveLink(entry.fallback) : null);
    if (resolved === null) continue;
    out.push({
      label: entry.label,
      href: resolved,
      line: entry.line,
      program: entry.program && lineRec?.mockKey ? lineRec.mockKey : undefined,
      icon: entry.icon,
    });
  }
  return out;
}

/** Desktop header nav (mock C04): 6 main lines, then the "Diğer" menu. */
export const headerMain: readonly NavEntry[] = [
  { label: 'Dil okulu', line: 'dil', program: true },
  { label: 'Üniversite', line: 'uni', program: true },
  { label: 'Yüksek lisans', line: 'yl', program: true },
  { label: 'Lise', line: 'lise', program: true },
  { label: 'Yaz okulu', line: 'yaz', program: true },
  { label: 'Work & Travel', line: 'wt', program: true },
  { label: 'Araçlar', path: '/araclar/', line: 'arac' },
  { label: 'Blog', path: '/rehber/', line: 'rehber' },
];

/** "Diğer" menu (mock C04). Teach in USA has no Phase 1 route (Q12): hidden until it exists. */
export const headerMore: readonly NavEntry[] = [
  { label: 'Work & Study', line: 'ws' },
  { label: 'Diploma & sertifika', line: 'sertifika' },
  { label: 'Teach in USA', path: '/teach-in-usa/', onlyIfBuilt: true },
  { label: 'Sınav hazırlık: IELTS, TOEFL iBT, SAT, GRE / GMAT', line: 'sinav' },
];

/** Lines whose current page highlights the "Diğer" summary instead of a main link. */
export const moreMenuLines: readonly LineId[] = lineList.filter((l) => l.inMoreMenu).map((l) => l.id);

/**
 * Mobile and tablet menu (mock C05), same order and labels as the mock. The mock lists no exam
 * prep link here (kept as is, invariant 7). The sertifika row carries "Teach in USA" in its
 * label only while a Teach in USA route exists (Q12).
 */
export const mobileMenu: readonly NavEntry[] = [
  { label: 'Dil okulu', line: 'dil', program: true, icon: 'languages' },
  { label: 'Üniversite (lisans)', line: 'uni', program: true, icon: 'graduation-cap' },
  { label: 'Yüksek lisans', line: 'yl', program: true, icon: 'book-open' },
  { label: 'Yurtdışında lise', line: 'lise', program: true, icon: 'school' },
  { label: 'Yaz okulu', line: 'yaz', program: true, icon: 'sun' },
  { label: 'Work & Travel', line: 'wt', program: true, icon: 'plane' },
  { label: 'Work & Study', line: 'ws', icon: 'briefcase' },
  { label: 'Diploma & sertifika', line: 'sertifika', icon: 'file-text' },
  { label: 'Araçlar', path: '/araclar/', icon: 'wrench' },
  { label: 'Blog', path: '/rehber/', icon: 'book-marked' },
];

/** True when the Phase 2 Teach in USA route is part of this build. */
export function teachInUsaBuilt(): boolean {
  return resolveLink('/teach-in-usa/', true) !== null;
}

/**
 * Targets that depend on what the current page contains. The static href always works without
 * JS (a real page); boot.ts swaps it for the in-page anchor when that element exists on the page,
 * which is the mock behaviour on pages with a form or a process section.
 */
export const localTargets = {
  /** Lead form section id (C17) and its standalone page. */
  lead: { anchor: '#ucretsiz-danismanlik', path: '/ucretsiz-danismanlik/' },
  /** Process section id (C13) and the parent section of the standalone page (plan 8.2). */
  parents: { anchor: '#nasil-calisiyoruz', path: '/nasil-calisiyoruz/', hash: '#veliler' },
} as const;

/** Static href for a local target, resolved like any other chrome link. */
export function localHref(target: keyof typeof localTargets): string {
  const t = localTargets[target];
  const base = resolveLink(t.path);
  // Both paths are dedicated routes in urls.ts, so null would mean a gate dropped them.
  if (base === null) return t.anchor;
  return 'hash' in t ? `${base}${t.hash}` : base;
}

// ---------------------------------------------------------------------------
// Mega menu (user decision 2026-11-05): the live site's tabbed menu per line (Ülkeler, Bilgi
// bankası, Öne çıkanlar, Duyurular ...), data in megaMenu.json (generated from the live menu, paths
// already mapped through redirects.json). Only routes that exist in this build are linked, so gated
// country pages drop out of production menus on their own.
// ---------------------------------------------------------------------------
import megaMenu from '@/data/megaMenu.json';

export interface MegaTab {
  title: string;
  icon: IconName;
  links: { label: string; href: string; text?: string; flag?: string }[];
}

/** Per-path card text and country flag, from the pages collection (built by the caller). */
export type MegaInfo = Map<string, { text?: string; flag?: string }>;

// Icon per live tab heading (Avrupa Göç style menu rows); country links show their flag instead.
const TAB_ICON: Record<string, IconName> = {
  'Ülkeler': 'globe', 'Ülkeler ve modeller': 'globe', 'Destinasyon vitrinleri': 'globe',
  'Bilgi bankası': 'book-open', 'Rehber & bilgi bankası': 'book-open', 'Rehber': 'compass', 'Program rehberi': 'compass',
  'Öne çıkan içerikler': 'sparkles', 'Gündem yazıları': 'sparkles',
  'Duyurular & başvuru notları': 'calendar-days', 'Operasyon bilgisi': 'clipboard-check',
  'Eğitim programları': 'graduation-cap', 'Program & sınav özeti': 'graduation-cap', 'Program türü': 'school', 'Program odakları': 'target', 'Program rotaları': 'route',
  'Ücret & süreç notları': 'wallet', 'Sık sorulanlar': 'circle-alert', 'Genel başlıklar': 'list-checks',
};

/** Tabs of a line's mega menu; empty tabs and duplicate links are removed. Empty array: no menu. */
export function megaTabs(lineId: LineId, info?: MegaInfo): MegaTab[] {
  const menu = megaMenu.menus.find((m) => m.line === lineId);
  if (!menu) return [];
  const seen = new Set<string>();
  const tabs: MegaTab[] = [];
  for (const tab of menu.tabs) {
    const links: MegaTab['links'] = [];
    for (const l of tab.links) {
      const resolved = resolveLink(l.path, true);
      if (resolved === null || seen.has(resolved)) continue;
      seen.add(resolved);
      const extra = info?.get(normalizePath(l.path));
      links.push({ label: l.label, href: resolved, ...(extra?.text ? { text: extra.text } : {}), ...(extra?.flag ? { flag: extra.flag } : {}) });
    }
    if (links.length > 0) tabs.push({ title: tab.title, icon: TAB_ICON[tab.title] ?? 'arrow-right', links });
  }
  return tabs;
}
