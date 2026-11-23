import { site } from '@/data/site';

export interface RouteRecord {
  path: string;
  title: string;
  template: string;
  /** false when a production gate drops the page; linking to it then fails the build. */
  built: boolean;
}

// Routes owned by dedicated page files (plan section 3). Content routes come from the `pages`
// collection files and from registerRoutes() (offices, tools).
const DEDICATED: RouteRecord[] = [
  ['/', 'Ana sayfa', 'T01'],
  ['/iletisim/', 'İletişim', 'T13'],
  ['/ucretsiz-danismanlik/', 'Ücretsiz danışmanlık', 'T12'],
  ['/tesekkurler/', 'Teşekkürler', 'T12'],
  ['/kvkk/', 'KVKK', 'T12'],
  ['/cerez-politikasi/', 'Çerez politikası', 'T12'],
  ['/nasil-calisiyoruz/', 'Nasıl çalışıyoruz', 'T12'],
  ['/hakkimizda/', 'Hakkımızda', 'T12'],
  ['/ofisler/', 'Ofisler', 'T11H'],
  ['/araclar/', 'Araçlar', 'T10H'],
  ['/araclar/dil-okulu-fiyat-hesaplama/', 'Dil okulu fiyat hesaplama', 'T10'],
  ['/araclar/uygunluk-kontrolu/', 'Uygunluk kontrolü', 'T10'],
  // Blog category pages (src/pages/rehber/kategori/[category].astro); one row per GUIDE_CATEGORIES id (tested).
  ['/rehber/kategori/sehirler/', 'Şehirler', 'T02'],
  ['/rehber/kategori/ulkeler/', 'Ülkeler', 'T02'],
  ['/rehber/kategori/vize/', 'Vize ve izinler', 'T02'],
  ['/rehber/kategori/basvuru/', 'Başvuru ve belgeler', 'T02'],
  ['/rehber/kategori/universite/', 'Üniversite ve yüksek lisans', 'T02'],
  ['/rehber/kategori/dil/', 'Dil okulu ve lise', 'T02'],
  ['/rehber/kategori/aile/', 'Aile ve öğrenci hayatı', 'T02'],
].map(([path, title, template]) => ({ path, title, template, built: true }));

/** Path shape rule: starts with "/", ends with "/" (or is a file with an extension), no query or hash. */
export function normalizePath(path: string): string {
  if (typeof path !== 'string' || !path.startsWith('/')) {
    throw new Error(`Path must start with "/": ${String(path)}`);
  }
  if (/[?#]/.test(path)) throw new Error(`Path must not carry a query or hash: ${path}`);
  if (/\/\//.test(path)) throw new Error(`Path must not contain "//": ${path}`);
  const last = path.slice(path.lastIndexOf('/') + 1);
  const isFile = /\.[a-z0-9]+$/i.test(last);
  return isFile || path.endsWith('/') ? path : `${path}/`;
}

// Content pages are read from the raw frontmatter of src/content/pages so this module needs no
// `astro:content` (it also works in unit tests and before content.config.ts exists).
const rawPages = import.meta.glob('/src/content/pages/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function frontmatterScalar(source: string, key: string): string | null {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const line = match[1].match(new RegExp(`^${key}:[ \\t]*(.*)$`, 'm'));
  if (!line) return null;
  return line[1].trim().replace(/^(['"])(.*)\1$/, '$2');
}

export const routeIndex: Map<string, RouteRecord> = new Map();

function add(record: RouteRecord): void {
  const path = normalizePath(record.path);
  const existing = routeIndex.get(path);
  if (existing && existing.template !== record.template) {
    throw new Error(`Route registered twice with different templates: ${path}`);
  }
  routeIndex.set(path, { ...record, path });
}

DEDICATED.forEach(add);
for (const [file, source] of Object.entries(rawPages)) {
  const path = frontmatterScalar(source, 'path');
  if (!path) throw new Error(`Page frontmatter has no "path": ${file}`);
  add({
    path,
    title: frontmatterScalar(source, 'title') ?? path,
    template: frontmatterScalar(source, 'template') ?? 'unknown',
    built: true,
  });
}

/** Adds routes that are not in the pages folder (offices, tools). Later WPs call this from their own module. */
export function registerRoutes(records: RouteRecord[]): void {
  records.forEach(add);
}

/** Marks a route as dropped by a production gate. Linking to it then throws. */
export function markNotBuilt(path: string): void {
  const key = normalizePath(path);
  const record = routeIndex.get(key);
  if (record) routeIndex.set(key, { ...record, built: false });
}

/** Internal link for a known, built route. Throws for anything else (invariant 4). */
export function href(path: string): string {
  const key = normalizePath(path);
  const record = routeIndex.get(key);
  if (!record) throw new Error(`href(): "${path}" is not a known route`);
  if (!record.built) throw new Error(`href(): "${path}" is not built in this environment`);
  return key;
}

/** Absolute self canonical, always on the production host (also on preview builds). */
export function canonical(path: string): string {
  return `${site.url}${normalizePath(path)}`;
}
