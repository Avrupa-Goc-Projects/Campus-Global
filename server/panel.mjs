// Staff panel at /yonetim/ (Turkish UI, server-rendered HTML) and its JSON API at /yonetim/api/v1/ (docs/PANEL-API.md).
// This file is the router: login and logout, the session or API token, roles, origin and CSRF checks, then one module
// per screen (server/panel/<name>.mjs, contract in server/panel/ui.mjs). A new screen is one module added to MODULES.
// Every handler runs inside auditActor.run(...), so audit rows name the person (server/db.mjs).
// Shipped behind Caddy basic_auth plus this app's own login.
import { createSession, deleteSession, getSession, parseCookies, safeEqual, SESSION_COOKIE } from './auth.mjs';
import { audit, auditActor } from './db.mjs';
import ayarlar from './panel/ayarlar.mjs';
import basvurular, { csvCell, healthFacts, localMidnightUtc, nationalFormat } from './panel/basvurular.mjs';
import eksikler from './panel/eksikler.mjs';
import icerik from './panel/icerik.mjs';
import kayitlar from './panel/kayitlar.mjs';
import kullanicilar from './panel/kullanicilar.mjs';
import rakamlar from './panel/rakamlar.mjs';
import yayinlar from './panel/yayinlar.mjs';
import yapayzeka from './panel/yapayzeka.mjs';
import { EDITOR_JS } from './panel/editor-js.mjs';
import { LOGO_MARK } from './panel/logo.mjs';
import { apiError, esc, formatTime, html, isApi, json, page, PANEL_HEADERS, readBody, redirect } from './panel/ui.mjs';
import { authenticate, ensureBootstrapAdmin, getUser, ROLES, tokenFor, touchLogin, userCount } from './users.mjs';

export { csvCell, esc, formatTime, healthFacts, localMidnightUtc, nationalFormat, ROLES };
export const PANEL_PREFIX = '/yonetim/';

/** Screens in nav order. */
export const MODULES = [basvurular, rakamlar, icerik, yapayzeka, eksikler, yayinlar, kayitlar, kullanicilar, ayarlar];

/** Paths a user who must change their password may still open. */
const PASSWORD_CHANGE_PATHS = new Set(['/yonetim/hesabim/', '/yonetim/cikis/', '/yonetim/api/v1/me', '/yonetim/api/v1/hesabim/sifre']);

/** The person behind a session: `{ id, name, email, role, mustChange, via: 'session' }`, or null (gone or disabled). */
export function sessionUser(ctx, session) {
  if (!session?.user_id) return null;
  const row = getUser(ctx.db, session.user_id);
  if (!row || row.disabled) return null;
  return { id: row.id, name: row.name, email: row.email, role: row.role, mustChange: row.must_change === 1, via: 'session' };
}

/** The API token behind an `Authorization: Bearer` header as a user, or null. */
function tokenUser(db, request, now) {
  const m = /^Bearer\s+(\S+)\s*$/i.exec(request.headers.get('authorization') ?? '');
  if (!m) return undefined;
  const row = tokenFor(db, m[1], now);
  if (!row) return null;
  return { id: null, tokenId: row.id, name: `API: ${row.name}`, email: `api-token-${row.id}@campusglobal.local`, role: row.role, mustChange: false, via: 'token' };
}

export const actorLabel = (user) => `${user.name} <${user.email}>`;

function loginPage(message = '', status = 200, email = '') {
  const body = `<div class="login"><div class="card"><img src="${LOGO_MARK}" alt=""><h1>Panele giriş</h1>
${message ? `<p class="msg">${esc(message)}</p>` : ''}
<form method="post" action="/yonetim/giris/">
<label>E-posta<input type="email" name="email" value="${esc(email)}" autocomplete="username" required${email ? '' : ' autofocus'}></label>
<label>Şifre<input type="password" name="password" autocomplete="current-password" required${email ? ' autofocus' : ''}></label>
<p><button class="btn">Giriş yap</button></p></form></div></div>`;
  return html(status, page('Giriş', body));
}

const isHttps = (request) => new URL(request.url).protocol === 'https:';

function sessionCookie(request, id, maxAgeSec) {
  return `${SESSION_COOKIE}=${id}; Path=/yonetim/; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSec}${isHttps(request) ? '; Secure' : ''}`;
}

/** Same-origin POST: the Origin header, when present, must match the request host. */
function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (origin === null) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

/** The route of a request: `{ route, match }` or null. */
export function findRoute(method, path) {
  for (const mod of MODULES) {
    for (const route of mod.routes) {
      if (route.method !== method) continue;
      if (typeof route.path === 'string') {
        if (route.path === path) return { route, match: null, module: mod };
      } else {
        const m = route.path.exec(path);
        if (m) return { route, match: m, module: mod };
      }
    }
  }
  return null;
}

/** Nav items the role may see, in module order. */
export function navFor(role) {
  return MODULES.flatMap((m) => m.nav ?? []).filter((n) => !n.roles || n.roles.includes(role));
}

const DEFAULT_MAX_BODY = 8 * 1024;
const seeded = new WeakSet();

/**
 * Handles every /yonetim/* request. `ctx`: { db, config, ip, throttle, now, kick }.
 */
export async function handlePanel(request, baseCtx) {
  const { db, config } = baseCtx;
  const now = () => baseCtx.now?.() ?? new Date();
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  const api = isApi(path);

  if (path === '/yonetim/static/editor.js' && method === 'GET') {
    return new Response(EDITOR_JS, { status: 200, headers: { ...PANEL_HEADERS, 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' } });
  }
  if (!seeded.has(db)) {
    if (ensureBootstrapAdmin(db, config, now())) audit(db, 'user_bootstrap', JSON.stringify({ email: config.panel.adminEmail }), now(), { id: null, label: 'Kurulum (PANEL_PASSWORD_HASH)' });
    if (userCount(db) > 0) seeded.add(db);
  }
  if (!seeded.has(db)) {
    if (api) return apiError(503, 'panel_disabled', 'no panel user yet and PANEL_PASSWORD_HASH is not set');
    return html(503, page('Kapalı', '<div class="card">Panelde henüz kullanıcı yok ve ilk yönetici şifresi tanımlanmamış (PANEL_PASSWORD_HASH). Kurulum kılavuzuna bakın.</div>'));
  }

  // An API token: only on /yonetim/api/v1/*, never with a cookie session, no CSRF (no ambient credential).
  const fromToken = api ? tokenUser(db, request, now()) : undefined;
  if (fromToken === null) return apiError(401, 'bad_token', 'the Bearer token is unknown or revoked');

  const cookies = parseCookies(request.headers.get('cookie'));
  // Same clock as createSession below (an injected now() made sessions look expired otherwise).
  let session = fromToken ? null : getSession(db, cookies[SESSION_COOKIE], now());
  let user = fromToken ?? (session ? sessionUser(baseCtx, session) : null);
  if (session && !user) {
    // The account was disabled or deleted: the session ends.
    deleteSession(db, session.id);
    session = null;
  }
  if (fromToken) session = { id: null, csrf: null, token: true };

  if (path === '/yonetim/giris/') {
    if (method === 'GET') return user ? redirect(navFor(user.role)[0]?.href ?? '/yonetim/hesabim/') : loginPage();
    if (method !== 'POST') return html(405, 'Method not allowed', { Allow: 'GET, POST' });
    if (!sameOrigin(request)) return html(403, page('Hata', '<div class="card">Geçersiz istek kaynağı.</div>'));
    const ip = baseCtx.ip ?? 'unknown';
    if (baseCtx.throttle.blocked(ip)) {
      return loginPage(`Çok fazla hatalı deneme. ${config.panel.lockMinutes} dakika sonra tekrar deneyin.`, 429);
    }
    const { form } = await readBody(request);
    const email = String(form.get('email') ?? '').trim().slice(0, 200);
    const row = authenticate(db, email, form.get('password') ?? '');
    if (!row) {
      baseCtx.throttle.fail(ip);
      audit(db, 'login_failed', JSON.stringify({ email }), now(), null);
      return loginPage('E-posta ya da şifre hatalı.', 401, email);
    }
    baseCtx.throttle.reset(ip);
    const s = createSession(db, config.panel.sessionHours, now(), row.id);
    touchLogin(db, row.id, now());
    audit(db, 'login', null, now(), { id: row.id, label: `${row.name} <${row.email}>` });
    const first = row.must_change ? '/yonetim/hesabim/' : (navFor(row.role)[0]?.href ?? '/yonetim/hesabim/');
    return redirect(first, { 'Set-Cookie': sessionCookie(request, s.id, config.panel.sessionHours * 3600) });
  }

  if (!user) {
    if (api) return apiError(401, 'unauthenticated', 'log in at /yonetim/giris/ (session cookie) or send a Bearer token');
    if (method === 'GET' && (path === '/yonetim/' || path === '/yonetim')) return redirect('/yonetim/giris/');
    return method === 'GET' ? redirect('/yonetim/giris/') : html(401, page('Giriş gerekli', '<div class="card">Oturum süresi doldu. <a href="/yonetim/giris/">Tekrar giriş yapın</a>.</div>'));
  }

  const nav = navFor(user.role);
  const ctx = { ...baseCtx, session, user, nav };
  const actor = { id: user.id, label: actorLabel(user) };
  const run = (fn) => auditActor.run(actor, fn);
  const forbidden = (why = '') =>
    api
      ? apiError(403, 'forbidden', why || `role ${user.role} may not do this`)
      : html(403, page('Yetki yok', '<div class="card">Bu sayfa için yetkin yok.</div>', { session, nav, user }));

  if (user.mustChange && !PASSWORD_CHANGE_PATHS.has(path)) {
    if (api) return apiError(403, 'password_change_required', 'change the one-time password first: POST /yonetim/api/v1/hesabim/sifre');
    if (method === 'GET') return redirect('/yonetim/hesabim/');
  }

  if (method === 'GET' && (path === '/yonetim/' || path === '/yonetim')) return redirect(nav[0]?.href ?? '/yonetim/hesabim/');
  if (method === 'GET' && path === '/yonetim/api/v1/me') {
    return json(200, {
      ok: true,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, mustChange: user.mustChange, via: user.via },
      csrf: session.csrf,
      nav: nav.map(({ href, label }) => ({ href, label })),
    });
  }

  const found = findRoute(method, path);
  const allowed = (route) => {
    if (route.roles && !route.roles.includes(user.role)) return false;
    return !(route.sessionOnly && user.via === 'token');
  };
  if (method === 'GET' || method === 'HEAD') {
    if (!found) return api ? apiError(404, 'not_found') : html(404, page('Bulunamadı', `<div class="card">Sayfa bulunamadı. <a href="${esc(nav[0]?.href ?? '/yonetim/')}">Panele dön</a></div>`, { session, nav, user }));
    if (!allowed(found.route)) return forbidden(found.route.sessionOnly && user.via === 'token' ? 'API tokens may not do this, log in with a session' : '');
    return run(() => found.route.handler(ctx, request, session, found.match));
  }

  if (method !== 'POST') return api ? apiError(405, 'method_not_allowed') : html(405, 'Method not allowed', { Allow: 'GET, POST' });
  const body = await readBody(request, found?.route.maxBody ?? DEFAULT_MAX_BODY);
  if (user.via === 'session') {
    // HTML forms carry the token as a field; API clients that use the session cookie send it as X-CSRF-Token.
    const token = body.form.get('csrf') ?? request.headers.get('x-csrf-token');
    if (!sameOrigin(request) || !safeEqual(token, session.csrf)) {
      if (api) return apiError(403, 'csrf', 'missing or wrong X-CSRF-Token (GET /yonetim/api/v1/me returns it)');
      return html(403, page('Hata', '<div class="card">Güvenlik doğrulaması başarısız. Sayfayı yenileyip tekrar deneyin.</div>', { session, nav, user }));
    }
  }

  if (path === '/yonetim/cikis/' && user.via === 'session') {
    deleteSession(db, session.id);
    audit(db, 'logout', null, now(), actor);
    return redirect('/yonetim/giris/', { 'Set-Cookie': sessionCookie(request, '', 0) });
  }
  if (user.mustChange && !PASSWORD_CHANGE_PATHS.has(path)) return html(403, page('Şifre', '<div class="card">Önce geçici şifreni değiştir. <a href="/yonetim/hesabim/">Hesabım</a></div>', { session, nav, user }));
  if (!found) return api ? apiError(404, 'not_found') : html(404, page('Bulunamadı', '<div class="card">Sayfa bulunamadı.</div>', { session, nav, user }));
  if (!allowed(found.route)) return forbidden(found.route.sessionOnly && user.via === 'token' ? 'API tokens may not do this, log in with a session' : '');
  if (body.tooLarge) return api ? apiError(413, 'too_large') : html(413, page('Çok büyük', '<div class="card">Gönderilen içerik çok büyük.</div>', { session, nav, user }));
  if (api && body.json === undefined) return apiError(400, 'bad_json', 'the body is not valid JSON');
  return run(() => found.route.handler(ctx, request, session, found.match));
}
