// Markup of the NC calculator result as pure string functions (tool-nc-hesaplama.astro renders the
// first state, src/scripts/nc-calc.ts every later one). Same building blocks as the price calculator:
// the result sits in a `.note-card`, helper classes `.tool-*` live in ToolShell.astro.
import { esc } from './html';
import { formatGrade, formatNumber, type NcErrorCode, type NcOutcome } from './nc-math';

export type NcFieldKey = 'nmax' | 'nmin' | 'nd';

/** Next step under a result: the YKS robot (R123, always built, no data gaps). */
export const ROBOT_PATH = '/araclar/yks-ile-almanya-tercih-robotu/';

export const FIELD_LABEL: Record<NcFieldKey, string> = {
  nmax: 'En yüksek not (Nmax)',
  nmin: 'Geçme notu (Nmin)',
  nd: 'Senin notun (Nd)',
};

/** Turkish message for an input problem, shown under the field. */
export function errorText(code: NcErrorCode, field?: NcFieldKey): string {
  switch (code) {
    case 'missing':
      return 'Bu alan boş.';
    case 'invalid':
      return 'Sayı yaz, örneğin 85 ya da 3,5.';
    case 'same-ends':
      return 'En yüksek not ile geçme notu aynı olamaz.';
    case 'out-of-range':
      return field === 'nd' ? 'Notun, geçme notu ile en yüksek not arasında olmalı.' : 'Değerleri kontrol et.';
  }
}

/** Message under the field that failed, or an empty string. Empty fields stay quiet until the result needs them. */
export function fieldError(outcome: NcOutcome, field: NcFieldKey): string {
  if (outcome.ok || outcome.field !== field) return '';
  return errorText(outcome.error, field);
}

/** Result block shown before any personal data is asked. */
export function resultHtml(outcome: NcOutcome, fields: { nmax: string; nmin: string; nd: string }, touched: boolean): string {
  if (!outcome.ok) {
    const waiting = !touched || outcome.error === 'missing';
    return (
      `<div class="note-card">${waiting ? '<span class="illu-bg tool-wait-illu" aria-hidden="true"><img src="/illu/tip-teal.svg" alt="" width="320" height="240" loading="lazy"></span>' : ''}<h3 class="h3">${waiting ? 'Üç notu gir, sonuç burada görünsün' : 'Sonuç hesaplanamadı'}</h3>` +
      `<p class="mt-2 text-[0.98rem] text-ink-700">${
        waiting
          ? 'En yüksek notu, geçme notunu ve kendi not ortalamanı yaz.'
          : esc(errorText(outcome.error, outcome.field))
      }</p></div>`
    );
  }
  const { raw, grade, band } = outcome.result;
  const nmax = Number(fields.nmax.trim().replace(',', '.'));
  const nmin = Number(fields.nmin.trim().replace(',', '.'));
  const nd = Number(fields.nd.trim().replace(',', '.'));
  const lines =
    `<div><dt>Formül</dt><dd>1 + 3 × (${esc(formatNumber(nmax))} − ${esc(formatNumber(nd))}) / (${esc(formatNumber(nmax))} − ${esc(formatNumber(nmin))})</dd></div>` +
    `<div><dt>Ham sonuç</dt><dd>${esc(formatGrade(raw, 3))}</dd></div>` +
    `<div><dt>Virgülden sonra tek basamak (yuvarlanmaz)</dt><dd>${esc(formatGrade(grade))}</dd></div>`;
  return (
    `<div class="note-card tool-total"><p class="micro">Tahmini Alman notu</p>` +
    `<p class="tool-total-num" data-rough="circle" data-nc-grade>${esc(formatGrade(grade))}</p>` +
    `<p class="micro">${esc(band.de)} (${esc(band.tr)}) bandında. Alman sisteminde 1,0 en iyi, 4,0 geçme sınırıdır.</p>` +
    `<dl class="tool-lines">${lines}</dl>` +
    `<div class="tool-meta"><p>Bu bir ön hesaptır. Resmî dönüşümü başvurduğun üniversite ya da uni-assist, belgendeki üst ve alt eşik değerleriyle yapar.</p>` +
    `<p>Sonuç kabul anlamına gelmez; NC sınırları her dönem değişir.</p></div>` +
    `<p class="mt-4"><a class="btn btn-soft btn-sm" href="${ROBOT_PATH}" data-nc-next>Bu notla hangi bölümlere başvurabilirsin? Tercih robotunu aç</a></p></div>`
  );
}
