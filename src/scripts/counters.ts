// Count-up numbers (mock J15, assets/cg-extra.js "Auto counters" + "Counters"). Anchor:
// data-cg="counters" on any section with figures; once loaded it handles the whole page, like the
// mock: every [data-cg-count] (data-prefix, data-suffix, data-decimals) and every plain
// `.stat-num` cell such as "6 şehir" or "12" (auto-wrapped; regex from the mock, minimum 3).
// The HTML already holds the final text (invariant 1). In view (40%) it counts from 0 with an
// ease-out cubic over 1.3 s (1.7 s above 1000) and ends on the exact final text. Reduced motion:
// the final text only.
import type { BootContext } from './boot';

const AUTO = /^([1-9]\d{0,4})(\+)?(\s+[^\d]*)?$/;

function fmt(v: number, dec: number): string {
  return v.toLocaleString('tr-TR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
}

/** Wraps plain `.stat-num` numbers in a data-cg-count span (mock behaviour, exported for tests). */
export function wrapStatNums(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>('.stat-num').forEach((el) => {
    if (el.children.length || el.closest('[data-cg-skip]')) return;
    const m = (el.textContent ?? '').trim().match(AUTO);
    if (!m || Number(m[1]) < 3) return;
    const num = document.createElement('span');
    num.setAttribute('data-cg-count', m[1]);
    if (m[2]) num.setAttribute('data-suffix', '+');
    num.textContent = m[1] + (m[2] ?? '');
    el.textContent = '';
    el.appendChild(num);
    if (m[3]) el.appendChild(document.createTextNode(m[3]));
  });
}

export function finalText(el: HTMLElement): string {
  const dec = Number(el.dataset.decimals ?? 0);
  return (el.dataset.prefix ?? '') + fmt(parseFloat(el.dataset.cgCount ?? '0'), dec) + (el.dataset.suffix ?? '');
}

export default function initCounters(_els: HTMLElement[], ctx: BootContext): void {
  wrapStatNums(document);
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-cg-count]')).filter((el) => !el.dataset.cgCounted);
  for (const el of items) {
    el.dataset.cgCounted = '1';
    const text = finalText(el);
    el.textContent = text;
    el.style.display = 'inline-block';
    el.style.minWidth = `${text.length}ch`;
  }
  if (ctx.reduced || !('IntersectionObserver' in window)) return;

  const run = (el: HTMLElement) => {
    const dec = Number(el.dataset.decimals ?? 0);
    const to = parseFloat(el.dataset.cgCount ?? '0');
    const pre = el.dataset.prefix ?? '';
    const suf = el.dataset.suffix ?? '';
    const done = finalText(el);
    const dur = to > 1000 ? 1700 : 1300;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - t0) / dur));
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + fmt(to * e, dec) + suf;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = done;
    };
    el.textContent = pre + fmt(0, dec) + suf;
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        run(en.target as HTMLElement);
      }),
    { threshold: 0.4 },
  );
  items.forEach((el) => io.observe(el));
}
