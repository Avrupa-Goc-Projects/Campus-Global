// Mini NC converter (NcMini.astro). Anchor: data-cg="nc-mini". Recomputes with nc-math.ts on every
// input; an incomplete or invalid set shows a short hint instead of a grade.
import type { BootContext } from './boot';
import { convertText, formatGrade } from '@/components/tools/nc-math';

const HINT: Record<string, string> = {
  missing: 'Üç değeri de yaz.',
  invalid: 'Sadece sayı yaz (virgül olur).',
  'same-ends': 'En yüksek not ile geçme notu farklı olmalı.',
  'out-of-range': 'Ortalaman bu iki değerin arasında olmalı.',
};

export default function initNcMini(els: HTMLElement[], _ctx: BootContext): void {
  for (const root of els) {
    const get = (k: string) => root.querySelector<HTMLInputElement>(`[data-ncm="${k}"]`);
    const out = root.querySelector<HTMLElement>('[data-ncm-out]');
    const band = root.querySelector<HTMLElement>('[data-ncm-band]');
    const run = () => {
      const r = convertText({ nmax: get('nmax')?.value ?? '', nmin: get('nmin')?.value ?? '', nd: get('nd')?.value ?? '' });
      if (!out || !band) return;
      if (r.ok) {
        out.textContent = formatGrade(r.result.grade);
        band.textContent = `${r.result.band.de} (${r.result.band.tr})`;
        root.classList.remove('is-error');
      } else {
        out.textContent = '';
        band.textContent = HINT[r.error] ?? '';
        root.classList.add('is-error');
      }
    };
    root.querySelectorAll('input[data-ncm]').forEach((i) => i.addEventListener('input', run));
  }
}
