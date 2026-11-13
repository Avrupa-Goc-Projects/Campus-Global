// Client entry (plan 10.1). BaseLayout imports this file once as a bundled module script.
// 1. Reads the page config from <script type="application/json" id="cg-page">.
// 2. Points chrome links at in-page targets when they exist (a[data-local-anchor]).
// 3. For every [data-cg] anchor, lazy-loads ./<name>.ts (Vite glob, one chunk per module) and
//    calls its default export once with all elements of that name.
//
// Module contract for src/scripts/<name>.ts (WP-06, WP-13, WP-15 add files, never edit this one):
//   export default function init(els: HTMLElement[], ctx: BootContext): void | Promise<void>
// `data-cg` may list several names separated by spaces. A page without an anchor never
// downloads the module. Helper modules without a default export (lock.ts) are imported directly.

/** Page config emitted by BaseLayout (replaces the mock's window.CG_PAGE / CG_STORIES). */
export interface PageConfig {
  program?: string;
  country?: string;
  who?: 'student' | 'parent';
  stories: Array<{ key: string } & Record<string, unknown>>;
}

export interface BootContext {
  page: PageConfig;
  /** prefers-reduced-motion: reduce */
  reduced: boolean;
}

export type ModuleInit = (els: HTMLElement[], ctx: BootContext) => void | Promise<void>;
type Loader = () => Promise<{ default?: ModuleInit }>;

const modules = import.meta.glob<{ default?: ModuleInit }>(['./*.ts', '!./boot.ts', '!./*.test.ts']);

/** Module name -> its anchor elements, in document order. */
export function collectAnchors(root: ParentNode): Map<string, HTMLElement[]> {
  const found = new Map<string, HTMLElement[]>();
  root.querySelectorAll<HTMLElement>('[data-cg]').forEach((el) => {
    for (const name of (el.dataset.cg ?? '').split(/\s+/)) {
      if (!name) continue;
      const list = found.get(name);
      if (list) list.push(el);
      else found.set(name, [el]);
    }
  });
  return found;
}

/**
 * Chrome links carry a real page href that works without JS (for example /ucretsiz-danismanlik/)
 * plus data-local-anchor="#id". When that id exists on this page, the link jumps there instead,
 * which is what the mock does on pages with a lead form or a process section.
 */
export function applyLocalAnchors(doc: Document): void {
  doc.querySelectorAll<HTMLAnchorElement>('a[data-local-anchor]').forEach((a) => {
    const anchor = a.dataset.localAnchor ?? '';
    if (anchor.startsWith('#') && anchor.length > 1 && doc.getElementById(anchor.slice(1))) {
      a.setAttribute('href', anchor);
    }
  });
}

export function readPageConfig(doc: Document): PageConfig {
  const el = doc.getElementById('cg-page');
  try {
    const parsed = el?.textContent ? (JSON.parse(el.textContent) as Partial<PageConfig>) : {};
    return { ...parsed, stories: Array.isArray(parsed.stories) ? parsed.stories : [] };
  } catch (err) {
    console.error('[boot] invalid #cg-page JSON', err);
    return { stories: [] };
  }
}

/** Runs the boot steps. `loaders` defaults to the glob of ./*.ts; tests pass their own. */
export async function boot(doc: Document = document, loaders: Record<string, Loader> = modules): Promise<string[]> {
  applyLocalAnchors(doc);
  const ctx: BootContext = {
    page: readPageConfig(doc),
    reduced: typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
  const started: string[] = [];
  const tasks: Promise<void>[] = [];
  for (const [name, els] of collectAnchors(doc)) {
    const load = loaders[`./${name}.ts`];
    if (!load) {
      console.warn(`[boot] no module for data-cg="${name}"`);
      continue;
    }
    started.push(name);
    tasks.push(
      load()
        .then((mod) => {
          if (typeof mod.default !== 'function') throw new Error('module has no default export');
          return mod.default(els, ctx);
        })
        .catch((err: unknown) => console.error(`[boot] ${name} failed`, err)),
    );
  }
  await Promise.all(tasks);
  return started;
}

// Perf pass 2026-11-13: the modules (about 20 small requests) start after the first frame, so on a
// slow phone they never queue in front of the CSS, the fonts and the hero paint (LCP).
const afterFirstFrame = (fn: () => void) =>
  typeof requestAnimationFrame === 'function' ? requestAnimationFrame(() => setTimeout(fn, 0)) : setTimeout(fn, 0);

if (typeof document !== 'undefined' && import.meta.env.MODE !== 'test') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => afterFirstFrame(() => void boot()), { once: true });
  } else {
    afterFirstFrame(() => void boot());
  }
}
