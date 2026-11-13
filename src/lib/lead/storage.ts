// Storage that never throws. Private windows and blocked site data make localStorage throw or
// return nothing, so every access is wrapped and probed with getItem (AG ag-lead.js `store()`).

export interface SafeStore {
  get(key: string): string | null;
  set(key: string, value: string): boolean;
  remove(key: string): void;
}

function wrap(read: () => Storage | undefined): SafeStore {
  // Not cached: access can be granted or revoked later, and the probe is cheap.
  const resolve = (): Storage | null => {
    try {
      const candidate = read();
      candidate?.getItem('cg-probe');
      return candidate ?? null;
    } catch {
      return null;
    }
  };
  return {
    get(key) {
      try {
        return resolve()?.getItem(key) ?? null;
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        const s = resolve();
        if (!s) return false;
        s.setItem(key, value);
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      try {
        resolve()?.removeItem(key);
      } catch {
        /* ignore */
      }
    },
  };
}

export const local: SafeStore = wrap(() => (typeof localStorage === 'undefined' ? undefined : localStorage));
export const session: SafeStore = wrap(() => (typeof sessionStorage === 'undefined' ? undefined : sessionStorage));

export function readJson<T>(store: SafeStore, key: string): T | null {
  const raw = store.get(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeJson(store: SafeStore, key: string, value: unknown): boolean {
  return store.set(key, JSON.stringify(value));
}
