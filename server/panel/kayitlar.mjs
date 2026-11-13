// "Kayıtlar" (admin): who did what when. Two sources read together: the `audit` table (logins, accounts, tokens, lead
// status changes, exports, deletes, figure marks, Eksikler, settings; the person comes from auditActor, rows from
// before panel accounts have none) and the builder's `jobs` table (every edit, new page, restore, rollback, rebuild,
// with its result). Filter by person and type, CSV export. JSON API: /yonetim/api/v1/kayitlar.
import { esc, formatTime, html, json, layout, option } from './ui.mjs';
import { listTokens, listUsers } from '../users.mjs';

const ADMIN = ['admin'];
const PAGE_SIZE = 100;

/** Type groups of the filter: label and the actions (audit) or job types (jobs) in each. */
export const GROUPS = {
  giris: { label: 'Giriş ve çıkış', actions: ['login', 'login_failed', 'logout'] },
  kullanici: { label: 'Kullanıcılar ve anahtarlar', actions: ['user_bootstrap', 'user_add', 'user_role', 'user_disable', 'user_enable', 'user_password_reset', 'password_change', 'token_add', 'token_revoke'] },
  icerik: { label: 'İçerik düzenleme', jobs: ['publish-edit', 'create-page', 'revert-page'] },
  yayin: { label: 'Yayınlar', jobs: ['rollback', 'rebuild', 'insights'] },
  basvuru: { label: 'Başvurular', actions: ['lead_status', 'csv_export', 'outbox_retry', 'delete_by_phone', 'retention'] },
  rakam: { label: 'Rakamlar ve eksikler', actions: ['watch_mark', 'watch_requested', 'insight_ignore', 'insight_unignore'] },
  ayar: { label: 'Ayarlar', actions: ['setting'] },
  motor: { label: 'Yapay zekâ ile yazı', jobs: ['engine-step', 'engine-approve', 'engine-reject', 'engine-topics'], actions: ['engine_setting', 'engine_reserve'] },
};

export const ACTION_LABELS = {
  login: 'Giriş',
  login_failed: 'Hatalı giriş denemesi',
  logout: 'Çıkış',
  user_bootstrap: 'İlk yönetici oluşturuldu',
  user_add: 'Kullanıcı eklendi',
  user_role: 'Rol değişti',
  user_disable: 'Hesap kapatıldı',
  user_enable: 'Hesap açıldı',
  user_password_reset: 'Şifre sıfırlandı',
  password_change: 'Kendi şifresini değiştirdi',
  token_add: 'API anahtarı oluşturuldu',
  token_revoke: 'API anahtarı iptal edildi',
  lead_status: 'Başvuru durumu değişti',
  csv_export: 'Başvurular indirildi (CSV)',
  outbox_retry: 'İletim yeniden denendi',
  delete_by_phone: 'Başvurular silindi (telefonla)',
  retention: 'Eski başvurular silindi/anonimleşti',
  watch_mark: 'Rakam işaretlendi',
  watch_requested: 'Rakam kontrolü istendi',
  insight_ignore: 'Eksik yoksayıldı',
  insight_unignore: 'Eksik geri alındı',
  setting: 'Ayar değişti',
  engine_setting: 'Yazı motoru ayarı değişti',
  engine_reserve: 'Yazı motoru için yedek bütçe açıldı',
  'job:publish-edit': 'Düzenleme yayına gönderildi',
  'job:create-page': 'Yeni yazı açıldı',
  'job:revert-page': 'Sayfa eski sürüme döndü',
  'job:rollback': 'Yayına geri dönüldü',
  'job:rebuild': 'Yeniden derlendi',
  'job:insights': 'Eksik taraması',
  'job:engine-step': 'Yapay zekâ adımı',
  'job:engine-approve': 'Yapay zekâ yazısı onaylandı',
  'job:engine-reject': 'Yapay zekâ yazısı reddedildi',
  'job:engine-topics': 'Yapay zekâ konu listesi',
};
const JOB_STATUS = { queued: 'sırada', running: 'derleniyor', done: 'tamamlandı', failed: 'başarısız', cancelled: 'iptal' };

const actorOfJob = "CASE WHEN author_email IS NULL THEN author_name ELSE COALESCE(author_name, '') || ' <' || author_email || '>' END";
const UNION = `SELECT 'audit' AS src, id, at, action, detail, actor, NULL AS status, NULL AS target FROM audit
UNION ALL SELECT 'job', id, created_at, 'job:' || type, error, ${actorOfJob}, status, target FROM jobs`;

/** Filters from a query string: `{ tur, kisi, q, page }`. */
export function filtersOf(url) {
  const s = url.searchParams;
  return {
    tur: Object.hasOwn(GROUPS, s.get('tur') ?? '') ? s.get('tur') : '',
    kisi: String(s.get('kisi') ?? '').trim().slice(0, 200),
    q: String(s.get('q') ?? '').trim().slice(0, 100),
    page: Math.max(1, Number.parseInt(s.get('sayfa') ?? '1', 10) || 1),
  };
}

/** Rows newest first: `{ total, rows: [{ src, id, at, action, detail, actor, status, target }] }`. */
export function listEntries(db, f, { limit = PAGE_SIZE, offset = 0 } = {}) {
  const where = [];
  const args = [];
  if (f.tur) {
    const g = GROUPS[f.tur];
    const names = [...(g.actions ?? []), ...(g.jobs ?? []).map((t) => `job:${t}`)];
    where.push(`action IN (${names.map(() => '?').join(', ')})`);
    args.push(...names);
  }
  if (f.kisi === '-') where.push('actor IS NULL');
  else if (f.kisi) {
    where.push("actor LIKE ? ESCAPE '\\'");
    args.push(`%<${f.kisi.replace(/[\\%_]/g, (c) => `\\${c}`)}>`);
  }
  if (f.q) {
    where.push("(COALESCE(detail, '') LIKE ? OR COALESCE(target, '') LIKE ?)");
    args.push(`%${f.q}%`, `%${f.q}%`);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = db.prepare(`SELECT COUNT(*) AS n FROM (${UNION}) ${clause}`).get(...args).n;
  const rows = db.prepare(`SELECT * FROM (${UNION}) ${clause} ORDER BY at DESC, id DESC LIMIT ? OFFSET ?`).all(...args, limit, offset);
  return { total, rows };
}

/** A short readable form of an audit detail (JSON object: `key: value, ...`). */
export function detailText(row) {
  if (row.src === 'job') return [row.target, row.status ? JOB_STATUS[row.status] ?? row.status : null, row.detail].filter(Boolean).join(' · ');
  if (!row.detail) return '';
  try {
    const d = JSON.parse(row.detail);
    if (d && typeof d === 'object') return Object.entries(d).map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`).join(', ');
  } catch {
    /* plain text */
  }
  return String(row.detail);
}

const csvCell = (v) => {
  const s = String(v ?? '');
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\n;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

function people(db) {
  return [
    ...listUsers(db).map((u) => ({ value: u.email, label: `${u.name} (${u.email})` })),
    ...listTokens(db).map((t) => ({ value: `api-token-${t.id}@campusglobal.local`, label: `API: ${t.name}` })),
    { value: '-', label: 'Kişisiz (sistem, eski kayıtlar)' },
  ];
}

const qsOf = (f, extra = {}) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries({ tur: f.tur, kisi: f.kisi, q: f.q, ...extra })) if (v) p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : '';
};

function auditPage(ctx, req) {
  const tz = ctx.config.jobs.timeZone;
  const f = filtersOf(new URL(req.url));
  const { total, rows } = listEntries(ctx.db, f, { limit: PAGE_SIZE, offset: (f.page - 1) * PAGE_SIZE });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const list = rows
    .map(
      (r) => `<tr><td data-l="Zaman">${esc(formatTime(r.at, tz))}</td><td data-l="Kim">${esc(r.actor ?? '-')}</td>
<td data-l="İşlem">${esc(ACTION_LABELS[r.action] ?? r.action)}${r.src === 'job' ? ` <a class="muted" href="/yonetim/yayinlar/is/${r.id}/">#${r.id}</a>` : ''}</td><td data-l="Ayrıntı">${esc(detailText(r))}</td></tr>`,
    )
    .join('');
  const body = `<h1>Kayıtlar</h1>
<p class="muted">Kim ne zaman ne yaptı. İçerik ve yayın işleri derleyicinin iş listesinden, diğerleri panel kayıtlarından gelir. Başvuruların kişisel bilgisi burada yazmaz.</p>
<form method="get" action="/yonetim/kayitlar/" class="filters">
<label>Tür<select name="tur">${option('', 'Hepsi', f.tur)}${Object.entries(GROUPS).map(([k, g]) => option(k, g.label, f.tur)).join('')}</select></label>
<label>Kim<select name="kisi">${option('', 'Herkes', f.kisi)}${people(ctx.db).map((p) => option(p.value, p.label, f.kisi)).join('')}</select></label>
<label>Ara (ayrıntı, sayfa)<input name="q" value="${esc(f.q)}"></label>
<button class="btn">Süz</button> <a class="btn ghost" href="/yonetim/kayitlar/indir/${esc(qsOf(f))}">CSV indir</a></form>
<p class="muted">${total} kayıt${pages > 1 ? `, sayfa ${f.page}/${pages}` : ''}</p>
${rows.length ? `<table><thead><tr><th>Zaman</th><th>Kim</th><th>İşlem</th><th>Ayrıntı</th></tr></thead><tbody>${list}</tbody></table>` : '<div class="card">Bu süzgeçle kayıt yok.</div>'}
${pages > 1 ? `<div class="pager">${f.page > 1 ? `<a class="btn ghost small" href="/yonetim/kayitlar/${esc(qsOf(f, { sayfa: f.page - 1 }))}">Önceki</a>` : ''}${f.page < pages ? `<a class="btn ghost small" href="/yonetim/kayitlar/${esc(qsOf(f, { sayfa: f.page + 1 }))}">Sonraki</a>` : ''}</div>` : ''}`;
  return html(200, layout(ctx, 'Kayıtlar', body, { current: '/yonetim/kayitlar/' }));
}

function auditCsv(ctx, req) {
  const tz = ctx.config.jobs.timeZone;
  const f = filtersOf(new URL(req.url));
  const { rows } = listEntries(ctx.db, f, { limit: 50_000 });
  const lines = [['zaman', 'zaman_utc', 'kim', 'islem', 'kod', 'ayrinti', 'is_no'].join(';')];
  for (const r of rows) lines.push([formatTime(r.at, tz), r.at, r.actor ?? '', ACTION_LABELS[r.action] ?? r.action, r.action, detailText(r), r.src === 'job' ? r.id : ''].map(csvCell).join(';'));
  const day = new Date(ctx.now?.() ?? Date.now()).toISOString().slice(0, 10);
  return new Response(`\uFEFF${lines.join('\r\n')}\r\n`, {
    status: 200,
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="kayitlar-${day}.csv"`, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
  });
}

export default {
  id: 'kayitlar',
  nav: [{ href: '/yonetim/kayitlar/', label: 'Kayıtlar', roles: ADMIN }],
  routes: [
    { method: 'GET', path: /^\/yonetim\/kayitlar\/?$/, roles: ADMIN, handler: (ctx, req) => auditPage(ctx, req) },
    { method: 'GET', path: /^\/yonetim\/kayitlar\/indir\/?$/, roles: ADMIN, handler: (ctx, req) => auditCsv(ctx, req) },
    {
      method: 'GET',
      path: '/yonetim/api/v1/kayitlar',
      roles: ADMIN,
      handler(ctx, req) {
        const url = new URL(req.url);
        const f = filtersOf(url);
        const limit = Math.min(500, Math.max(1, Number.parseInt(url.searchParams.get('limit') ?? '100', 10) || 100));
        const { total, rows } = listEntries(ctx.db, f, { limit, offset: (f.page - 1) * limit });
        return json(200, {
          ok: true,
          total,
          page: f.page,
          limit,
          groups: Object.fromEntries(Object.entries(GROUPS).map(([k, g]) => [k, g.label])),
          entries: rows.map((r) => ({ source: r.src, id: r.id, at: r.at, action: r.action, label: ACTION_LABELS[r.action] ?? r.action, actor: r.actor ?? null, detail: detailText(r), status: r.status ?? null, target: r.target ?? null })),
        });
      },
    },
  ],
};

