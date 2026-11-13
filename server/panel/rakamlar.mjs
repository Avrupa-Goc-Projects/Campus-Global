// "Değişen rakamlar": the figure watcher's last run (server/watch.mjs) with its "Fiyat listeleri" section for the
// school price lists, and its JSON API (/yonetim/api/v1/rakamlar). Moved unchanged from the old single-file panel.
import { audit, getMeta } from '../db.mjs';
import { LOW_OVERLAP } from '../../scripts/watch/core.mjs';
import { latestRun, markItem, newestRun, previouslyUnreachable, requestRun, runItems } from '../watch.mjs';
import { csrfField, esc, formatTime, formOf, html, json, jsonOf, apiError, layout, redirect } from './ui.mjs';

const READ = ['admin', 'editor', 'viewer'];
const MARK = ['admin', 'editor'];

const TRIGGER_LABEL = { schedule: 'haftalık', manual: 'elle', cli: 'komut satırı' };
const RUN_STATUS_LABEL = { running: 'sürüyor', failed: 'hata verdi', aborted: 'yarıda kaldı' };

const pageLinks = (pages) =>
  pages?.length ? pages.map((p) => `<a href="${esc(p.path)}" target="_blank" rel="noopener">${esc(p.path)}</a>`).join('<br>') : '<span class="muted">sayfada token yok</span>';

const hostOf = (url) => {
  try {
    return new URL(url).host.replace(/^www\./, '');
  } catch {
    return url;
  }
};
/** A source link labelled with its host (the full name is the tooltip), so long names do not stretch the table. */
const sourceLink = (url, name) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" title="${esc(name || url)}">${esc(hostOf(url))}</a>`;

const durationLabel = (ms) => {
  const sec = Math.max(0, Math.round(ms / 1000));
  return sec < 60 ? `${sec} sn` : `${Math.floor(sec / 60)} dk ${sec % 60} sn`;
};

function dueLabel(d) {
  if (d.kind === 'page-review') return `${d.path} sayfasının gözden geçirme tarihi (${d.reviewBy}) geçti`;
  return d.daysLeft < 0 ? `Geçerlilik ${d.validUntil} tarihinde bitti` : `Geçerlilik ${d.validUntil} tarihinde bitiyor (${d.daysLeft} gün)`;
}

function markForms(session, rowIds, fixedLabel = 'Düzeltildi') {
  if (!session) return '';
  const csrf = `<input type="hidden" name="csrf" value="${esc(session.csrf)}">`;
  const rows = rowIds.map((id) => `<input type="hidden" name="satir" value="${esc(id)}">`).join('');
  const form = (action, label, cls) => `<form method="post" action="/yonetim/rakamlar/isaretle/">${csrf}${rows}<input type="hidden" name="islem" value="${action}"><button class="btn small ${cls}">${label}</button></form>`;
  return `<div class="actions">${form('fixed', fixedLabel, '')}${form('ignored', 'Yoksay (bu hafta)', 'ghost')}</div>`;
}

const figureCell = (i) => `<b>${esc(i.label)}</b><div class="muted">${esc(`${i.topic}.${i.key}`)}</div>`;

function changedTable(items, session) {
  return `<table><thead><tr><th>Rakam</th><th>Sitedeki değer</th><th>Kaynaktaki eski cümle ve bugünkü metin</th><th>Sayfalar</th><th>Kaynak</th><th>İşlem</th></tr></thead><tbody>
${items
  .map(
    (i) => `<tr>
<td data-l="Rakam">${figureCell(i)}</td>
<td data-l="Sitedeki değer"><b>${esc(i.value)}</b></td>
<td data-l="Eski cümle / bugünkü metin"><p class="quote">${esc(i.quote)}</p><p class="quote new">${esc(i.excerpt || 'Kaynakta yakın bir metin bulunamadı.')}</p>${i.overlap !== undefined && i.overlap < LOW_OVERLAP ? '<div class="muted">Bu cümlenin kelimelerinin çoğu kaynakta yok: sayfa taşınmış ya da içeriğini script ile yüklüyor olabilir. Tarayıcıda açıp bakın.</div>' : ''}</td>
<td data-l="Sayfalar">${pageLinks(i.pages)}</td>
<td data-l="Kaynak">${sourceLink(i.sourceUrl, i.sourceName)}</td>
<td data-l="İşlem">${markForms(session, [i.id])}</td>
</tr>`,
  )
  .join('\n')}</tbody></table>`;
}

/** The watcher's technical reason in plain Turkish (the original stays as a tooltip). */
export function reasonLabel(reason) {
  const r = String(reason ?? '');
  const http = /^HTTP (\d{3})/.exec(r);
  if (http) {
    const code = Number(http[1]);
    if (code === 401 || code === 403) return `Site isteği reddetti (HTTP ${code}); otomatik isteklere kapalı olabilir`;
    if (code === 404 || code === 410) return `Sayfa artık yok (HTTP ${code}); adres değişmiş olabilir`;
    if (code === 429) return 'Site çok fazla istek dedi (HTTP 429)';
    return `Site hata verdi (HTTP ${code})`;
  }
  if (r.startsWith('too little text')) return 'Sayfa boş geldi: içeriğini script ile yüklüyor ya da istekleri engelliyor';
  if (r.startsWith('network error')) return `Bağlantı kurulamadı${/\(([A-Z_]+)\)/.test(r) ? ` (${/\(([A-Z_]+)\)/.exec(r)[1]})` : ''}`;
  if (r.startsWith('pdftotext failed')) return 'PDF okunamadı (dosya bozuk ya da PDF değil)';
  if (r.startsWith('the PDF address answered with a web page')) return `PDF yerine bir web sayfası geldi${/\("(.+)"\)/.test(r) ? ` ("${/\("(.+)"\)/.exec(r)[1]}")` : ''}; erişim engeli ya da taşınmış dosya olabilir`;
  if (r.startsWith('archive could not be read')) return 'Arşiv dosyası okunamadı';
  if (r.startsWith('download is larger')) return 'Dosya çok büyük';
  return r;
}

function unreachableTable(items, session, before) {
  const groups = new Map();
  for (const i of items) {
    if (!groups.has(i.sourceUrl)) groups.set(i.sourceUrl, []);
    groups.get(i.sourceUrl).push(i);
  }
  return `<table><thead><tr><th>Kaynak</th><th class="w-reason">Neden</th><th>Rakamlar</th><th>Sayfalar</th><th>İşlem</th></tr></thead><tbody>
${[...groups.values()]
  .map((g) => {
    const first = g[0];
    const pages = [...new Map(g.flatMap((i) => i.pages ?? []).map((p) => [p.path, p])).values()];
    const twice = g.some((i) => before.has(i.itemId));
    return `<tr>
<td data-l="Kaynak">${sourceLink(first.sourceUrl, first.sourceName)}</td>
<td data-l="Neden"><span title="${esc(first.reason)}">${esc(reasonLabel(first.reason))}</span>${twice ? '<div class="warn">İkinci kontroldür ulaşılamıyor</div>' : ''}</td>
<td data-l="Rakamlar">${g.map((i) => `${esc(i.label)}: <b>${esc(i.value)}</b>`).join('<br>')}</td>
<td data-l="Sayfalar">${pageLinks(pages)}</td>
<td data-l="İşlem">${markForms(session, g.map((i) => i.id))}</td>
</tr>`;
  })
  .join('\n')}</tbody></table>`;
}

/** Sources a person checks by hand: one row per source with the reason, never in the e-mail. */
function manualTable(items) {
  const groups = new Map();
  for (const i of items) {
    if (!groups.has(i.sourceUrl)) groups.set(i.sourceUrl, []);
    groups.get(i.sourceUrl).push(i);
  }
  return `<table><thead><tr><th>Kaynak</th><th class="w-reason">Neden</th><th>Rakamlar</th><th>Sayfalar</th></tr></thead><tbody>
${[...groups.values()]
  .map((g) => {
    const pages = [...new Map(g.flatMap((i) => i.pages ?? []).map((p) => [p.path, p])).values()];
    return `<tr>
<td data-l="Kaynak">${sourceLink(g[0].sourceUrl, g[0].sourceName)}</td>
<td data-l="Neden">${esc(g[0].reason)}</td>
<td data-l="Rakamlar">${g.map((i) => `${esc(i.label)}: <b>${esc(i.value)}</b>`).join('<br>')}</td>
<td data-l="Sayfalar">${pageLinks(pages)}</td>
</tr>`;
  })
  .join('\n')}</tbody></table>`;
}

function dueTable(items, session) {
  return `<table><thead><tr><th>Rakam</th><th>Değer</th><th>Neden</th><th>Sayfalar</th><th>Kaynak</th><th>İşlem</th></tr></thead><tbody>
${items
  .map(
    (i) => `<tr>
<td data-l="Rakam">${figureCell(i)}</td>
<td data-l="Değer"><b>${esc(i.value)}</b></td>
<td data-l="Neden">${i.due.map((d) => esc(dueLabel(d))).join('<br>')}</td>
<td data-l="Sayfalar">${pageLinks(i.pages)}</td>
<td data-l="Kaynak">${sourceLink(i.sourceUrl, i.sourceName)}</td>
<td data-l="İşlem">${markForms(session, [i.id])}</td>
</tr>`,
  )
  .join('\n')}</tbody></table>`;
}

function priceTable(items, session) {
  return `<table><thead><tr><th>Okul</th><th>Geçerlilik</th><th>Fiyat sayfası</th><th>Sayfa</th><th>İşlem</th></tr></thead><tbody>
${items
  .map(
    (p) => `<tr>
<td data-l="Okul"><b>${esc(p.label)}</b><div class="muted">${esc(p.campus)}</div></td>
<td data-l="Geçerlilik"><span class="pill price">${p.expired ? `${esc(p.validUntil)} tarihinde bitti` : `${esc(p.validUntil)} tarihinde bitiyor (${p.daysLeft} gün)`}</span></td>
<td data-l="Fiyat sayfası">${sourceLink(p.pricesUrl, 'Okulun fiyat sayfası')}<div class="${p.answers?.ok ? 'muted' : 'warn'}">${p.answers?.ok ? 'Açılıyor (200)' : `Açılmıyor: ${esc(p.answers?.error ?? 'bilinmiyor')}`}</div></td>
<td data-l="Sayfa">${pageLinks(p.pages)}</td>
<td data-l="İşlem">${markForms(session, [p.id])}</td>
</tr>`,
  )
  .join('\n')}</tbody></table>`;
}

// ---- "Fiyat listeleri" (price-list watcher, scripts/watch/prices.mjs) ------------------------------------------------

const LIST_STATUS = {
  'prices-missing': ['Tutar bulunamadı', 'changed'],
  'new-year': ['Yeni yıl listesi', 'due'],
  'page-changed': ['Sayfa değişti', ''],
  unreadable: ['Okunamadı', ''],
  manual: ['Elle kontrol', ''],
};
const LIST_ORDER = ['prices-missing', 'new-year', 'page-changed'];

/** "1.500 GBP", "27,50 USD" */
export const moneyLabel = (amount, currency) =>
  `${Number(amount).toLocaleString('tr-TR', { minimumFractionDigits: Number.isInteger(Number(amount)) ? 0 : 2, maximumFractionDigits: 2 })} ${currency ?? ''}`.trim();

const amountList = (list) => (list?.length ? list.map((a) => esc(a)).join(', ') : '-');

function listDetail(i) {
  if (i.status === 'prices-missing') {
    const rows = i.missing.slice(0, 15).map((a) => `<b>${esc(moneyLabel(a.amount, i.currency))}</b> <span class="muted">${esc(a.label)}</span>`);
    if (i.missing.length > 15) rows.push(`<span class="muted">ve ${i.missing.length - 15} tutar daha</span>`);
    return `<div class="muted">Bizim tablodaki ${i.amountsChecked} tutardan ${i.missing.length} tanesi okulun listesinde yok:</div>${rows.join('<br>')}`;
  }
  if (i.status === 'new-year') {
    const y = i.newYear;
    return `<div>Bizde <b>${esc(i.priceYear)}</b>, okulun sayfasında <b>${esc(y.year)}</b>:</div><p class="quote new">${esc(y.snippet)}</p>${y.link ? `<div>${sourceLink(y.link, 'Yeni liste')}</div>` : ''}`;
  }
  if (i.status === 'page-changed') {
    return (i.changes ?? [])
      .map(
        (c) => `<div class="muted">${sourceLink(c.url, 'Değişen kaynak')}: metin değişti, tutarlarımızın hepsi hâlâ listede.</div>
<div>Eklenen: ${amountList(c.added)}${c.addedCount > c.added.length ? ` (+${c.addedCount - c.added.length})` : ''}</div>
<div>Çıkan: ${amountList(c.removed)}${c.removedCount > c.removed.length ? ` (+${c.removedCount - c.removed.length})` : ''}</div>`,
      )
      .join('');
  }
  return esc(reasonLabel(i.reason));
}

function priceListTable(items, session) {
  return `<table><thead><tr><th>Kampüs</th><th>Durum</th><th class="w-reason">Ayrıntı</th><th>Okulun listesi</th><th>İşlem</th></tr></thead><tbody>
${items
  .map((i) => {
    const [label, cls] = LIST_STATUS[i.status] ?? [i.status, ''];
    const own = (i.sources ?? []).map((x) => x.url).filter((u) => u !== i.pricesUrl);
    return `<tr>
<td data-l="Kampüs"><b>${esc(i.label)}</b><div class="muted">${esc(i.campus)}</div>${pageLinks(i.pages)}</td>
<td data-l="Durum"><span class="pill ${cls}">${esc(label)}</span></td>
<td data-l="Ayrıntı">${listDetail(i)}</td>
<td data-l="Okulun listesi">${sourceLink(i.pricesUrl, 'Okulun fiyat listesi')}${own.map((u) => `<br>${sourceLink(u, 'Okulun ek sayfası')} <span class="muted">(ek sayfa)</span>`).join('')}<div class="muted">Son okuma: ${esc(i.pricesChecked ?? '-')}</div></td>
<td data-l="İşlem">${markForms(session, [i.id], 'Güncellendi')}</td>
</tr>`;
  })
  .join('\n')}</tbody></table>`;
}

function quietListTable(items) {
  return `<table><thead><tr><th>Kampüs</th><th>Durum</th><th class="w-reason">Neden</th><th>Okulun listesi</th></tr></thead><tbody>
${items
  .map(
    (i) => `<tr>
<td data-l="Kampüs"><b>${esc(i.label)}</b><div class="muted">${esc(i.campus)}</div>${pageLinks(i.pages)}</td>
<td data-l="Durum"><span class="pill">${esc(LIST_STATUS[i.status]?.[0] ?? i.status)}</span></td>
<td data-l="Neden">${i.status === 'manual' ? esc(i.reason) : `<span title="${esc(i.reason)}">${esc(reasonLabel(i.reason))}</span>`}</td>
<td data-l="Okulun listesi">${sourceLink(i.pricesUrl, 'Okulun fiyat listesi')}</td>
</tr>`,
  )
  .join('\n')}</tbody></table>`;
}

/** The "Fiyat listeleri" section of the figures screen: lists that need a person, then the quiet ones collapsed. */
function priceListsSection(items, counts, session) {
  const open = items.filter((i) => i.kind === 'pricelist' && !i.handled && LIST_ORDER.includes(i.status)).sort((a, b) => LIST_ORDER.indexOf(a.status) - LIST_ORDER.indexOf(b.status) || a.campus.localeCompare(b.campus));
  const quiet = items.filter((i) => i.kind === 'pricelist' && (i.status === 'unreadable' || i.status === 'manual'));
  const c = counts?.priceLists;
  return `<h2 id="fiyat-listeleri">Fiyat listeleri (${open.length})</h2>
${c ? `<div class="health"><span>Kampüs: <b>${c.total}</b>, tutar: <b>${c.amounts}</b></span><span>Tamam: <b>${c.ok}</b></span><span>Tutar bulunamadı: <b class="${c['prices-missing'] ? 'warn' : ''}">${c['prices-missing']}</b></span><span>Yeni yıl listesi: <b class="${c['new-year'] ? 'warn' : ''}">${c['new-year']}</b></span><span>Sayfa değişti: <b>${c['page-changed']}</b></span><span>Okunamadı: <b>${c.unreadable}</b></span><span>Elle kontrol: <b>${c.manual}</b></span></div>` : ''}
<p class="muted">Her tutarımız (hafta aralığına göre ders ücreti, ücretler, konaklama) okulun kendi listesinde aranır; model kullanılmaz. Fiyatı bir kişi günceller, yeni yayın çıkar, sonra burada "Güncellendi" der. "Tutar bulunamadı" ve "Yeni yıl listesi" e-posta gönderir; "Sayfa değişti" yalnız bilgidir.</p>
${open.length ? priceListTable(open, session) : `<div class="card">${c ? 'Bakılması gereken fiyat listesi yok.' : 'Bu kontrolde fiyat listeleri denetlenmedi.'}</div>`}
${quiet.length ? `<details><summary>Okunamayan ve elle kontrol edilen fiyat listeleri (${quiet.length})</summary><p class="muted">Bu listeler otomatik okunamıyor ya da bir kişi elle bakıyor; e-posta göndermez. Ara sıra okulun listesini tarayıcıda açıp tutarları karşılaştırın.</p>${quietListTable(quiet)}</details>` : ''}`;
}

const WATCH_MESSAGES = {
  isaret: 'İşaretlendi.',
  sirada: 'Kontrol sıraya alındı. Birkaç dakika içinde başlar; bitince bu sayfayı yenileyin.',
  suruyor: 'Bir kontrol zaten sürüyor.',
  bekliyor: 'Bir kontrol zaten sırada.',
};

function figuresPage(ctx, request) {
  // A viewer sees the lists without the mark and run buttons.
  const session = MARK.includes(ctx.user?.role) ? ctx.session : null;
  const { db, config } = ctx;
  const tz = config.jobs.timeZone;
  const url = new URL(request.url);
  const m = url.searchParams.get('m') ?? '';
  const retry = url.searchParams.get('sonra') ?? '';
  const msg = m === 'erken' && /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(retry) ? `Elle kontrol saatte bir yapılabilir. Bir sonraki: ${formatTime(retry, tz)}.` : (WATCH_MESSAGES[m] ?? '');
  const csrf = csrfField(ctx.session);
  const run = latestRun(db);
  const newest = newestRun(db);
  const nextAt = getMeta(db, 'watch_next_at');
  const queued = getMeta(db, 'watch_requested_at');
  const off = !config.watch.enabled || !config.jobs.enabled;

  const notices = [];
  if (off) notices.push('Haftalık kontrol kapalı (WATCH_ENABLED veya JOBS_ENABLED). Elle kontrol de çalışmaz.');
  if (newest && newest.status !== 'done') {
    notices.push(newest.status === 'running' ? `Bir kontrol sürüyor (başlangıç ${formatTime(newest.started_at, tz)}).` : `Son kontrol ${RUN_STATUS_LABEL[newest.status] ?? newest.status}: ${newest.error ?? ''}`);
  }
  if (queued && !(newest && newest.status === 'running')) notices.push('Bir kontrol sırada.');

  let body = `<h1>Değişen rakamlar</h1>
${msg ? `<p class="msg ok">${esc(msg)}</p>` : ''}
${notices.map((n) => `<p class="msg">${esc(n)}</p>`).join('')}`;

  if (!run) {
    body += `<div class="card">Henüz tamamlanmış bir kontrol yok.${nextAt && !off ? ` İlk haftalık kontrol: <b>${esc(formatTime(nextAt, tz))}</b>.` : ''}</div>`;
  }
  const c = run?.counts;
  if (run && c) {
    body += `<div class="health">
<span>Son kontrol: <b>${esc(formatTime(run.started_at, tz))}</b> (${esc(TRIGGER_LABEL[run.trigger] ?? run.trigger)}, ${esc(durationLabel(Date.parse(run.finished_at) - Date.parse(run.started_at)))})</span>
<span>Değişmiş: <b class="${c.changed ? 'warn' : ''}">${c.changed}</b></span>
<span>Ulaşılamadı: <b>${c.unreachable}</b></span>
<span>Süresi dolan veya yaklaşan: <b>${c.due}</b></span>
<span>Elle kontrol: <b>${c.manual ?? 0}</b> rakam${c.manualSources ? `, ${c.manualSources} kaynak` : ''}</span>
<span>Biten fiyat listesi: <b>${c.prices}</b></span>
${c.priceLists ? `<span>Fiyat listesi uyarısı: <b class="${c.priceLists['prices-missing'] + c.priceLists['new-year'] ? 'warn' : ''}">${c.priceLists['prices-missing'] + c.priceLists['new-year']}</b> (<a href="#fiyat-listeleri">ayrıntı</a>)</span>` : ''}
<span>Sorunsuz: <b>${c.ok}</b> / ${c.total} rakam, ${c.sources} kaynak</span>
${nextAt && !off ? `<span>Sonraki haftalık kontrol: <b>${esc(formatTime(nextAt, tz))}</b></span>` : ''}
</div>`;
  }
  if (!off && session) body += `<form method="post" action="/yonetim/rakamlar/simdi-kontrol/" style="margin:-.25rem 0 1rem">${csrf}<button class="btn small">Şimdi kontrol et</button> <span class="muted">Ücretsizdir, model kullanmaz; saatte bir yapılabilir.</span></form>`;
  body += `<p class="muted">Site kendiliğinden değişmez. Bir rakam değiştiyse bir kişi resmî kaynağı açıp doğrular, rakamı düzeltir ve yeni yayın çıkar; sonra burada "Düzeltildi" der. Ayrıntılar: README-KURULUM.md, "Rakam bekçisi".</p>`;

  if (run) {
    const items = runItems(db, run.id);
    const open = items.filter((i) => !i.handled);
    const before = previouslyUnreachable(db, run.id);
    const changed = open.filter((i) => i.status === 'changed');
    const unreachable = open.filter((i) => i.status === 'unreachable' && !i.noPdfReader);
    const noPdf = open.filter((i) => i.status === 'unreachable' && i.noPdfReader);
    const due = open.filter((i) => i.status === 'due');
    const prices = open.filter((i) => i.status === 'price');
    const manual = items.filter((i) => i.kind === 'fact' && i.status === 'manual');
    body += `<h2>Kaynakta değişmiş görünen rakamlar (${changed.length})</h2>
${changed.length ? changedTable(changed, session) : '<div class="card">Değişmiş görünen rakam yok.</div>'}
<h2>Kaynağına ulaşılamayan rakamlar (${unreachable.length})</h2>
${unreachable.length ? unreachableTable(unreachable, session, before) : '<div class="card">Ulaşılamayan kaynak yok.</div>'}
${noPdf.length ? `<p class="muted">${noPdf.length} rakamın kaynağı PDF ve bu sunucuda PDF okuyucu (pdftotext) yok; bu rakamlar burada kontrol edilemedi. Bilgisayarınızda <code>npm run watch</code> ile kontrol edebilirsiniz.</p>` : ''}
<h2>Süresi dolan veya yaklaşan rakamlar (${due.length})</h2>
${due.length ? dueTable(due, session) : '<div class="card">Süresi dolan veya 30 gün içinde dolacak rakam yok.</div>'}
<h2>Biten veya 45 gün içinde bitecek fiyat listeleri (${prices.length})</h2>
${prices.length ? priceTable(prices, session) : '<div class="card">Bitmek üzere olan fiyat listesi yok.</div>'}
${priceListsSection(items, run.counts, session)}
${manual.length ? `<details><summary>Elle kontrol edilecek kaynaklar (${new Set(manual.map((i) => i.sourceUrl)).size} kaynak, ${manual.length} rakam)</summary><p class="muted">Bu kaynaklar otomatik okunamıyor (site engelliyor ya da içeriği script ile yüklüyor). Değişmiş ya da ulaşılamadı sayılmaz, e-posta göndermez; ara sıra tarayıcıda açıp rakamı karşılaştırın.</p>${manualTable(manual)}</details>` : ''}`;
    const handled = items.filter((i) => i.handled);
    if (handled.length) {
      body += `<details><summary>İşaretlenenler (${handled.length})</summary><div class="card" style="margin-top:.5rem">${handled
        .map((i) => `${esc(i.label)}: ${i.handled === 'fixed' ? 'düzeltildi' : `${esc(formatTime(i.handledUntil, tz))} tarihine kadar yok sayıldı`}`)
        .join('<br>')}</div></details>`;
    }
  }
  return html(200, layout(ctx, 'Değişen rakamlar', body, { current: '/yonetim/rakamlar/' }));
}

export default {
  id: 'rakamlar',
  nav: [{ href: '/yonetim/rakamlar/', label: 'Değişen rakamlar', roles: READ }],
  routes: [
    { method: 'GET', path: /^\/yonetim\/rakamlar\/?$/, roles: READ, handler: (ctx, req) => figuresPage(ctx, req) },
    {
      method: 'POST',
      path: '/yonetim/rakamlar/isaretle/',
      roles: MARK,
      handler(ctx, req) {
        const form = formOf(req);
        const action = form.get('islem') ?? '';
        const rows = form.getAll('satir').map((v) => Number.parseInt(v, 10)).filter((n) => Number.isInteger(n) && n > 0).slice(0, 500);
        if (['fixed', 'ignored'].includes(action)) for (const id of rows) markItem(ctx.db, id, action, ctx.now?.() ?? new Date());
        audit(ctx.db, 'watch_mark', JSON.stringify({ action, rows: rows.length }));
        return redirect('/yonetim/rakamlar/?m=isaret');
      },
    },
    {
      method: 'POST',
      path: '/yonetim/rakamlar/simdi-kontrol/',
      roles: MARK,
      handler(ctx) {
        // Only queues: the job timer starts the run, never this request.
        const r = requestRun(ctx.db, ctx.now?.() ?? new Date());
        if (r.ok) return redirect('/yonetim/rakamlar/?m=sirada');
        if (r.reason === 'recent') return redirect(`/yonetim/rakamlar/?m=erken&sonra=${encodeURIComponent(r.retryAt)}`);
        return redirect(`/yonetim/rakamlar/?m=${r.reason === 'running' ? 'suruyor' : 'bekliyor'}`);
      },
    },
    // ---- API ----
    {
      method: 'GET',
      path: '/yonetim/api/v1/rakamlar',
      roles: READ,
      handler(ctx) {
        const { db } = ctx;
        const run = latestRun(db);
        const newest = newestRun(db);
        return json(200, {
          ok: true,
          run: run ? { id: run.id, trigger: run.trigger, status: run.status, startedAt: run.started_at, finishedAt: run.finished_at, counts: run.counts } : null,
          newest: newest ? { id: newest.id, status: newest.status, startedAt: newest.started_at, error: newest.error ?? null } : null,
          nextAt: getMeta(db, 'watch_next_at'),
          requestedAt: getMeta(db, 'watch_requested_at'),
          // The stored watcher data of each item plus its row id (for marking) and its mark.
          items: run ? runItems(db, run.id) : [],
        });
      },
    },
    {
      method: 'POST',
      path: '/yonetim/api/v1/rakamlar/isaretle',
      roles: MARK,
      handler(ctx, req) {
        const body = jsonOf(req) ?? {};
        if (!['fixed', 'ignored'].includes(body.action)) return apiError(400, 'bad_action', 'action: fixed or ignored');
        const rows = (Array.isArray(body.rows) ? body.rows : []).map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 500);
        for (const id of rows) markItem(ctx.db, id, body.action, ctx.now?.() ?? new Date());
        audit(ctx.db, 'watch_mark', JSON.stringify({ action: body.action, rows: rows.length }));
        return json(200, { ok: true, rows: rows.length });
      },
    },
    {
      method: 'POST',
      path: '/yonetim/api/v1/rakamlar/simdi-kontrol',
      roles: MARK,
      handler(ctx) {
        const r = requestRun(ctx.db, ctx.now?.() ?? new Date());
        return r.ok ? json(202, { ok: true, queued: true }) : json(409, { ok: false, error: r.reason, ...(r.retryAt ? { retryAt: r.retryAt } : {}) });
      },
    },
  ],
};
