// Shared helpers of the panel modules (server/panel/*.mjs): escaping, the HTML layout, responses, CSRF
// field, request bodies and time formatting. Plain JavaScript without TypeScript imports.
//
// A module is `{ id, nav: [{ href, label, roles }], routes: [{ method, path, roles, handler, maxBody? }] }`;
// `handler(ctx, req, session, match)` returns a Response. `path` is an exact string or a RegExp (its match is
// passed as `match`). The router (server/panel.mjs) has already checked the session, the role, the origin and
// the CSRF token of a POST, and parsed the body once (read it with formOf(req) or jsonOf(req)).

import { LOGO_MARK } from './logo.mjs';

export const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const PANEL_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
};

export function html(status, body, extra = {}) {
  return new Response(body, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...PANEL_HEADERS, ...extra } });
}

export function redirect(location, extra = {}) {
  return new Response(null, { status: 303, headers: { Location: location, ...PANEL_HEADERS, ...extra } });
}

/** JSON response of the API (`/yonetim/api/v1/...`). */
export function json(status, body, extra = {}) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...PANEL_HEADERS, ...extra } });
}

/** `{ ok: false, error, message?, ...extra }` with a status; `error` is a stable machine code. */
export const apiError = (status, error, message = '', extra = {}) => json(status, { ok: false, error, ...(message ? { message } : {}), ...extra });

export const csrfField = (session) => `<input type="hidden" name="csrf" value="${esc(session?.csrf)}">`;

export function option(value, label, selected) {
  return `<option value="${esc(value)}"${value === selected ? ' selected' : ''}>${esc(label)}</option>`;
}

/** Formats an ISO time for staff: `12.11.2026 14:03`. */
export function formatTime(iso, timeZone) {
  if (!iso) return '-';
  return new Date(iso).toLocaleString('tr-TR', { timeZone, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export const formatBytes = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)} GB` : `${Math.round(n / 1e6)} MB`);

export const isApi = (path) => path.startsWith('/yonetim/api/');

// ---- request bodies (parsed once by the router) -----------------------------------------------------------------

const bodies = new WeakMap();

/** Reads the body once: a form (URLSearchParams) or JSON. Larger than `maxBytes`: an empty form / null JSON. */
export async function readBody(request, maxBytes = 8 * 1024) {
  if (bodies.has(request)) return bodies.get(request);
  const text = await request.text();
  const type = String(request.headers.get('content-type') ?? '').toLowerCase();
  let out;
  if (type.includes('application/json')) {
    let data = null;
    if (text.length <= maxBytes) {
      try {
        data = JSON.parse(text || 'null');
      } catch {
        data = undefined;
      }
    }
    out = { form: new URLSearchParams(), json: data, tooLarge: text.length > maxBytes };
  } else {
    out = { form: text.length > maxBytes ? new URLSearchParams() : new URLSearchParams(text), json: null, tooLarge: text.length > maxBytes };
  }
  bodies.set(request, out);
  return out;
}

/** The parsed form of a POST (URLSearchParams; empty when the router has not read one). */
export const formOf = (request) => bodies.get(request)?.form ?? new URLSearchParams();
/** The parsed JSON body of a POST (null when there is none, undefined when it was not valid JSON). */
export const jsonOf = (request) => bodies.get(request)?.json ?? null;

// ---- layout ------------------------------------------------------------------------------------------------------

export const CSS = `
:root{--teal:#006D65;--teal-d:#00534E;--teal-50:#ECFAF7;--ink:#041A24;--ink-7:#3A5967;--ink-1:#E4EFF3;--ink-05:#F3F8FA;--red:#D71900;--amber:#FAEBCF;--r:.75rem;--side:15.5rem}
*{box-sizing:border-box}body{margin:0;font:16px/1.55 Figtree,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:var(--ink-05);-webkit-font-smoothing:antialiased}
a{color:var(--teal)}
body.has-side{display:grid;grid-template-columns:var(--side) minmax(0,1fr);min-height:100vh}
aside.side{background:#fff;border-right:1px solid var(--ink-1);position:sticky;top:0;height:100vh;overflow-y:auto;display:flex;flex-direction:column;padding:1rem .75rem}
.brand{display:flex;align-items:center;gap:.6rem;padding:.25rem .5rem 1rem}.brand img{width:36px;height:36px;border-radius:.5rem}
.brand strong{display:block;font-size:1rem;line-height:1.2}.brand small{display:block;font-size:.8rem;color:var(--ink-7)}
.ic{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
nav.tabs{display:flex;flex-direction:column;gap:.1rem;flex:1}
nav.tabs .grp{font-size:.75rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-7);padding:1rem .75rem .35rem}
nav.tabs .grp:first-child{padding-top:.25rem}
nav.tabs a{display:flex;align-items:center;gap:.7rem;text-decoration:none;font-weight:600;font-size:.98rem;color:var(--ink);padding:.6rem .75rem;border-radius:.6rem;min-height:44px}
nav.tabs a:hover{background:var(--ink-05)}nav.tabs a .ic{color:var(--ink-7)}
nav.tabs a[aria-current]{background:var(--teal-50);color:var(--teal-d);box-shadow:inset 3px 0 0 var(--teal)}nav.tabs a[aria-current] .ic{color:var(--teal)}
.nav-end{margin-top:auto;padding-top:.75rem;border-top:1px solid var(--ink-1);display:flex;flex-direction:column;gap:.1rem}.nav-end form{margin:0}
.nav-end button.out{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:.7rem;width:100%;cursor:pointer;font-weight:600;font-size:.98rem;color:var(--ink-7);padding:.6rem .75rem;border-radius:.6rem;min-height:44px}
.nav-end button.out:hover{background:#FBE3DF;color:#9A1200}.nav-end button.out:focus-visible,nav.tabs a:focus-visible{outline:2px solid var(--teal);outline-offset:2px}
label.menu-btn{display:none}
label.inline{flex-direction:row;align-items:center;gap:.4rem;font-size:.95rem;color:var(--ink)}.row{display:flex;gap:.5rem 1rem;align-items:center;flex-wrap:wrap}
.scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}.secret{font:600 .95rem ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--ink-05);border:1px dashed var(--teal);border-radius:.5rem;padding:.5rem .7rem;word-break:break-all;user-select:all}
main{width:100%;max-width:84rem;padding:1.75rem 2.25rem 3rem}body:not(.has-side) main{margin:0 auto}
h1{font-size:1.75rem;line-height:1.25;margin:0 0 1.1rem}
.btn{font:inherit;font-weight:600;border:1px solid var(--teal);background:var(--teal);color:#fff;border-radius:999px;padding:.45rem 1rem;cursor:pointer;text-decoration:none;display:inline-block}
.btn:hover{background:var(--teal-d)}.btn.ghost{background:#fff;color:var(--teal)}.btn.small{padding:.2rem .7rem;font-size:.85rem}
.btn.danger{background:var(--red);border-color:var(--red)}.btn.danger.ghost{background:#fff;color:var(--red)}
.card{background:#fff;border:1px solid var(--ink-1);border-radius:var(--r);padding:1.1rem 1.25rem}
.health{display:flex;flex-wrap:wrap;gap:.35rem 1.5rem;font-size:.95rem;color:var(--ink-7);margin-bottom:1.25rem}
.health b{color:var(--ink)}.warn{color:var(--red)!important}
.filters{display:flex;flex-wrap:wrap;gap:.75rem;align-items:end;margin-bottom:1.25rem}
label{display:flex;flex-direction:column;font-size:.875rem;font-weight:600;color:var(--ink-7);gap:.3rem}
input,select{font:inherit;font-size:1rem;padding:.5rem .65rem;border:1px solid #C8DFE8;border-radius:.5rem;background:#fff;color:var(--ink);min-width:0;min-height:42px}
input[type=checkbox],input[type=radio]{min-height:0;width:1.15rem;height:1.15rem;padding:0;margin:0;accent-color:var(--teal)}
label:has(>input[type=checkbox]){flex-direction:row;align-items:center;gap:.5rem;min-height:42px;font-size:.95rem;color:var(--ink)}
input:focus,select:focus,textarea:focus{outline:2px solid var(--teal);outline-offset:1px;border-color:var(--teal)}
table{width:100%;border-collapse:collapse;background:#fff;border:1px solid var(--ink-1);border-radius:var(--r);overflow:hidden}
th,td{text-align:left;padding:.75rem .85rem;border-bottom:1px solid var(--ink-1);vertical-align:top;font-size:.97rem}
th{background:var(--ink-05);color:var(--ink-7);font-size:.85rem;font-weight:700}
tbody tr:hover td{background:#FAFCFD}
td .muted,.muted{color:var(--ink-7);font-size:.9rem}
.pill{display:inline-block;border-radius:999px;padding:.1rem .6rem;font-size:.85rem;font-weight:600;background:var(--ink-1)}
.pill.new{background:var(--amber);color:#7C5500}.pill.changed{background:#FBE3DF;color:#9A1200}.pill.due,.pill.price{background:var(--amber);color:#7C5500}
h2{font-size:1.2rem;margin:1.75rem 0 .6rem}.quote{margin:.25rem 0 0;padding:.35rem .6rem;border-left:3px solid var(--ink-1);font-size:.9rem;color:var(--ink-7)}.quote.new{border-color:var(--teal)}
td a{word-break:break-word}th.w-reason{width:28%}.pill.handled{background:var(--teal-50);color:var(--teal-d)}.pill.customer{background:var(--teal);color:#fff}
.actions{display:flex;flex-wrap:wrap;gap:.3rem}.actions form{margin:0}
details{margin-top:1.25rem}summary{cursor:pointer;font-weight:600;color:var(--teal)}
.pager{display:flex;gap:.5rem;align-items:center;margin-top:1rem}
.login{max-width:24rem;margin:12vh auto;padding:0 1rem}.login .card{padding:1.5rem}.login img{width:48px;height:48px;border-radius:.6rem;display:block;margin-bottom:.75rem}.login form{display:flex;flex-direction:column;gap:.9rem}
.msg{padding:.6rem .8rem;border-radius:.5rem;background:var(--amber);margin-bottom:1rem}.msg.ok{background:var(--teal-50)}.msg.err{background:#FBE3DF;color:#7A0E00}
pre{white-space:pre-wrap;word-break:break-word;font-size:.8rem;margin:.3rem 0 0}
textarea{font:14px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;padding:.5rem .6rem;border:1px solid #C8DFE8;border-radius:.5rem;width:100%;color:var(--ink);background:#fff}
.field{margin-bottom:.9rem}.field input,.field textarea{width:100%}.field textarea{font-family:inherit;font-size:1rem;line-height:1.5}.editor-body textarea{font:14px/1.6 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.count{font-size:.75rem;color:var(--ink-7);align-self:flex-end}.count.over{color:var(--red);font-weight:700}
.field-head{display:flex;justify-content:space-between;gap:.5rem}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:1rem}.editor-body textarea{min-height:32rem}
.preview{background:#fff;border:1px solid var(--ink-1);border-radius:var(--r);padding:.5rem 1rem;max-height:40rem;overflow:auto;font-size:.95rem}
.preview h2{font-size:1.15rem}.preview h3{font-size:1rem}.preview blockquote{margin:.5rem 0;padding:.3rem .7rem;border-left:3px solid var(--teal);background:var(--teal-50)}
.tok{background:var(--amber);border-radius:.25rem;padding:0 .2rem;font-size:.85em}
.faq{border:1px solid var(--ink-1);border-radius:.5rem;padding:.6rem;margin-bottom:.6rem;background:#fff}
.faq .row{display:flex;gap:.5rem;align-items:center;flex-wrap:wrap}.faq .row input[type=number]{width:4.5rem}
ul.errs{margin:.3rem 0 0;padding-left:1.2rem}.sticky{position:sticky;bottom:0;background:var(--ink-05);padding:.6rem 0;border-top:1px solid var(--ink-1)}
.log{background:#041A24;color:#E4EFF3;border-radius:.5rem;padding:.6rem .8rem;max-height:30rem;overflow:auto}
.pill.queued{background:var(--ink-1)}.pill.running{background:var(--amber);color:#7C5500}.pill.done{background:var(--teal-50);color:var(--teal-d)}.pill.failed{background:#FBE3DF;color:#9A1200}.pill.live{background:var(--teal);color:#fff}
p.lead{color:var(--ink-7);max-width:46rem;margin:-.4rem 0 1rem}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.btn[disabled]{opacity:.45;cursor:not-allowed}.inline-form{margin-top:.5rem}
ol.how{list-style:none;margin:0 0 1.25rem;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(15.5rem,1fr));gap:.75rem}
ol.how li{background:#fff;border:1px solid var(--ink-1);border-radius:var(--r);padding:.85rem 1rem;display:flex;flex-direction:column;gap:.35rem;font-size:.95rem}
ol.how li.you{border-color:var(--teal);box-shadow:inset 0 0 0 1px var(--teal)}ol.how .row{gap:.5rem;flex-wrap:nowrap}
ol.how .n{display:inline-flex;flex:none;width:1.7rem;height:1.7rem;border-radius:50%;background:var(--teal-50);color:var(--teal-d);font-weight:700;align-items:center;justify-content:center;font-size:.85rem}
ol.how .meta{margin-top:auto;padding-top:.35rem;font-size:.85rem;color:var(--ink-7)}ol.how .meta b{color:var(--ink);word-break:break-word}
ol.flow{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:.25rem;align-items:center}
ol.flow li{width:1.55rem;height:1.55rem;border-radius:50%;background:var(--ink-1);color:var(--ink-7);font-size:.75rem;font-weight:700;display:inline-flex;align-items:center;justify-content:center}
ol.flow li.done{background:var(--teal);color:#fff}ol.flow li.now{background:#9A6A00;color:#fff}ol.flow li.fail{background:var(--red);color:#fff}
ol.flow.big{gap:.4rem;margin:0 0 1rem}ol.flow.big li{width:auto;height:auto;border-radius:999px;padding:.25rem .75rem .25rem .3rem;gap:.4rem;font-size:.85rem}
ol.flow.big li span{display:inline-flex;width:1.35rem;height:1.35rem;border-radius:50%;align-items:center;justify-content:center;background:rgba(255,255,255,.28)}ol.flow.big li.todo span{background:#fff}
.start h2{margin-top:0}.start label{max-width:40rem}.start select{width:100%}ul.why{color:#7A0E00}
details.reserve,details.reject{margin-top:.75rem}details.settings{margin-top:2rem}details.settings .card{margin-top:.6rem}
details.step-sec{background:#fff;border:1px solid var(--ink-1);border-radius:var(--r);margin-top:.75rem}details.step-sec>summary{padding:.8rem 1rem;font-size:1.05rem;color:var(--ink)}
details.step-sec .sec-body{padding:0 1rem 1rem}details.step-sec h3{font-size:1rem;margin:1.1rem 0 .4rem}
.actions-card{margin:0 0 1rem}.actions-card form{margin:0}.actions-card textarea{font-family:inherit;font-size:1rem}
dl.kv{display:grid;grid-template-columns:max-content 1fr;gap:.3rem 1rem;margin:.25rem 0}dl.kv dt{color:var(--ink-7);font-weight:600;font-size:.9rem}dl.kv dd{margin:0;word-break:break-word}
ul.plain{list-style:none;padding-left:0}ul.claims{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:.5rem}
li.claim{border:1px solid var(--ink-1);border-radius:.6rem;padding:.6rem .8rem}li.claim.unsupported{border-color:#F0B9B0;background:#FFF7F5}li.claim.flagged{border-color:#EBCB8B;background:#FFFBF2}li.claim p{margin:.35rem 0}
li.claim .vote{font-size:.9rem}.engine-msg{margin-top:.35rem;font-size:.92rem;word-break:break-word}.preview.draft{max-height:none}
@media (max-width:900px){
 body.has-side{display:block}
 aside.side{position:sticky;top:0;z-index:10;height:auto;max-height:100vh;padding:.5rem 1rem;border-right:0;border-bottom:1px solid var(--ink-1)}
 .brand{padding:.25rem 0}.brand small{display:none}
 label.menu-btn{display:inline-flex;flex-direction:row;align-items:center;gap:.4rem;margin-left:auto;min-height:44px}
 nav.tabs{display:none;padding:.25rem 0 .5rem}.nav-toggle:checked~nav.tabs{display:flex}
 .nav-end{margin-top:.5rem}
 main{padding:1.25rem 1.25rem 2.5rem}
}
@media (max-width:760px){
 table,thead,tbody,tr,td{display:block}thead{display:none}tr{border-bottom:6px solid var(--ink-05)}
 td{border:0;padding:.3rem .8rem}td:first-child{padding-top:.7rem}td:last-child{padding-bottom:.8rem}
 td[data-l]::before{content:attr(data-l);display:block;font-size:.78rem;font-weight:600;color:var(--ink-7)}td[data-l]:empty{display:none}
 .filters label{flex:1 1 45%}
 .btn{min-height:44px;display:inline-flex;align-items:center;justify-content:center}input,select{min-height:44px}label.inline{min-height:44px}
 main{padding:1rem 1rem 2.5rem}h1{font-size:1.5rem}
 input[type=checkbox]{min-height:0;width:1.25rem;height:1.25rem;margin:0}.filters label:has(>input[type=checkbox]){flex-direction:row;align-items:center;gap:.5rem;min-height:44px;font-size:.9rem;color:var(--ink)}
 .sticky .muted{display:none}
 .grid2{grid-template-columns:1fr}
 ol.how{grid-template-columns:1fr;gap:.4rem}ol.how li{padding:.6rem .8rem;gap:.2rem;font-size:.9rem}ol.how .meta{padding-top:.1rem}dl.kv{grid-template-columns:1fr}dl.kv dt{margin-top:.4rem}
 table.runs td{padding:.25rem .8rem}table.runs td:first-child{padding-top:.7rem}table.runs td:last-child{padding-bottom:.8rem}
 details.step-sec .sec-body{padding:0 .75rem .75rem}
}`;

/**
 * The page layout. `nav`: the nav items the user may see (the router puts them on ctx.nav); `scripts`: extra
 * same-origin script URLs; `head`: extra head markup (e.g. a meta refresh while a job runs).
 */
// Sidebar icons: inner markup of Lucide icons (lucide-static 1.67.0, ISC licence, https://lucide.dev).
const ICONS = {
  inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  trend: '<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',
  file: '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  checks: '<path d="M13 5h8"/><path d="M13 12h8"/><path d="M13 19h8"/><path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/>',
  rocket: '<path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09"/><path d="M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05"/>',
  history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>',
  settings: '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/>',
  user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  logout: '<path d="m16 17 5-5-5-5"/><path d="M21 12H9"/><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>',
  menu: '<path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/>',
  sparkles: '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>',
  dot: '<circle cx="12" cy="12" r="3"/>',
};
const icon = (name) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] ?? ICONS.dot}</svg>`;

// Sidebar groups and order by screen href (key order = sidebar order); a screen not listed here lands in "Diğer".
const NAV_META = {
  '/yonetim/basvurular/': { group: 'Günlük', icon: 'inbox' },
  '/yonetim/icerik/': { group: 'Site', icon: 'file' },
  '/yonetim/yapay-zeka/': { group: 'Site', icon: 'sparkles' },
  '/yonetim/eksikler/': { group: 'Site', icon: 'checks' },
  '/yonetim/rakamlar/': { group: 'Site', icon: 'trend' },
  '/yonetim/yayinlar/': { group: 'Site', icon: 'rocket' },
  '/yonetim/kullanicilar/': { group: 'Yönetim', icon: 'users' },
  '/yonetim/kayitlar/': { group: 'Yönetim', icon: 'history' },
  '/yonetim/ayarlar/': { group: 'Yönetim', icon: 'settings' },
};
const GROUP_ORDER = ['Günlük', 'Site', 'Yönetim', 'Diğer'];
const NAV_ORDER = Object.keys(NAV_META);

function sideNav(nav, here) {
  const groups = new Map(GROUP_ORDER.map((g) => [g, []]));
  const rank = (href) => { const i = NAV_ORDER.indexOf(href); return i < 0 ? NAV_ORDER.length : i; };
  for (const item of [...nav].sort((a, b) => rank(a.href) - rank(b.href))) groups.get(NAV_META[item.href]?.group ?? 'Diğer').push(item);
  return [...groups]
    .filter(([, items]) => items.length)
    .map(([g, items]) => `<div class="grp">${g}</div>${items.map(({ href, label }) => `<a href="${href}"${href === here ? ' aria-current="page"' : ''}>${icon(NAV_META[href]?.icon)}<span>${label}</span></a>`).join('')}`)
    .join('');
}

export function page(title, body, { session = null, current = '', nav = [], scripts = [], head = '', user = null } = {}) {
  const logout = session && !session.token ? `<form method="post" action="/yonetim/cikis/">${csrfField(session)}<button class="out">${icon('logout')}<span>Çıkış</span></button></form>` : '';
  const here = current || '';
  const tabs = session && nav.length ? sideNav(nav, here) : '';
  const account = session && user && user.via !== 'token' ? `<a class="me" href="/yonetim/hesabim/"${here === '/yonetim/hesabim/' ? ' aria-current="page"' : ''} title="Hesabım">${icon('user')}<span>${esc(user.name)}</span></a>` : '';
  // Left sidebar on wide screens; on a phone it folds behind a "Menü" toggle (a checkbox, no script).
  const side = tabs || account
    ? `<aside class="side"><input type="checkbox" id="nav-toggle" class="nav-toggle" hidden><div class="brand row"><img src="${LOGO_MARK}" alt=""><span><strong>Campus Global</strong><small>Yönetim paneli</small></span><label for="nav-toggle" class="btn ghost small menu-btn">${icon('menu')}Menü</label></div><nav class="tabs">${tabs}<div class="nav-end">${account}${logout}</div></nav></aside>`
    : '';
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>${esc(title)} | Campus Global yönetim</title><style>${CSS}</style>${head}</head>
<body${side ? ' class="has-side"' : ''}>${side}
<main>${body}</main>${scripts.map((s) => `<script src="${esc(s)}" defer></script>`).join('')}</body></html>`;
}

/** The layout with the request's nav (ctx.nav) and session filled in. */
export const layout = (ctx, title, body, opts = {}) => page(title, body, { session: ctx.session, nav: ctx.nav ?? [], user: ctx.user ?? null, ...opts });

export const notFound = (ctx, text = 'Sayfa bulunamadı.') => html(404, layout(ctx, 'Bulunamadı', `<div class="card">${esc(text)}</div>`));
