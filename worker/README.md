# /api/lead Worker (WP-14)

`POST /api/lead` receives the leads of every site form (`LeadForm`, `QuestionForm`, calculators) and hands
them to the CRM and/or Make.com. Everything else is served by the static assets binding.

```
worker/index.ts            entry: /api/lead -> lead.ts, other /api/* -> 404, rest -> env.ASSETS.fetch
worker/lead.ts             parse + validate + sinks + retry (no Cloudflare types, injectable fetch)
worker/wrangler.dev.jsonc  LOCAL wrangler dev only
tests/worker-lead.test.ts  unit tests (vitest), fetch and sleep are injected
```

## Request contract

Two body formats, at most 16 KB, same-origin only (a cross-site `Origin` gets 403; no `Origin` passes, for curl).

1. JSON (the browser client, `src/lib/lead/client.ts`): the payload of plan 11.1
   (`lead_id, created_at, site, form, placement, page{path,template,title}, fields{name,phone,program,country,who,office,preferred_day}, calc, consent, attribution, hp`).
2. `application/x-www-form-urlencoded` (a form posted without JS): flat keys
   `form, placement, page_path, template, lead_id, who, name, phone, program, country, office, preferred_day, kvkk, calc, hp`.
   `kvkk` is `1` or `true`; `calc` is a JSON string (calc, eligibility and yks-robot forms only).

Form kinds: `lead, soru, calc, eligibility, office, yks-robot`. `yks-robot` is the YKS robot's gate
(/araclar/yks-ile-almanya-tercih-robotu/): it has no checkbox, the page shows a KVKK notice line and the
JSON payload sends `consent.kvkk_notice_accepted: true`, which is the same consent check every JSON form passes.
Its no-JS form POST (the gate form and the `<noscript>` copy) carries a hidden `kvkk=1` for the same notice line,
plus `program=universite`, `country=Almanya` and `who`. The gate has Avrupa Göç's two steps; the step-2 answers
(e-mail, high school type, English level) have no flat field here, so they travel as `calc.profile`
(`{ email, highSchoolType, englishLevel }`, null on a card question from a returning visitor).

Order of checks: method (405), origin (403), production config (503), media type (415), size (413),
JSON syntax (400), honeypot, fields, rate limit (429), Turnstile (400), delivery.

| Case | JSON request | Form post |
|---|---|---|
| Honeypot `hp` filled | `200 {ok:true, leadId, duplicate:false}`, nothing forwarded | `303`, nothing forwarded |
| Name under 2 chars, bad phone, no KVKK | `400 {ok:false, error, fields:[...]}` | `400` Turkish HTML page with the phone number |
| Delivered | `200 {ok, leadId, duplicate}` | `303 /tesekkurler/?f=<form>` |
| Delivery failed (sink unreachable) | `502`, `Retry-After: 60` | `502` HTML page |
| Production without a real `LEAD_MODE` | `503 {error:"not_configured"}` | `503` HTML page |

The client treats a 4xx (except 408 and 429) as final and does not queue it; 5xx, 408 and 429 are queued and
retried. For that reason a CRM 4xx (wrong secret or body shape: our fault) is answered with 502, never with 4xx.

Phone rule: `src/lib/lead/validate.ts` `nationalPhone()` (imported, so browser and Worker cannot drift). Stored as
`+90XXXXXXXXXX`. `lead_id` from the client is kept if it matches `^[A-Za-z0-9._-]{8,64}$`, else the Worker makes a UUID.

## Modes (`LEAD_MODE`)

| Mode | Behaviour |
|---|---|
| `sink` | Logs `lead_sink` with the phone masked (`+90********67`) and no name, answers 200. Default outside production. |
| `make` | POSTs the normalised lead (flat camelCase, see `toMakeBody`) to `MAKE_HOOK_URL`. |
| `crm` | POSTs to `CRM_URL` with `Authorization: Bearer ${CRM_SECRET}` and `Idempotency-Key: <lead_id>`. |
| `both` | CRM decides the answer; Make is a best-effort copy during the migration. |
| `db` | Self-hosted server only (`server/`, see README-KURULUM.md): the lead is stored in SQLite first (injected `Deps.store`), the answer is 200 at once, an outbox forwards it to the office e-mail, Make and the CRM with retries. Without a store (a Worker) `db` answers 503. A store error answers 502 so the client queues the lead. |

Retry: up to 3 attempts per sink (the first plus two retries, 300 ms and 900 ms backoff, 5 s timeout each) on
5xx, 408, 429, network errors and timeouts. Any other status is final. The worst case is about 17 s.

Fail closed: with `DEPLOY_ENV=production`, any `LEAD_MODE` other than `make`, `crm`, `both` or `db` (unset, `sink`, a typo)
answers 503 and logs `lead_config_error`. `crm` without `CRM_URL`/`CRM_SECRET` also answers 503.

## Configuration

| Name | Kind | Meaning |
|---|---|---|
| `LEAD_MODE` | var | see above |
| `DEPLOY_ENV` | var | `production` arms the fail-closed rule |
| `CRM_URL` | var | CRM webhook, for example `https://portal.campusglobal.com.tr/api/webhooks/leads` (TODO(client), Q1) |
| `CRM_SECRET` | secret | `npx wrangler secret put CRM_SECRET`. Never in a file. |
| `CRM_FORM_SITE` | var, optional | CRM `formSite`. Default `CampusGlobal` is an assumption (Q1). |
| `CRM_SOURCE` | var, optional | CRM `source`. Omitted from the body when unset (Q1). |
| `MAKE_HOOK_URL` | secret | `make` and `both` modes |
| `TURNSTILE_SECRET` | secret, optional | When set, a valid Turnstile token becomes mandatory (`turnstile_token` or `cf-turnstile-response`). The forms render the widget only when `PUBLIC_TURNSTILE_SITE_KEY` is set at build time (`LeadHidden.astro`, off by default), so set both or neither. |
| `RATE_LIMITER` | binding, optional | Workers Rate Limiting (`ratelimits` in the wrangler config), key is `CF-Connecting-IP` (the self-hosted server injects `Deps.clientIp` from its trusted proxy header and an in-memory limiter). A throwing limiter never loses a lead. |

### CRM body (Q1 is open)

The only written contract on disk is the Apply2Campus referral body (`Apply2Campus/lib/campus-crm-referral.ts`), so
`toCrmBody()` follows it: `firstName, lastName, fullName, phone, formKind:"WEB_FORM", formSite, scenario:"site-<form>",
message, pageUrl` plus `referrer` (influencer ref) and `source` when known. `message` is a Turkish staff summary
(page, section, who, program, country, office, preferred day, campaign, calc JSON, lead id). Header `x-make-scenario`
is `campusglobal-site-<form>`. The CRM owner must confirm field names, the allowed `formSite` and `source` values,
the dedupe key and the rate limit before `crm` mode goes live. Until then production cannot go live: `sink` fails closed
in production, and `crm` needs the confirmed contract.

## For WP-17 (wrangler configs)

Add to `preview/wrangler.jsonc` and `wrangler.jsonc` (shape verified against `wrangler/config-schema.json` 4.151.1):

```jsonc
"main": "./worker/index.ts",            // path relative to that config file (preview/ needs "../worker/index.ts")
"assets": {
  "directory": "./dist",                // keep what is there
  "binding": "ASSETS",
  "run_worker_first": ["/api/*"]        // only /api/* invokes the Worker; other paths never run it
},
"vars": { "LEAD_MODE": "sink", "DEPLOY_ENV": "preview" }   // production: "crm" | "make" | "both" and "production"
```

`run_worker_first` is a documented assets option (the schema lists it as an array of patterns or a boolean). With a
pattern list, static responses do not pass through the Worker, so `_headers` and `_redirects` keep applying to them
(checked locally with `wrangler dev`: `/favicon.ico` carried the `_headers` rules). Re-run the header and redirect smoke on
the real deploy anyway (C#29).

Compatibility date: the local workerd of wrangler 4.151.1 refuses dates after `2026-10-19`
("newest date supported by this server binary"), so `worker/wrangler.dev.jsonc` uses `2026-10-19`. A real config with
`main` and date `2026-11-02` is likely to work only on Cloudflare, not in local `wrangler dev`. Not verified on Cloudflare.

## Local tests

```sh
npx vitest run tests/worker-lead.test.ts            # unit tests, no network
npx wrangler dev -c worker/wrangler.dev.jsonc --port 8791 --ip 127.0.0.1

curl -i -X POST localhost:8791/api/lead -H 'Content-Type: application/json' \
  -d '{"form":"lead","fields":{"name":"Ayşe Yılmaz","phone":"05321234567"},"consent":{"kvkk_notice_accepted":true}}'
curl -i -X POST localhost:8791/api/lead -d 'form=lead&name=Ay%C5%9Fe+Y%C4%B1lmaz&phone=05321234567&kvkk=1&hp='   # 303

# fail closed
npx wrangler dev -c worker/wrangler.dev.jsonc --var DEPLOY_ENV:production                                    # 503
# CRM mode against a mock that answers 502, 502, 200 (3 attempts)
npx wrangler dev -c worker/wrangler.dev.jsonc --var DEPLOY_ENV:production --var LEAD_MODE:crm \
  --var CRM_URL:http://127.0.0.1:18799/api/webhooks/leads --var CRM_SECRET:local-test
```

Full-site local test: `npx astro build --outDir <dir>` then `wrangler dev -c worker/wrangler.dev.jsonc --assets <dir>`.
