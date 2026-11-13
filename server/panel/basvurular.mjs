// "Başvurular": leads list (filter, mark handled or customer, CSV export, delete by phone) with a health line on
// top, and its JSON API (/yonetim/api/v1/basvurular). Moved unchanged from the old single-file panel.
import { statfsSync, statSync } from 'node:fs';
import { nationalPhone } from '../../src/lib/lead/validate.ts';
import { audit, countByPhone, deleteByPhone, getMeta, LEAD_STATUSES, lastLeadAt, leadCounts, listLeads, outboxCounts, setStatus } from '../db.mjs';
import { maskPhone } from '../mail.mjs';
import { retryFailed } from '../outbox.mjs';
import { csrfField, esc, formatBytes, formatTime, formOf, html, json, jsonOf, apiError, layout, option, PANEL_HEADERS, redirect } from './ui.mjs';

const STATUS_LABEL = { new: 'Yeni', handled: 'İlgilenildi', customer: 'Müşteri' };
const FORM_LABEL = {
  lead: 'Danışmanlık',
  soru: 'Soru',
  calc: 'Hesaplama',
  eligibility: 'Uygunluk',
  office: 'Ofis randevusu',
  'yks-robot': 'YKS robotu',
};
// Leads are personal data: admin only until the roles of Agent C say otherwise.
const ROLES = ['admin'];

/** UTC instant of local midnight of `day` (YYYY-MM-DD) in `timeZone`. */
export function localMidnightUtc(day, timeZone) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day ?? '')) return null;
  const guess = new Date(`${day}T00:00:00Z`);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(guess)
      .map((p) => [p.type, p.value]),
  );
  const asLocal = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute));
  return new Date(guess.getTime() - (asLocal - guess.getTime()));
}

/** `+905321234567` as staff write it: `0532 123 45 67`. */
export const nationalFormat = (e164) => String(e164 ?? '').replace(/^\+90(\d{3})(\d{3})(\d{2})(\d{2})$/, '0$1 $2 $3 $4');

/** Health facts shared by the panel line and /api/health. */
export function healthFacts(db, config) {
  let diskFree = null;
  try {
    const s = statfsSync(config.dataDir);
    diskFree = s.bavail * s.bsize;
  } catch {
    /* unsupported file system */
  }
  let dbBytes = null;
  try {
    dbBytes = statSync(config.dbFile).size;
  } catch {
    /* :memory: */
  }
  return { lastLeadAt: lastLeadAt(db), outbox: outboxCounts(db), leads: leadCounts(db), diskFree, dbBytes, backupLast: getMeta(db, 'backup_last') };
}

function filtersFrom(url) {
  const p = url.searchParams;
  return {
    status: LEAD_STATUSES.includes(p.get('durum') ?? '') ? p.get('durum') : '',
    form: Object.hasOwn(FORM_LABEL, p.get('form') ?? '') ? p.get('form') : '',
    q: (p.get('q') ?? '').trim().slice(0, 80),
    from: /^\d{4}-\d{2}-\d{2}$/.test(p.get('baslangic') ?? '') ? p.get('baslangic') : '',
    to: /^\d{4}-\d{2}-\d{2}$/.test(p.get('bitis') ?? '') ? p.get('bitis') : '',
    page: Math.max(1, Number.parseInt(p.get('sayfa') ?? '1', 10) || 1),
  };
}

function dbFilter(f, timeZone) {
  const next = (day) => {
    const d = new Date(`${day}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString().slice(0, 10);
  };
  return {
    status: f.status || undefined,
    form: f.form || undefined,
    q: f.q || undefined,
    fromIso: f.from ? localMidnightUtc(f.from, timeZone)?.toISOString() : undefined,
    toIso: f.to ? localMidnightUtc(next(f.to), timeZone)?.toISOString() : undefined,
  };
}

function queryString(f, extra = {}) {
  const p = new URLSearchParams();
  if (f.status) p.set('durum', f.status);
  if (f.form) p.set('form', f.form);
  if (f.q) p.set('q', f.q);
  if (f.from) p.set('baslangic', f.from);
  if (f.to) p.set('bitis', f.to);
  for (const [k, v] of Object.entries(extra)) p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : '';
}

function healthLine(facts, config) {
  const tz = config.jobs.timeZone;
  const failed = facts.outbox.failed;
  const pending = facts.outbox.pending;
  const lowDisk = facts.diskFree !== null && facts.diskFree < config.jobs.minFreeDiskMb * 1e6;
  return `<div class="health">
<span>Son başvuru: <b>${esc(formatTime(facts.lastLeadAt, tz))}</b></span>
<span>İletim kuyruğu: <b>${pending}</b> bekliyor, <b class="${failed ? 'warn' : ''}">${failed}</b> başarısız</span>
<span>Disk: <b class="${lowDisk ? 'warn' : ''}">${facts.diskFree === null ? '-' : `${formatBytes(facts.diskFree)} boş`}</b></span>
<span>Son yedek: <b class="${config.jobs.backupPublicKeyFile && !facts.backupLast ? 'warn' : ''}">${esc(config.jobs.backupPublicKeyFile ? formatTime(facts.backupLast, tz) : 'kapalı')}</b></span>
<span>Kayıtlar: <b>${facts.leads.new}</b> yeni, <b>${facts.leads.handled}</b> ilgilenildi, <b>${facts.leads.customer}</b> müşteri</span>
</div>`;
}

function leadRow(row, session, f, tz) {
  const csrf = csrfField(session);
  const back = `<input type="hidden" name="geri" value="${esc(queryString(f, f.page > 1 ? { sayfa: f.page } : {}))}">`;
  const action = (status, label, cls = 'ghost') =>
    row.status === status || row.anonymised_at
      ? ''
      : `<form method="post" action="/yonetim/basvurular/durum/">${csrf}${back}<input type="hidden" name="lead_id" value="${esc(row.lead_id)}"><input type="hidden" name="durum" value="${status}"><button class="btn small ${cls}">${label}</button></form>`;
  const extra = [
    row.who ? (row.who === 'parent' ? 'Veli' : 'Öğrenci') : '',
    row.office ? `Ofis: ${row.office}` : '',
    row.preferred_day ? `Gün: ${row.preferred_day}` : '',
  ].filter(Boolean);
  const calc = row.calc_json ? `<details><summary class="muted">Hesaplama verisi</summary><pre>${esc(JSON.stringify(JSON.parse(row.calc_json), null, 1))}</pre></details>` : '';
  const phone = row.phone ? `<a href="tel:${esc(row.phone)}">${esc(nationalFormat(row.phone))}</a>` : '<span class="muted">anonim</span>';
  return `<tr>
<td data-l="Tarih">${esc(formatTime(row.received_at, tz))}<div class="muted">${esc(row.lead_id)}</div></td>
<td data-l="Ad soyad">${esc(row.name ?? 'anonim')}${extra.length ? `<div class="muted">${esc(extra.join(' · '))}</div>` : ''}</td>
<td data-l="Telefon">${phone}</td>
<td data-l="Form">${esc(FORM_LABEL[row.form] ?? row.form)}<div class="muted">${esc([row.program, row.country].filter(Boolean).join(' · '))}</div></td>
<td data-l="Sayfa"><a href="${esc(row.page_path ?? '/')}" target="_blank" rel="noopener">${esc(row.page_path ?? '/')}</a><div class="muted">${esc(row.placement === 'unknown' ? '' : (row.placement ?? ''))}</div>${calc}</td>
<td data-l="Durum"><span class="pill ${esc(row.status)}">${esc(STATUS_LABEL[row.status] ?? row.status)}</span>${row.forwarded_at ? '' : '<div class="muted">iletim bekliyor</div>'}</td>
<td data-l="İşlem"><div class="actions">${action('handled', 'İlgilenildi')}${action('customer', 'Müşteri')}${action('new', 'Yeniye al')}</div></td>
</tr>`;
}

function leadsPage(ctx, request, message = '') {
  const { db, config, session } = ctx;
  const url = new URL(request.url);
  const f = filtersFrom(url);
  const tz = config.jobs.timeZone;
  const size = config.panel.pageSize;
  const { total, rows } = listLeads(db, dbFilter(f, tz), { limit: size, offset: (f.page - 1) * size });
  const facts = healthFacts(db, config);
  const pages = Math.max(1, Math.ceil(total / size));
  const msg = message || (url.searchParams.get('m') ? { durum: 'Durum güncellendi.', yeniden: 'Başarısız iletimler yeniden kuyruğa alındı.' }[url.searchParams.get('m')] ?? '' : '');
  const csrf = csrfField(session);
  const body = `<h1>Başvurular</h1>
${msg ? `<p class="msg ok">${esc(msg)}</p>` : ''}
${healthLine(facts, config)}
${facts.outbox.failed ? `<form method="post" action="/yonetim/kuyruk/yeniden-dene/" style="margin:-.5rem 0 1rem">${csrf}<button class="btn small danger">Başarısız iletimleri yeniden dene</button></form>` : ''}
<form class="filters" method="get" action="/yonetim/basvurular/">
<label>Durum<select name="durum">${option('', 'Hepsi', f.status)}${LEAD_STATUSES.map((s) => option(s, STATUS_LABEL[s], f.status)).join('')}</select></label>
<label>Form<select name="form">${option('', 'Hepsi', f.form)}${Object.entries(FORM_LABEL).map(([k, v]) => option(k, v, f.form)).join('')}</select></label>
<label>Ad, telefon veya kayıt no<input name="q" value="${esc(f.q)}" placeholder="Ayşe veya 0532..."></label>
<label>Başlangıç<input type="date" name="baslangic" value="${esc(f.from)}"></label>
<label>Bitiş<input type="date" name="bitis" value="${esc(f.to)}"></label>
<button class="btn">Filtrele</button>
<a class="btn ghost" href="/yonetim/basvurular.csv${esc(queryString(f))}">CSV indir</a>
</form>
<p class="muted">${total} kayıt${pages > 1 ? `, sayfa ${f.page} / ${pages}` : ''}</p>
${
  rows.length
    ? `<table><thead><tr><th>Tarih</th><th>Ad soyad</th><th>Telefon</th><th>Form</th><th>Sayfa</th><th>Durum</th><th>İşlem</th></tr></thead><tbody>
${rows.map((r) => leadRow(r, session, f, tz)).join('\n')}</tbody></table>`
    : '<div class="card">Bu filtreye uyan başvuru yok.</div>'
}
${
  pages > 1
    ? `<div class="pager">${f.page > 1 ? `<a class="btn ghost small" href="/yonetim/basvurular/${esc(queryString(f, { sayfa: f.page - 1 }))}">Önceki</a>` : ''}${f.page < pages ? `<a class="btn ghost small" href="/yonetim/basvurular/${esc(queryString(f, { sayfa: f.page + 1 }))}">Sonraki</a>` : ''}</div>`
    : ''
}
<details><summary>Telefon numarasına göre sil (KVKK silme talebi)</summary>
<div class="card" style="margin-top:.5rem"><p>Kişi verilerinin silinmesini isterse numarasını yazın. Önce kaç kayıt silineceği gösterilir, onaydan sonra kayıtlar kalıcı olarak silinir.</p>
<form method="post" action="/yonetim/telefonla-sil/">${csrf}<label>Telefon<input name="telefon" inputmode="tel" required placeholder="0532 123 45 67"></label><p><button class="btn ghost">Kayıtları bul</button></p></form></div></details>`;
  return html(200, layout(ctx, 'Başvurular', body, { current: '/yonetim/basvurular/' }));
}

const CSV_COLUMNS = [
  ['Kayıt no', 'lead_id'],
  ['Tarih', 'received_at'],
  ['Ad soyad', 'name'],
  ['Telefon', 'phone'],
  ['Form', 'form'],
  ['Kimin için', 'who'],
  ['Program', 'program'],
  ['Ülke', 'country'],
  ['Ofis', 'office'],
  ['Tercih edilen gün', 'preferred_day'],
  ['Sayfa', 'page_path'],
  ['Bölüm', 'placement'],
  ['Durum', 'status'],
  ['KVKK metin sürümü', 'consent_version'],
  ['Onay zamanı', 'consent_at'],
  ['İletildi', 'forwarded_at'],
  ['Hesaplama', 'calc_json'],
];

/** One CSV cell; `;` separated for Turkish Excel, with formula-looking values neutralised. */
export function csvCell(value) {
  let s = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function csvExport(ctx, request) {
  const { db, config } = ctx;
  const f = filtersFrom(new URL(request.url));
  const { rows } = listLeads(db, dbFilter(f, config.jobs.timeZone), { limit: 100_000, offset: 0 });
  const tz = config.jobs.timeZone;
  const lines = [CSV_COLUMNS.map(([h]) => csvCell(h)).join(';')];
  for (const r of rows) {
    lines.push(
      CSV_COLUMNS.map(([, k]) => {
        if (k === 'received_at' || k === 'consent_at' || k === 'forwarded_at') return csvCell(r[k] ? formatTime(r[k], tz) : '');
        if (k === 'status') return csvCell(STATUS_LABEL[r.status] ?? r.status);
        if (k === 'who') return csvCell(r.who === 'parent' ? 'Veli' : r.who === 'student' ? 'Öğrenci' : '');
        if (k === 'phone') return csvCell(nationalFormat(r.phone));
        return csvCell(r[k]);
      }).join(';'),
    );
  }
  audit(db, 'csv_export', JSON.stringify({ rows: rows.length }));
  const day = new Date().toISOString().slice(0, 10);
  return new Response(`﻿${lines.join('\r\n')}\r\n`, {
    status: 200,
    headers: { ...PANEL_HEADERS, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="basvurular-${day}.csv"` },
  });
}

function deleteConfirmPage(ctx, e164, count) {
  const csrf = csrfField(ctx.session);
  const body = `<h1>Telefona göre sil</h1><div class="card">
${
  count === 0
    ? `<p><b>${esc(maskPhone(e164))}</b> numarasına ait kayıt bulunamadı.</p><p><a class="btn ghost" href="/yonetim/basvurular/">Başvurulara dön</a></p>`
    : `<p><b>${esc(e164)}</b> numarasına ait <b>${count}</b> kayıt kalıcı olarak silinecek. Bu işlem geri alınamaz.</p>
<form method="post" action="/yonetim/telefonla-sil/">${csrf}<input type="hidden" name="telefon" value="${esc(e164)}"><input type="hidden" name="onay" value="1">
<p class="actions"><button class="btn danger">Evet, ${count} kaydı sil</button> <a class="btn ghost" href="/yonetim/basvurular/">Vazgeç</a></p></form>`
}</div>`;
  return html(200, layout(ctx, 'Telefona göre sil', body));
}

/** A lead row for the API: the stored columns with parsed JSON fields. */
const apiLead = (r) => ({
  leadId: r.lead_id,
  receivedAt: r.received_at,
  form: r.form,
  name: r.name,
  phone: r.phone,
  who: r.who,
  program: r.program,
  country: r.country,
  office: r.office,
  preferredDay: r.preferred_day,
  pagePath: r.page_path,
  placement: r.placement,
  status: r.status,
  statusAt: r.status_at,
  forwardedAt: r.forwarded_at,
  anonymisedAt: r.anonymised_at,
  consentVersion: r.consent_version,
  consentAt: r.consent_at,
  calc: r.calc_json ? JSON.parse(r.calc_json) : null,
});

export default {
  id: 'basvurular',
  nav: [{ href: '/yonetim/basvurular/', label: 'Başvurular', roles: ROLES }],
  routes: [
    { method: 'GET', path: '/yonetim/basvurular/', roles: ROLES, handler: (ctx, req) => leadsPage(ctx, req) },
    { method: 'GET', path: '/yonetim/basvurular.csv', roles: ROLES, handler: (ctx, req) => csvExport(ctx, req) },
    {
      method: 'POST',
      path: '/yonetim/basvurular/durum/',
      roles: ROLES,
      handler(ctx, req) {
        const form = formOf(req);
        const status = form.get('durum') ?? '';
        const leadId = form.get('lead_id') ?? '';
        if (LEAD_STATUSES.includes(status) && setStatus(ctx.db, leadId, status)) audit(ctx.db, 'lead_status', JSON.stringify({ leadId, status }));
        const back = form.get('geri') ?? '';
        const qs = /^\?[\w%.=&+-]*$/.test(back) ? back : '';
        return redirect(`/yonetim/basvurular/${qs}${qs ? '&' : '?'}m=durum`);
      },
    },
    {
      method: 'POST',
      path: '/yonetim/kuyruk/yeniden-dene/',
      roles: ROLES,
      handler(ctx) {
        const n = retryFailed(ctx.db);
        audit(ctx.db, 'outbox_retry', JSON.stringify({ rows: n }));
        ctx.kick?.();
        return redirect('/yonetim/basvurular/?m=yeniden');
      },
    },
    {
      method: 'POST',
      path: '/yonetim/telefonla-sil/',
      roles: ROLES,
      handler(ctx, req) {
        const form = formOf(req);
        const url = new URL(req.url);
        const national = nationalPhone(form.get('telefon') ?? '');
        if (national === null) return leadsPage(ctx, new Request(new URL('/yonetim/basvurular/', url)), 'Telefon numarası geçerli görünmüyor.');
        const e164 = `+90${national}`;
        if (form.get('onay') !== '1') return deleteConfirmPage(ctx, e164, countByPhone(ctx.db, e164));
        const n = deleteByPhone(ctx.db, e164);
        audit(ctx.db, 'delete_by_phone', JSON.stringify({ phone: maskPhone(e164), rows: n }));
        return leadsPage(ctx, new Request(new URL('/yonetim/basvurular/', url)), `${maskPhone(e164)} numarasına ait ${n} kayıt silindi.`);
      },
    },
    // ---- API ----
    {
      method: 'GET',
      path: '/yonetim/api/v1/basvurular',
      roles: ROLES,
      handler(ctx, req) {
        const url = new URL(req.url);
        const f = filtersFrom(url);
        const size = Math.min(500, Math.max(1, Number.parseInt(url.searchParams.get('limit') ?? '', 10) || ctx.config.panel.pageSize));
        const { total, rows } = listLeads(ctx.db, dbFilter(f, ctx.config.jobs.timeZone), { limit: size, offset: (f.page - 1) * size });
        const facts = healthFacts(ctx.db, ctx.config);
        return json(200, { ok: true, total, page: f.page, limit: size, leads: rows.map(apiLead), health: facts });
      },
    },
    {
      method: 'POST',
      path: '/yonetim/api/v1/basvurular/durum',
      roles: ROLES,
      handler(ctx, req) {
        const body = jsonOf(req) ?? {};
        if (!LEAD_STATUSES.includes(body.status)) return apiError(400, 'bad_status', `status: ${LEAD_STATUSES.join(', ')}`);
        const changed = setStatus(ctx.db, String(body.leadId ?? ''), body.status);
        if (changed) audit(ctx.db, 'lead_status', JSON.stringify({ leadId: String(body.leadId), status: body.status }));
        return changed ? json(200, { ok: true }) : apiError(404, 'not_found', 'lead not found or anonymised');
      },
    },
  ],
};
