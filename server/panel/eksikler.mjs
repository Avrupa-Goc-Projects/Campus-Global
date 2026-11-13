// "Eksikler": what the site still lacks (content gaps, figures, FAQs, videos, SEO, stories, setup), read from the
// insights file that scripts/panel/insights.mjs writes after each release (contract item 5), plus the setup gaps of
// this server's configuration, computed here at render time. "Yoksay" hides one item until what it says changes
// (SQLite table insight_ignores, keyed by item id, compared by item hash). JSON API: /yonetim/api/v1/eksikler.
// Module contract: server/panel/ui.mjs. This module never builds, never writes the repo, never calls the network.
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { audit, getMeta } from '../db.mjs';
import { FAMILY_LABELS, SECTIONS, SEVERITIES, bySeverity, summarize } from '../../scripts/panel/item.mjs';
import { setupItems } from '../../scripts/panel/setup.mjs';
import { apiError, csrfField, esc, formatTime, formOf, html, json, jsonOf, layout, redirect } from './ui.mjs';

const READ = ['admin', 'editor', 'viewer'];
const MARK = ['admin', 'editor'];
/** Items shown per section when no section filter is set. */
export const SECTION_LIMIT = 30;
/** Pages listed inside one item that covers many pages (the API returns all of them). */
const PAGE_LIST_LIMIT = 60;

const SEV_CLASS = { yüksek: 'hi', orta: 'mid', düşük: 'lo' };
const SEV_LABEL = { yüksek: 'Yüksek', orta: 'Orta', düşük: 'Düşük' };

// ---- storage --------------------------------------------------------------------------------------------------------

const ensured = new WeakSet();
/** Creates the ignore table on first use (the shared schema in server/db.mjs stays untouched). */
export function ensureSchema(db) {
  if (ensured.has(db)) return;
  db.exec(`CREATE TABLE IF NOT EXISTS insight_ignores (
  item_id TEXT PRIMARY KEY,
  hash TEXT NOT NULL,
  ignored_at TEXT NOT NULL,
  ignored_by TEXT
)`);
  ensured.add(db);
}

/** `Map<item_id, { hash, ignoredAt, ignoredBy }>`. */
export function listIgnores(db) {
  ensureSchema(db);
  return new Map(db.prepare('SELECT item_id, hash, ignored_at, ignored_by FROM insight_ignores').all().map((r) => [r.item_id, { hash: r.hash, ignoredAt: r.ignored_at, ignoredBy: r.ignored_by }]));
}

export function ignoreItem(db, id, hash, by = null, now = new Date()) {
  ensureSchema(db);
  db.prepare('INSERT INTO insight_ignores (item_id, hash, ignored_at, ignored_by) VALUES (?, ?, ?, ?) ON CONFLICT(item_id) DO UPDATE SET hash = excluded.hash, ignored_at = excluded.ignored_at, ignored_by = excluded.ignored_by').run(id, hash, now.toISOString(), by);
}

export function unignoreItem(db, id) {
  ensureSchema(db);
  return Number(db.prepare('DELETE FROM insight_ignores WHERE item_id = ?').run(id).changes);
}

// ---- the insights file ----------------------------------------------------------------------------------------------

/** Where the builder writes the insights: config.content.insightsFile (INSIGHTS_FILE), else <DATA_DIR>/insights.json. */
export const insightsFileOf = (config) => config.content?.insightsFile ?? config.insightsFile ?? join(config.dataDir ?? './data', 'insights.json');

let cache = { file: null, mtimeMs: 0, data: null };
/** The parsed insights file (cached by mtime), or `{ error }` when it is missing or unreadable. */
export function readInsights(file) {
  let st;
  try {
    st = statSync(file);
  } catch {
    return { error: 'missing' };
  }
  if (cache.file === file && cache.mtimeMs === st.mtimeMs && cache.data) return cache.data;
  try {
    const data = JSON.parse(readFileSync(file, 'utf8'));
    if (!Array.isArray(data?.sections)) return { error: 'invalid' };
    cache = { file, mtimeMs: st.mtimeMs, data };
    return data;
  } catch {
    return { error: 'invalid' };
  }
}

/**
 * The view model: the file's sections with this server's setup items in "kurulum", each item marked `ignored`
 * (an ignore row with the same hash) and the counts of what is still open.
 */
export function buildModel(ctx) {
  const file = insightsFileOf(ctx.config);
  const data = readInsights(file);
  const ignores = listIgnores(ctx.db);
  // Ayarlar > "Search Console doğrulandı" (meta) counts like SEARCH_CONSOLE_VERIFIED=true.
  const gscMarked = getMeta(ctx.db, 'search_console_verified') === '1';
  const setup = setupItems(gscMarked ? { ...ctx.config, site: { ...(ctx.config.site ?? {}), searchConsoleVerified: true } } : ctx.config, ctx.env ?? process.env);
  const fromFile = new Map((data.sections ?? []).map((s) => [s.id, s.items ?? []]));
  const sections = SECTIONS.map((s) => {
    const items = (s.id === 'kurulum' ? [...(fromFile.get('kurulum') ?? []), ...setup] : (fromFile.get(s.id) ?? [])).map((i) => {
      const ig = ignores.get(i.id);
      return { ...i, ignored: Boolean(ig && ig.hash === i.hash), changedSinceIgnore: Boolean(ig && ig.hash !== i.hash) };
    });
    return { id: s.id, title: s.title, items: items.sort(bySeverity) };
  });
  const open = sections.map((s) => ({ ...s, items: s.items.filter((i) => !i.ignored) }));
  return {
    file,
    error: data.error ?? null,
    generatedAt: data.generatedAt ?? null,
    today: data.today ?? null,
    release: data.release ?? null,
    inputs: data.inputs ?? null,
    sections,
    summary: summarize(open),
    ignoredCount: sections.reduce((n, s) => n + s.items.filter((i) => i.ignored).length, 0),
  };
}

// ---- filters ----------------------------------------------------------------------------------------------------

export function filtersFrom(url) {
  const p = url.searchParams;
  const sev = p.get('onem') ?? '';
  const sec = p.get('bolum') ?? '';
  const fam = p.get('aile') ?? '';
  return {
    severity: SEVERITIES.includes(sev) ? sev : '',
    section: SECTIONS.some((s) => s.id === sec) ? sec : '',
    family: Object.hasOwn(FAMILY_LABELS, fam) ? fam : '',
    q: (p.get('q') ?? '').trim().slice(0, 80),
    ignored: p.get('yoksayilanlar') === '1',
  };
}

const lower = (s) => String(s ?? '').toLocaleLowerCase('tr');
export function matches(item, f) {
  if (f.severity && item.severity !== f.severity) return false;
  if (f.family && item.family !== f.family && !(item.families ?? []).includes(f.family)) return false;
  if (!f.ignored && item.ignored) return false;
  if (f.q) {
    const q = lower(f.q);
    const hay = [item.title, item.detail, item.page, item.file, ...(item.pages ?? []).map((p) => p.path)].map(lower).join(' ');
    if (!hay.includes(q)) return false;
  }
  return true;
}

function queryString(f, extra = {}) {
  const p = new URLSearchParams();
  if (f.severity) p.set('onem', f.severity);
  if (f.section) p.set('bolum', f.section);
  if (f.family) p.set('aile', f.family);
  if (f.q) p.set('q', f.q);
  if (f.ignored) p.set('yoksayilanlar', '1');
  for (const [k, v] of Object.entries(extra)) {
    if (v === null) p.delete(k);
    else p.set(k, String(v));
  }
  const s = p.toString();
  return s ? `?${s}` : '';
}

// ---- HTML -------------------------------------------------------------------------------------------------------

const STYLE = `<style>
.ins-top{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem;margin-bottom:.75rem}
.ins-top a{display:block;text-decoration:none;color:inherit;background:#fff;border:1px solid var(--ink-1);border-radius:var(--r);padding:.6rem .8rem;min-height:44px}
.ins-top a[aria-current]{outline:2px solid var(--teal)}
.ins-top b{display:block;font-size:1.6rem;line-height:1.1}.ins-top span{font-size:.85rem;color:var(--ink-7)}
.ins-top .hi b{color:var(--red)}.ins-top .mid b{color:#7C5500}
.ins-secs{display:flex;flex-wrap:wrap;gap:.35rem;margin-bottom:1rem}
.ins-secs a{display:inline-flex;align-items:center;gap:.35rem;min-height:36px;text-decoration:none;font-weight:600;font-size:.88rem;color:var(--ink-7);background:#fff;border:1px solid var(--ink-1);border-radius:999px;padding:.25rem .75rem}
.ins-secs a[aria-current]{background:var(--teal-50);color:var(--teal-d);border-color:var(--teal)}
.ins-secs em{font-style:normal;color:var(--red)}
.ins-list{display:grid;gap:.5rem}
.ins{background:#fff;border:1px solid var(--ink-1);border-left:4px solid var(--ink-1);border-radius:var(--r);padding:.7rem .85rem}
.ins.hi{border-left-color:var(--red)}.ins.mid{border-left-color:#E0A800}.ins.lo{border-left-color:#9BB7C3}.ins.off{opacity:.6}
.ins h3{font-size:1rem;margin:.25rem 0}.ins p{margin:.2rem 0;font-size:.92rem}
.ins .meta{display:flex;flex-wrap:wrap;gap:.2rem .8rem;font-size:.82rem;color:var(--ink-7);word-break:break-word}
.ins .actions{margin-top:.5rem}.ins .actions .btn{min-height:36px;display:inline-flex;align-items:center}
.ins details{margin-top:.4rem}.ins details ul{margin:.3rem 0 0;padding-left:1.1rem;font-size:.88rem}.ins details li{margin:.15rem 0;word-break:break-word}
.pill.hi{background:#FBE3DF;color:#9A1200}.pill.mid{background:var(--amber);color:#7C5500}.pill.lo{background:var(--ink-1);color:var(--ink-7)}
.ins-more{margin:.5rem 0 0}
@media (max-width:760px){.filters .btn{width:100%}.ins-top b{font-size:1.35rem}}
</style>`;

const siteLink = (path) => `<a href="${esc(path)}" target="_blank" rel="noopener">${esc(path)}</a>`;

function itemCard(i, { session, canMark, back }) {
  const cls = `${SEV_CLASS[i.severity] ?? 'lo'}${i.ignored ? ' off' : ''}`;
  const meta = [
    i.page ? `<span>Sayfa: ${siteLink(i.page)}</span>` : '',
    i.file ? `<span>Dosya: <code>${esc(i.file)}</code></span>` : '',
    i.changedSinceIgnore ? '<span class="warn">Yoksayıldıktan sonra değişti</span>' : '',
    i.ignored ? '<span>Yoksayıldı</span>' : '',
  ].filter(Boolean).join('');
  const pages = i.pages?.length > 1 || (i.pages?.length === 1 && i.pages[0].path !== i.page)
    ? `<details><summary>${i.pages.length} sayfa</summary><ul>${i.pages
        .slice(0, PAGE_LIST_LIMIT)
        .map((p) => `<li>${p.path ? siteLink(p.path) : esc(p.file ?? '')}${p.editHref ? ` · <a href="${esc(p.editHref)}">Düzenle</a>` : ''}</li>`)
        .join('')}${i.pages.length > PAGE_LIST_LIMIT ? `<li class="muted">ve ${i.pages.length - PAGE_LIST_LIMIT} sayfa daha (tam liste API’de)</li>` : ''}</ul></details>`
    : '';
  const buttons = [
    i.editHref ? `<a class="btn small" href="${esc(i.editHref)}">Düzenle</a>` : '',
    i.page ? `<a class="btn small ghost" href="${esc(i.page)}" target="_blank" rel="noopener">Sayfayı aç</a>` : '',
    canMark && !i.ignored
      ? `<form method="post" action="/yonetim/eksikler/yoksay/">${csrfField(session)}<input type="hidden" name="id" value="${esc(i.id)}"><input type="hidden" name="hash" value="${esc(i.hash)}"><input type="hidden" name="geri" value="${esc(back)}"><button class="btn small ghost">Yoksay</button></form>`
      : '',
    canMark && i.ignored
      ? `<form method="post" action="/yonetim/eksikler/geri-al/">${csrfField(session)}<input type="hidden" name="id" value="${esc(i.id)}"><input type="hidden" name="geri" value="${esc(back)}"><button class="btn small ghost">Geri al</button></form>`
      : '',
  ].filter(Boolean).join('');
  return `<article class="ins ${cls}" id="i-${esc(i.id.replace(/[^\w-]/g, '-'))}">
<span class="pill ${SEV_CLASS[i.severity] ?? 'lo'}">${esc(SEV_LABEL[i.severity] ?? i.severity)}</span>
<h3>${esc(i.title)}</h3>
${i.detail ? `<p>${esc(i.detail)}</p>` : ''}
${meta ? `<div class="meta">${meta}</div>` : ''}${pages}
${buttons ? `<div class="actions">${buttons}</div>` : ''}
</article>`;
}

const MESSAGES = { yoksay: 'Yoksayıldı. İçeriği değişirse yeniden görünür.', geri: 'Yeniden listeye alındı.', yok: 'Bu öğe artık listede yok.' };
const ERRORS = {
  missing: 'Henüz tarama yok. Her başarılı yayından sonra derleyici bu listeyi kendisi üretir; bilgisayarında "npm run build" ve "npm run insights" ile de üretebilirsin.',
  invalid: 'Tarama dosyası okunamadı (bozuk ya da yarım). Bir sonraki yayında yeniden üretilir.',
};

export function eksiklerPage(ctx, request) {
  const url = new URL(request.url);
  const f = filtersFrom(url);
  const m = buildModel(ctx);
  const tz = ctx.config.jobs?.timeZone ?? 'Europe/Istanbul';
  const session = ctx.session;
  const role = ctx.user?.role ?? 'admin';
  const canMark = MARK.includes(role);
  const back = queryString(f);
  const msg = MESSAGES[url.searchParams.get('m') ?? ''] ?? '';

  const filtered = m.sections.map((s) => ({ ...s, shown: s.items.filter((i) => matches(i, f)) }));
  const sevCount = (sev) => filtered.reduce((n, s) => n + (f.section && s.id !== f.section ? 0 : s.shown.filter((i) => i.severity === sev).length), 0);
  const tiles = SEVERITIES.map(
    (sev) => `<a class="${SEV_CLASS[sev]}" href="/yonetim/eksikler/${esc(queryString(f, { onem: f.severity === sev ? null : sev }))}"${f.severity === sev ? ' aria-current="true"' : ''}><b>${f.severity && f.severity !== sev ? '-' : sevCount(sev)}</b><span>${SEV_LABEL[sev]} önem</span></a>`,
  ).join('');
  const secChips = [
    `<a href="/yonetim/eksikler/${esc(queryString(f, { bolum: null }))}"${f.section ? '' : ' aria-current="true"'}>Hepsi</a>`,
    ...filtered.map((s) => {
      const hi = s.shown.filter((i) => i.severity === 'yüksek').length;
      return `<a href="/yonetim/eksikler/${esc(queryString(f, { bolum: s.id }))}"${f.section === s.id ? ' aria-current="true"' : ''}>${esc(s.title)} ${s.shown.length}${hi ? ` <em>(${hi} yüksek)</em>` : ''}</a>`;
    }),
  ].join('');
  const families = [...new Set(m.sections.flatMap((s) => s.items.flatMap((i) => [i.family, ...(i.families ?? [])])).filter(Boolean))].sort((a, b) => (FAMILY_LABELS[a] ?? a).localeCompare(FAMILY_LABELS[b] ?? b, 'tr'));
  const opt = (value, label, selected) => `<option value="${esc(value)}"${value === selected ? ' selected' : ''}>${esc(label)}</option>`;
  const filters = `<form class="filters" method="get" action="/yonetim/eksikler/">
<label>Önem<select name="onem">${opt('', 'Hepsi', f.severity)}${SEVERITIES.map((s) => opt(s, SEV_LABEL[s], f.severity)).join('')}</select></label>
<label>Bölüm<select name="bolum">${opt('', 'Hepsi', f.section)}${SECTIONS.map((s) => opt(s.id, s.title, f.section)).join('')}</select></label>
<label>Sayfa grubu<select name="aile">${opt('', 'Hepsi', f.family)}${families.map((x) => opt(x, FAMILY_LABELS[x] ?? x, f.family)).join('')}</select></label>
<label>Ara<input name="q" value="${esc(f.q)}" placeholder="sayfa yolu ya da kelime"></label>
<label style="flex-direction:row;align-items:center;gap:.4rem;min-height:44px"><input type="checkbox" name="yoksayilanlar" value="1"${f.ignored ? ' checked' : ''}> Yoksayılanlar da</label>
<button class="btn">Filtrele</button>
</form>`;

  const rel = m.release;
  const head = m.error
    ? `<div class="card">${esc(ERRORS[m.error] ?? m.error)}</div>`
    : `<div class="health"><span>Son tarama: <b>${esc(formatTime(m.generatedAt, tz))}</b></span>${rel?.id ? `<span>Yayın: <b>${esc(rel.id)}</b></span>` : ''}${rel?.commit ? `<span>Sürüm: <b>${esc(String(rel.commit).slice(0, 7))}</b></span>` : ''}<span>Açık: <b>${m.summary.total}</b></span>${m.ignoredCount ? `<span>Yoksayılan: <b>${m.ignoredCount}</b></span>` : ''}</div>`;

  const sectionsHtml = filtered
    .filter((s) => !f.section || s.id === f.section)
    .map((s) => {
      const limit = f.section ? 500 : SECTION_LIMIT;
      const more = s.shown.length - limit;
      const list = s.shown.slice(0, limit).map((i) => itemCard(i, { session, canMark, back })).join('\n');
      return `<h2 id="${esc(s.id)}">${esc(s.title)} (${s.shown.length})</h2>
${s.shown.length ? `<div class="ins-list">${list}</div>` : '<div class="card">Bu filtreyle eksik yok.</div>'}
${more > 0 ? `<p class="ins-more"><a class="btn small ghost" href="/yonetim/eksikler/${esc(queryString(f, { bolum: s.id }))}#${esc(s.id)}">${more} tane daha göster</a></p>` : ''}`;
    })
    .join('\n');

  const body = `<h1>Eksikler</h1>
${msg ? `<p class="msg ok">${esc(msg)}</p>` : ''}
${head}
<div class="ins-top">${tiles}</div>
<nav class="ins-secs" aria-label="Bölümler">${secChips}</nav>
${filters}
<p class="muted">Liste her yayından sonra yeniden üretilir; bir eksiği gidermek için sayfayı düzenle ve yayınla. "Yoksay", öğeyi içeriği değişene kadar gizler.${canMark ? '' : ' Bu hesap yalnız okuyabilir.'}</p>
${sectionsHtml}`;
  return html(200, layout(ctx, 'Eksikler', body, { current: '/yonetim/eksikler/', head: STYLE }));
}

function safeBack(v) {
  const s = String(v ?? '');
  return /^\?[\w%.=&+-]*$/.test(s) ? s : '';
}

const findItem = (m, id) => m.sections.flatMap((s) => s.items).find((i) => i.id === id) ?? null;
const who = (ctx) => ctx.user?.email ?? ctx.user?.name ?? null;

// ---- module -----------------------------------------------------------------------------------------------------

export default {
  id: 'eksikler',
  nav: [{ href: '/yonetim/eksikler/', label: 'Eksikler', roles: READ }],
  routes: [
    { method: 'GET', path: /^\/yonetim\/eksikler\/?$/, roles: READ, handler: (ctx, req) => eksiklerPage(ctx, req) },
    {
      method: 'POST',
      path: '/yonetim/eksikler/yoksay/',
      roles: MARK,
      handler(ctx, req) {
        const form = formOf(req);
        const back = safeBack(form.get('geri'));
        const item = findItem(buildModel(ctx), form.get('id') ?? '');
        if (!item) return redirect(`/yonetim/eksikler/${back}${back ? '&' : '?'}m=yok`);
        ignoreItem(ctx.db, item.id, item.hash, who(ctx), ctx.now?.() ?? new Date());
        audit(ctx.db, 'insight_ignore', JSON.stringify({ id: item.id }));
        return redirect(`/yonetim/eksikler/${back}${back ? '&' : '?'}m=yoksay`);
      },
    },
    {
      method: 'POST',
      path: '/yonetim/eksikler/geri-al/',
      roles: MARK,
      handler(ctx, req) {
        const form = formOf(req);
        const back = safeBack(form.get('geri'));
        const id = form.get('id') ?? '';
        unignoreItem(ctx.db, id);
        audit(ctx.db, 'insight_unignore', JSON.stringify({ id }));
        return redirect(`/yonetim/eksikler/${back}${back ? '&' : '?'}m=geri`);
      },
    },
    // ---- API ----
    {
      method: 'GET',
      path: '/yonetim/api/v1/eksikler',
      roles: READ,
      handler(ctx, req) {
        const m = buildModel(ctx);
        const f = filtersFrom(new URL(req.url));
        return json(200, {
          ok: true,
          available: !m.error,
          ...(m.error ? { error: m.error } : {}),
          generatedAt: m.generatedAt,
          today: m.today,
          release: m.release,
          inputs: m.inputs,
          summary: m.summary,
          ignoredCount: m.ignoredCount,
          sections: m.sections.filter((s) => !f.section || s.id === f.section).map((s) => ({ id: s.id, title: s.title, items: s.items.filter((i) => matches(i, f)) })),
        });
      },
    },
    {
      method: 'POST',
      path: '/yonetim/api/v1/eksikler/yoksay',
      roles: MARK,
      handler(ctx, req) {
        const body = jsonOf(req) ?? {};
        if (typeof body.id !== 'string' || !body.id) return apiError(400, 'bad_id', 'id: the item id');
        const item = findItem(buildModel(ctx), body.id);
        if (!item) return apiError(404, 'unknown_item', 'no item with this id in the current insights');
        if (body.hash !== undefined && body.hash !== item.hash) return apiError(409, 'changed', 'the item changed since you read it', { hash: item.hash });
        ignoreItem(ctx.db, item.id, item.hash, who(ctx), ctx.now?.() ?? new Date());
        audit(ctx.db, 'insight_ignore', JSON.stringify({ id: item.id }));
        return json(200, { ok: true, id: item.id, hash: item.hash });
      },
    },
    {
      method: 'POST',
      path: '/yonetim/api/v1/eksikler/geri-al',
      roles: MARK,
      handler(ctx, req) {
        const body = jsonOf(req) ?? {};
        if (typeof body.id !== 'string' || !body.id) return apiError(400, 'bad_id', 'id: the item id');
        const n = unignoreItem(ctx.db, body.id);
        audit(ctx.db, 'insight_unignore', JSON.stringify({ id: body.id }));
        return json(200, { ok: true, id: body.id, removed: n });
      },
    },
  ],
};
