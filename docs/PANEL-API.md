# Panel API (v1)

Bu belge `/yonetim/api/v1/` altındaki JSON uçlarını anlatır. Panelin kendi ekranları (`/yonetim/...`) aynı
verileri sunucuda üretilen HTML olarak gösterir; başka bir panel ya da bir betik bu uçları kullanır.
Her modül kendi bölümünü buraya ekler (modül sözleşmesi: `server/panel/ui.mjs`, yönlendirici: `server/panel.mjs`).

## Genel kurallar

- **Adres:** `https://<site>/yonetim/api/v1/...`. Caddy'nin ilk kilidi (`basic_auth`, README-KURULUM.md) oturum
  çereziyle gelen isteklerde geçerlidir (`curl -u yonetim:BIRINCI-SIFRE ...`); Bearer anahtarlı API istekleri bu
  kilitten geçmez, çünkü ikisi aynı `Authorization` başlığını kullanır.
- **Kimlik:** iki yol.
  - **API anahtarı (başka panel, betik):** `Authorization: Bearer cgp_...`. Anahtarı bir yönetici panelde
    Kullanıcılar > API anahtarları bölümünde oluşturur; yalnız o an bir kez görünür, sunucuda özeti saklanır. Her
    anahtarın kendi rolü vardır. Yalnız `/yonetim/api/v1/*` altında geçer (HTML ekranlarında geçmez). Bilinmeyen ya
    da iptal edilmiş anahtar: `401 bad_token`.
  - **Oturum çerezi** `cg_panel`: `POST /yonetim/giris/` (form alanları `email`, `password`).
  Kimlik yoksa her uç `401 {"ok":false,"error":"unauthenticated"}` döner, giriş sayfasına yönlendirmez.
- **CSRF:** çerezle yapılan her `POST` isteği `X-CSRF-Token` başlığını taşır; değeri `GET /yonetim/api/v1/me`
  cevabındaki `csrf`. `Origin` başlığı varsa sitenin adresiyle aynı olmalı. Bearer anahtarı ile CSRF gerekmez.
- **Gövde:** `Content-Type: application/json`. Geçersiz JSON: `400 bad_json`. Büyük gövde: `413 too_large`
  (içerik kaydında sınır 2 MB, diğerlerinde 8 KB).
- **Hata biçimi:** `{"ok":false,"error":"<kod>","message":"...","errors":[{"field","message"}]}`. `error` sabit bir
  makine kodudur; `message` İngilizce, `errors[].message` editör için Türkçedir.
- **Roller:** `admin` (her şey: başvurular, kullanıcılar, anahtarlar, kayıtlar, ayarlar, yayına geri dönüş),
  `editor` (içerik düzenleme ve yayın, eksikler, rakam işaretleri), `viewer` (yalnız okuma). Yetkisiz rol:
  `403 forbidden`. Kullanıcı ve anahtar yönetimi ile şifre değiştirme anahtarla yapılamaz, oturum ister
  (`403 forbidden`, mesaj "API tokens may not do this").
- **Geçici şifre:** yeni hesap ya da sıfırlanan şifre ilk girişte değiştirilmeli; o zamana kadar her uç
  `403 password_change_required` döner (yalnız `me` ve `hesabim/sifre` açık).
- **İşler:** içerik değiştiren her uç `202` ile bir **iş** (job) döner; işi derleyici servisi (`server/builder.mjs`)
  sırayla çalıştırır. Durumu `GET /yonetim/api/v1/isler/<id>` ile izle: `queued` -> `running` -> `done` | `failed`
  (`cancelled` yalnız sıradayken). Bir iş başarısızsa canlı site değişmez.
- **Çakışma:** sayfa okurken gelen `blob` (dosyanın git blob kimliği) kaydederken `baseBlob` olarak geri gönderilir.
  Dosya bu arada değiştiyse `409 conflict` ve `currentBlob` döner; sayfayı yeniden oku, değişikliği tekrar uygula.
  Derleyici aynı kontrolü işi çalıştırırken bir kez daha yapar.

## Oturum

### `GET /yonetim/api/v1/me`

Rol: herkes. Cevap:

```json
{ "ok": true, "user": { "id": 1, "name": "Yönetici", "email": "admin@campusglobal.local", "role": "admin",
  "mustChange": false, "via": "session" },
  "csrf": "<token>", "nav": [{ "href": "/yonetim/basvurular/", "label": "Başvurular" }] }
```

Anahtarla: `user.id` `null`, `user.name` `"API: <anahtar adı>"`, `via: "token"`, `csrf: null`.

Örnekler (anahtarla):

```sh
TOKEN=cgp_...   # Kullanıcılar > API anahtarları
curl -s -H "Authorization: Bearer $TOKEN" https://campusglobal.com.tr/yonetim/api/v1/me
curl -s -H "Authorization: Bearer $TOKEN" "https://campusglobal.com.tr/yonetim/api/v1/icerik?q=erasmus" | jq '.pages[0]'
# Bir sayfanın lead cümlesini değiştir (editor ya da admin anahtarı):
BLOB=$(curl -s -H "Authorization: Bearer $TOKEN" "https://campusglobal.com.tr/yonetim/api/v1/icerik/sayfa?path=/rehber/erasmus/" | jq -r .page.blob)
curl -s -X POST -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d "{\"path\":\"/rehber/erasmus/\",\"baseBlob\":\"$BLOB\",\"fields\":{\"lead\":\"Yeni giriş cümlesi.\"}}" \
  https://campusglobal.com.tr/yonetim/api/v1/icerik/sayfa
curl -s -H "Authorization: Bearer $TOKEN" https://campusglobal.com.tr/yonetim/api/v1/isler/12 | jq '.job.status'
```

### `POST /yonetim/api/v1/hesabim/sifre`

Rol: herkes, yalnız oturumla. Gövde `{ "current": "...", "new": "en az 10 karakter" }`: `200 { ok }`, `422 invalid
{ errors }`. Kişinin diğer oturumları kapanır.

## İçerik (`server/panel/icerik.mjs`)

Sayfalar `src/content/pages/**/*.md`, SSS dosyaları `src/content/faqs/<ref>.json`. Panelden değişen alanlar:
`title`, `description`, `h1`, `lead`, `cardTitle`, `cardText`, Markdown gövde (`body`), `sections.faqs` sırası,
SSS metinleri (`q`, `a`) ve `reviewed`. `headTerm` salt okunur. Uzunluk sınırları `src/content.config.ts` içinden okunur
(`limits`).

### `GET /yonetim/api/v1/icerik`

Rol: herkes. Sorgu: `q` (adres, başlık, h1, headTerm, kayıt no içinde arar), `aile` (`rehber`, `uni`, `yl`, `dil`,
`okullar`, `pillars`, `lise-yaz`, `sert-ws-wt`, `sinav`, `fiyatlar`, `araclar`, `offices`, `topluluk`, `core`),
`eksik=1` (dataGaps dolu), `gozden=1` (reviewBy geçmiş), `taslak=1` (panel taslağı), `sayfa` (1'den), `limit` (en çok 1000, varsayılan 100).

```json
{ "ok": true, "total": 551, "page": 1, "limit": 100, "families": { "rehber": "Rehber" }, "liveRelease": "20261113-010406",
  "pages": [{ "path": "/rehber/erasmus/", "file": "src/content/pages/rehber/erasmus.md", "family": "rehber", "template": "T09",
              "register": "R123", "title": "...", "h1": "...", "headTerm": "erasmus nedir", "dataGaps": [], "draft": false,
              "reviewBy": "2027-01-01", "reviewPassed": false, "updatedDate": "2026-11-12", "noindex": false, "error": null }] }
```

Hata: `503 content_disabled` (`REPO_DIR` tanımlı değil).

### `GET /yonetim/api/v1/icerik/sayfa?path=/rehber/erasmus/`

Rol: herkes. Bir sayfanın tamamı: liste alanları, `blob`, `fields` (düzenlenebilir alanlar), `body`, `faqs`
(`ref`, `file`, `blob`, `q`, `a`, `reviewed`, `scope`, `missing`, `broken`), `limits` ve bu sayfa için sıradaki ya da
çalışan işler (`openJobs`). Hata: `404 not_found`.

### `POST /yonetim/api/v1/icerik/sayfa`

Rol: `admin`, `editor`. Gövde (gönderilmeyen alan değişmez):

```json
{ "path": "/rehber/erasmus/", "baseBlob": "<blob>",
  "fields": { "lead": "Yeni giriş cümlesi." }, "body": "...Markdown...",
  "faqs": [{ "ref": "rehber/erasmus--2", "baseBlob": "<faq blob>", "q": "...", "a": "...", "reviewed": true },
           { "q": "Yeni soru?", "a": "Yeni cevap.", "reviewed": false },
           { "ref": "rehber/erasmus--1", "baseBlob": "<faq blob>", "q": "...", "a": "...", "remove": true }],
  "bumpUpdated": true }
```

- `faqs` gönderilirse sayfadaki SSS'lerin hepsi `ref` ile listede olmalı; dizideki sıra yeni sıradır.
  - **Ekleme:** `ref` olmadan `{ q, a, reviewed }`. Dosya `src/content/faqs/<klasör>/<sorudan-kısa-ad>.json` olarak
    açılır (klasör: sayfanın mevcut SSS klasörü, yoksa sayfa ailesinden), `scope: [sayfa]`, `source: "new"`.
    `reviewed: false` olan SSS üretimde görünmez (önizlemede görünür); yayında görünmesi için `true` gönder.
  - **Kaldırma:** `"remove": true`. Başka sayfa bu SSS'i listelemiyorsa dosyası silinir; listeliyorsa yalnız bu sayfa
    `scope` alanından çıkar.
- `bumpUpdated` (varsayılan `true`): `updatedDate` bugüne çekilir.
- Kontroller (ucuz olanlar; asıl söz derleyicinin üretim kontrollerinde): uzunluk sınırları, boş alan, tek satır,
  uzun tire (U+2014) yok, `{{fact:konu.anahtar}}` ve `[[facts:konu]]` etiketleri `src/content/facts` içinde var,
  bozuk etiket yok, gövdedeki iç bağlantılar canlı yayında ya da içerikte var.

Cevaplar: `202 { ok, job: { id, url }, files, warnings }`, `200 { ok, job: null, message: "no change" }`,
`409 conflict { errors, currentBlob }`, `422 invalid { errors, warnings }`, `404 not_found`.

### `POST /yonetim/api/v1/icerik/dogrula`

Rol: herkes. Gövde `POST .../sayfa` ile aynı; iş açmadan yalnız kontrol eder:
`200 { ok, status: "ok"|"nochange"|"invalid"|"conflict"|"not_found", errors, warnings, files }`.

### `GET /yonetim/api/v1/icerik/gecmis?path=/rehber/erasmus/`

Rol: herkes. Dosyanın `git log` kaydı (en yeni önce, en çok 30):
`200 { ok, path, file, history: [{ commit, author, email, at, subject }] }`. Hata: `503 git_unavailable`, `404 not_found`.

### `POST /yonetim/api/v1/icerik/surume-don`

Rol: `admin`, `editor`. Gövde `{ "path", "baseBlob", "commit" }` (`commit`: geçmişteki 40 karakterlik kimlik).
Sayfa dosyasını o commit'teki hâline döndüren bir `revert-page` işi açar: `202 { ok, job }`.
Hata: `409 conflict`, `422 unknown_commit`, `404 not_found`. Sayfanın o sürümde listelediği SSS dosyaları da o
sürümdeki hâline döner; o sürümden sonra eklenen ve başka sayfanın kullanmadığı SSS dosyaları silinir. Ortak bir
SSS başka sayfalarda da değişir.

### `POST /yonetim/api/v1/icerik/yeni`

Rol: `admin`, `editor`. Gövde:

```json
{ "templatePath": "/rehber/erasmus/", "path": "/rehber/yeni-konu/", "title": "Yeni konu | Campus Global",
  "description": "70-155 karakter", "h1": "10-90 karakter", "headTerm": "yeni konu", "keepBody": true }
```

Şablon sayfanın kopyası olarak bir `create-page` işi açar. Yeni sayfa şablonun klasörüne
(`src/content/pages/rehber/yeni-konu.md`) yazılır, `dataGaps: ["panel-draft"]` ile **taslak** başlar (üretimde
görünmez), `src/data/register.json` sonuna bir sonraki boş `R` numarasıyla, `src/data/seo/keyword-targets.json`
içine `headTerm` birincil kelime olarak eklenir. Şablona ait olanlar kopyalanmaz: SSS listesi, supportingTerms,
legacyPaths, mergedFrom, kart metinleri. Hata `422 invalid` + `errors`: adres biçimi, adres dolu, adres bir
yönlendirmenin kaynağı, headTerm başka sayfanın, uzunluklar.

### `POST /yonetim/api/v1/icerik/yayina-al`

Rol: `admin`, `editor`. Gövde `{ "path", "baseBlob" }`. `dataGaps` listesinden `panel-draft` işaretini kaldıran bir
düzenleme işi açar: `202 { ok, job, stillHidden }` (`stillHidden: true`: başka eksik veri işaretleri kaldı, sayfa
yine görünmez). Hata: `422 not_draft`, `409 conflict`.

## İşler ve yayınlar (`server/panel/yayinlar.mjs`)

### `GET /yonetim/api/v1/isler`

Rol: herkes. Sorgu: `status`, `type`, `target` (sayfa adresi ya da yayın), `limit` (en çok 200), `offset`.

```json
{ "ok": true, "total": 12, "limit": 50, "offset": 0,
  "builder": { "alive": true, "at": "2026-11-13T01:05:00.000Z", "busyWith": null, "queued": 0 },
  "jobs": [{ "id": 12, "type": "publish-edit", "status": "done", "target": "/rehber/erasmus/",
             "author": { "name": "...", "email": "..." }, "createdAt": "...", "startedAt": "...", "finishedAt": "...",
             "heartbeatAt": "...", "error": null, "gateLines": [], "result": { "commit": "...", "release": "20261113-010406" } }] }
```

İş türleri: `publish-edit`, `create-page`, `revert-page`, `rollback`, `rebuild`, `insights`, `engine-step`,
`engine-approve`, `engine-reject`, `engine-topics` (Yapay zekâ ile yazı; hedefleri `engine:<çalışma>`).
`builder.alive`: derleyici son 2 dakikada sinyal verdi.

### `GET /yonetim/api/v1/isler/<id>`

Rol: herkes. Bir iş, kaydıyla (`log`, son 200 satır). Başarısız işte `error` (kısa sebep), `gateLines` (geçmeyen
kontrol satırları) ve `result.revertedBy` (geri alma commit'i). `result` alanları türüne göre: `commit`, `preHead`,
`files`, `release`, `previous`, `noChange`, `registerId`, `file`, `webServerReloadNeeded`, `appRestartNeeded`,
`insights`, `indexNow`, `ms`, `runId`, `step`, `nextJob`, `removed`, hata kodu `code` (`conflict`, `dirty`, `disk`,
`gate`, `timeout`, `failed`, `engine`, `engine-blocked`).

### `POST /yonetim/api/v1/isler/<id>/iptal`

Rol: `admin`. Yalnız sıradaki iş: `200 { ok }`, değilse `409 not_queued`.

### `GET /yonetim/api/v1/yayinlar`

Rol: `admin`. `{ ok, live, releases: [{ release, live, info }], builder }`; `info` yayının `RELEASE.json` dosyası
(`commit`, `builtAt`, `node`, süreler).

### `POST /yonetim/api/v1/yayinlar/geri-don`

Rol: `admin`. Gövde `{ "release": "20261112-101500" }`. `current` bağlantısını o yayına çeviren bir `rollback` işi:
`202 { ok, job }`; bilinmeyen yayın `404 unknown_release`. Depo değişmez; bir sonraki derleme depodaki son hâli
yeniden yayınlar.

### `POST /yonetim/api/v1/yayinlar/yeniden-derle`

Rol: `admin`. Depodaki hâli yeniden derleyen bir `rebuild` işi: `202 { ok, job }`.

### `POST /yonetim/api/v1/yayinlar/eksik-tara`

Rol: `admin`, `editor`. `scripts/panel/insights.mjs` taramasını canlı yayına karşı çalıştıran bir `insights` işi:
`202 { ok, job }`. Betik depoda yoksa iş `done` olur ve `result.skipped` sebebi yazar.

## Yapay zekâ ile yazı (`server/panel/yapayzeka.mjs`)

İçerik motoru (`scripts/engine`, Gemini) panelden. Uygulama motoru hiç çalıştırmaz ve model anahtarını hiç görmez:
her işlem derleyiciye bir iştir (`engine-step`, `engine-approve`, `engine-reject`, `engine-topics`), durumu
`/yonetim/api/v1/isler/<id>` ile izlenir. Tek doğrudan yazma, defterdeki (`ENGINE_DB`) işletme ayarlarıdır.

Roller: `viewer` okur. `editor` ayrıca onaylar ve reddeder (içerik kararı). `admin` ayrıca yazı başlatır, adımı
sürdürür (para harcar), yedek bütçeyi açar ve ayarları değiştirir. Yedek bütçe yalnız oturumla (Bearer anahtarıyla
değil) ve ayrı onayla açılır.

Engeller (`blockers[].code`): `ledger` (defter açılamadı), `settings` (`src/data/engine/settings.json` geçersiz),
`disabled` (motor kapalı), `no_key` (derleyicide `GEMINI_API_KEY` yok ya da derleyici henüz bildirmedi), `models`
(sabit bir model listeden kalktı), `limit` (bu ay 16 USD doldu; yedekle aşılabilir), `cap` (20 USD tavan),
`page_cap` (bu ayın yeni sayfa sınırı doldu), `run_cap` (yalnız `devam`: çalışma yazı başına sınıra ulaştı).

### `GET /yonetim/api/v1/yapay-zeka`

Rol: herkes. Durum, adımlar ve çalışmalar.

```json
{ "ok": true, "enabled": false,
  "settings": { "enabled": false, "monthlyNewPageCap": 4, "maxUsdPerRun": 1 },
  "budget": { "month": "2026-11", "spentUsd": 0.33, "engineLimitUsd": 16, "capUsd": 20, "reserveUsd": 4,
              "newPages": 0, "newPageCap": 4, "rows": [] },
  "models": { "writer": "gemini-3.8-flash", "outline": "...", "research": "...", "verifier": "..." },
  "keyConfigured": true, "builder": { "alive": true, "busyWith": null, "queued": 0 }, "modelCheck": null,
  "openFlags": 0, "ledgerError": null, "settingsError": null,
  "canStart": false, "blockers": [{ "code": "disabled", "message": "...", "text": "Motor kapalı. ..." }],
  "steps": [{ "id": "outline", "label": "Plan", "text": "...", "model": "gemini-3.5-flash-lite",
              "average": { "usd": 0.05, "ms": 29000, "runs": 4, "costFrom": "runs" } }],
  "openJobs": [{ "id": 31, "type": "engine-step", "status": "running", "target": "engine:...", "step": "research" }],
  "runs": [{ "runId": "2026-11-11-fransa-asgari-ucret", "topic": "Fransa’da asgari ücret", "type": "fresh",
             "path": "/ulkeler/fransa/asgari-ucret/", "date": "2026-11-11", "stage": "waiting",
             "steps": [{ "id": "pick", "state": "done" }], "next": { "kind": "approve" }, "costUsd": 0.33,
             "status": { "step": "verify", "state": "done", "at": "..." } }] }
```

`steps[].id`: `pick`, `outline`, `research`, `write`, `verify`, `review`, `publish`; `state`: `done`, `now`, `fail`,
`todo`. `average` yoksa `null` (henüz veri yok): maliyet defterden (yoksa çalışma dosyalarından), süre çalışma
dosyalarından. `stage`: `running`, `stopped`, `ready` (sıradaki adım bekliyor), `waiting` (onay bekliyor),
`approved`, `rejected`. `next`: `{ kind: "continue" | "retry", step }`, `{ kind: "approve" }` ya da `null`.

### `GET /yonetim/api/v1/yapay-zeka/konular`

Rol: herkes. Sorgu: `type`. Derleyicinin hesapladığı açık konular (pick adımının kabul edeceği konular, sıra rakip
trafiğine göre): `{ ok, at, default, error, topics: [{ id, topic, type, path, volume, traffic, rank }] }`. `default`:
`pick` adımının kendi seçimi.

### `GET /yonetim/api/v1/yapay-zeka/calismalar/<id>`

Rol: herkes. Bir çalışmanın her adımı: `brief`, `outline` (bölümler, rakip başlıkları, alınmayanlar), `research`
(`sources`, `dropped.hosts|sources|facts`, `facts` ve `attested`), `draft` (`frontmatter`, `body`, `facts`, `warnings`),
`verify` (`ok`, `stopped`, `claims: [{ id, sentence, sourceIndex, outcome: supported|unsupported|flagged, votes:
[{ verdict: SUPPORTED|NOT_FOUND|CONTRADICTED, reason, spanFound }] }]`, `deterministic`), `publish`, adım başına
`costs`, `costUsd`, `log` (model çağrı kaydı), `jobs`. Yoksa `404 not_found`.

### `POST /yonetim/api/v1/yapay-zeka/baslat`

Rol: `admin`. Gövde `{ "topic"?: "kanada-vize", "type"?: "fresh", "releaseReserve"?: true, "reserveConfirmed"?: true }`.
`topic` boşsa konuyu motor seçer. Konu seçiminden kontrole kadar sırayla çalışan ilk `engine-step` işi (`pick`):
`202 { ok, job }`. Hata: `409 blocked` (`blockers` ile), `409 run_exists`, `422 unknown_topic | bad_topic | bad_type
| reserve_not_confirmed`, `403 session_only` (yedek bir Bearer anahtarıyla açılamaz).

### `POST /yonetim/api/v1/yapay-zeka/calismalar/<id>/devam`

Rol: `admin`. Gövde `{ "releaseReserve"?, "reserveConfirmed"? }`. Duran adımı tekrar dener ya da sıradaki adımdan
kontrole kadar sürdürür: `202 { ok, job, step }`. Hata: `409 no_step | busy | blocked`, `404 not_found`.

### `POST /yonetim/api/v1/yapay-zeka/calismalar/<id>/onayla`

Rol: `admin`, `editor`. Kontrolü geçmiş taslak için `engine-approve` işi: motorun yayın adımı (dosyalar, `npm run
verify`, commit), onay işaretinin (`engine-review`) kaldırılması (onaylayanın adıyla commit), derleme ve yayın.
`202 { ok, job }`. Hata: `409 not_ready | busy | blocked`.

### `POST /yonetim/api/v1/yapay-zeka/calismalar/<id>/reddet`

Rol: `admin`, `editor`. Gövde `{ "reason": "..." }` (1 ile 500 karakter). `engine-reject` işi: depoda olmayan taslakta
yalnız çalışma "reddedildi" olur; depodaki ya da yayındaki motor sayfası `unpublish` ile kaldırılır ve site yeniden
derlenir. `202 { ok, job }`. Hata: `422 bad_reason`, `409 busy | already_rejected`.

### `POST /yonetim/api/v1/yapay-zeka/ayarlar`

Rol: `admin`. Gövde `{ "enabled"?: true, "monthlyNewPageCap"?: 4, "maxUsdPerRun"?: 1 }` (yalnız verilen alanlar).
`200 { ok, settings, changed: [{ key, from, to }] }`; her değişiklik Kayıtlar'a `engine_setting` olarak yazılır.
Hata: `422 invalid` (`problems`), `503 ledger`.

### `POST /yonetim/api/v1/yapay-zeka/konular/yenile`

Rol: `admin`. Açık konu listesini yeniden hesaplayan `engine-topics` işi: `202 { ok, job }`.

## Eksikler (`server/panel/eksikler.mjs`)

Sitenin hâlâ eksik olanları tek listede: içerik boşlukları, süresi dolan rakamlar, SSS, video, SEO, hikâyeler ve sunucu kurulumu. Liste her başarılı yayından sonra yeniden üretilir; ekran ve API yalnız okur (derlemez, repoya yazmaz, ağa çıkmaz).

### Nereden geliyor

- **Tarama dosyası:** `scripts/panel/insights.mjs` (model yok, ağ yok, birkaç saniye). Derleyici her yayından sonra çalıştırır:
  `node scripts/panel/insights.mjs --repo <repo> --dist <web>/current/site --out <DATA_DIR>/insights.json`.
  Bilgisayarında: `npm run build`, `npm run check:seo` (rapor dosyaları için), sonra `npm run insights` (çıktı `dist/_insights.json`).
- **Dosyanın yeri:** uygulama `config.content.insightsFile` (`INSIGHTS_FILE`), yoksa `<DATA_DIR>/insights.json` okur.
- **Kurulum eksikleri** dosyada yoktur: uygulama her istekte kendi ayarlarından hesaplar (SMTP, `PUBLIC_GA_ID`, Turnstile, gece yedeği, `JOBS_ENABLED`, `INDEXNOW_KEY`, `SEARCH_CONSOLE_VERIFIED=true`). Gizli değerler hiç gösterilmez, yalnız dolu/boş bilgisi.
- **Üretim derlemesinde** `_gaps.json` yazılmaz; içerik boşlukları o zaman yalnız sayfaların `dataGaps` alanından gelir (önizleme derlemesinde site geneli çipler de görünür).

### Bölümler ve önem kuralları

| Bölüm (`section`) | Ne listeler | Önem |
|---|---|---|
| `icerik` İçerik boşlukları | `_gaps.json` anahtarları ve `dataGaps`, anahtar ailesine (Google puanı, öğrenci sayısı, KEP, sosyal hesaplar, ofis, partner okullar, fiyat tablosu...) ve sayfaya göre; 20'den fazla sayfadaki aile tek öğe olur, sayfa listesi içindedir | `dataGaps` yüzünden yayında olmayan sayfa: yüksek; diğerleri aileye göre |
| `rakamlar` | `validUntil` geçen ya da 45 gün içinde biten rakamlar, kaynağı 120 günden eski rakamlar, `reviewBy` geçen ya da 30 gün içinde gelen sayfalar, 45 gün içinde biten fiyat listeleri | bitti ya da 7 gün içinde: yüksek; sonrası orta; eski kaynak: düşük |
| `sss` | gözden geçirilmemiş SSS (sayfa başına), 3'ten az SSS'li sayfa, hiçbir sayfada listelenmeyen SSS (klasör başına) | orta / orta-düşük / düşük |
| `video` | çekim listesi (`videoGaps`), video duvarı boş kalan sayfalar (ülke ve programa göre) | orta; 5+ sayfalık boş duvar orta, diğeri düşük |
| `seo` | ana anahtar kelime eksik (yüksek), cevapsız ikincil anahtar kelime, yetim sayfa (yayındaki hiçbir sayfa bağlantı vermiyor, yüksek), metin içinden 0-1 bağlantı, 600 KB üstü HTML, `og:image` yok, sınırdaki başlık/açıklama, kısa başlık/açıklama, ince içerik, H1 uyarıları | parantezde |
| `hikayeler` | örnek hikâye (`isSample`), yazılı onayı olmayan hikâye | orta / yüksek |
| `kurulum` | sunucu ayarı eksikleri (yukarıda) | SMTP, yedek: yüksek |

### Öğe biçimi

```json
{
  "id": "icerik:fiyat-tablosu:/dil-okullari/malta/fiyatlar/",
  "section": "icerik",
  "kind": "gap-unpublished",
  "severity": "yüksek",
  "page": "/dil-okullari/malta/fiyatlar/",
  "file": "src/content/pages/fiyatlar/malta.md",
  "title": "Fiyat tablosu bekleniyor: sayfa yayında değil",
  "detail": "Okul fiyat listeleri (...). Eksik alanlar: price-matrix. ...",
  "editHref": "/yonetim/icerik/duzenle?file=src%2Fcontent%2Fpages%2Ffiyatlar%2Fmalta.md",
  "family": "fiyatlar",
  "hash": "3f2a9c0d1e4b5a67",
  "pages": [{ "path": "/...", "file": "src/...", "editHref": "/yonetim/icerik/duzenle?file=..." }],
  "families": ["dil", "uni"],
  "ignored": false,
  "changedSinceIgnore": false
}
```

- `id` aynı şey için yayından yayına sabittir; `hash` öğenin söylediği değişince değişir.
- `severity`: `yüksek`, `orta`, `düşük`. `editHref` yalnız sayfa dosyaları için doludur (`/yonetim/icerik/duzenle?file=...` editöre yönlendirir), diğerlerinde `null`.
- `pages` ve `families` yalnız birden çok sayfayı kapsayan öğelerde vardır. `ignored` ve `changedSinceIgnore` yalnız API yanıtında.

### Yoksay

"Yoksay" öğeyi `insight_ignores` tablosuna (`item_id`, `hash`, `ignored_at`, `ignored_by`) yazar; tablo ilk kullanımda kendiliğinden oluşur. Öğe, `hash` aynı kaldıkça gizlidir; içeriği değişirse "Yoksayıldıktan sonra değişti" notuyla geri gelir. Her yoksay ve geri al `audit` tablosuna yazılır (`insight_ignore`, `insight_unignore`).

### Ekran

| Yöntem | Yol | Rol | Ne yapar |
|---|---|---|---|
| GET | `/yonetim/eksikler/` | admin, editor, viewer | Liste. Sorgu: `onem` (yüksek/orta/düşük), `bolum` (bölüm id), `aile` (sayfa grubu), `q` (metin), `yoksayilanlar=1` |
| POST | `/yonetim/eksikler/yoksay/` | admin, editor | Form: `csrf`, `id`, `hash`, `geri` (dönülecek sorgu). 303 ile listeye döner (`m=yoksay`, öğe yoksa `m=yok`) |
| POST | `/yonetim/eksikler/geri-al/` | admin, editor | Form: `csrf`, `id`, `geri`. 303 (`m=geri`) |

`viewer` listeyi görür, düğmeleri görmez.

### API

**GET `/yonetim/api/v1/eksikler`** (admin, editor, viewer). Sorgu ekranla aynı (`onem`, `bolum`, `aile`, `q`, `yoksayilanlar=1`).

```json
{
  "ok": true,
  "available": true,
  "generatedAt": "2026-11-13T03:00:00.000Z",
  "today": "2026-11-13",
  "release": { "id": "20261113-030000", "commit": "ffb364c...", "builtAt": "..." },
  "inputs": { "pages": 549, "distPages": 555, "gapsFile": true, "seoReport": true, "keywordAudit": true, "videos": true, "manifestError": null },
  "summary": { "total": 440, "bySeverity": { "yüksek": 42, "orta": 208, "düşük": 190 }, "bySection": { "icerik": { "total": 52, "yüksek": 36, "orta": 15, "düşük": 1 } } },
  "ignoredCount": 0,
  "sections": [{ "id": "icerik", "title": "İçerik boşlukları", "items": [] }]
}
```

`summary` yoksayılanlar çıkmış açık öğeleri sayar (filtreden bağımsız). Tarama dosyası yoksa `available: false` ve `error: "missing"` (bozuksa `"invalid"`) döner; kurulum bölümü yine doludur.

**POST `/yonetim/api/v1/eksikler/yoksay`** (admin, editor). Gövde: `{ "id": "...", "hash": "..." }` (`hash` isteğe bağlı; verilirse güncel olmalı).
Yanıt: `200 { "ok": true, "id", "hash" }`. Hatalar: `400 bad_id`, `404 unknown_item` (güncel taramada yok), `409 changed` (öğe sen okuduktan sonra değişti; yanıtta güncel `hash`).

**POST `/yonetim/api/v1/eksikler/geri-al`** (admin, editor). Gövde: `{ "id": "..." }`. Yanıt: `200 { "ok": true, "id", "removed": 0|1 }`. Hata: `400 bad_id`.

Örnek:

```sh
curl -s -H "Authorization: Bearer $TOKEN" "https://campusglobal.com.tr/yonetim/api/v1/eksikler?onem=y%C3%BCksek" | jq '.summary'
curl -s -X POST -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"id":"seo:orphan:/universite/guney-kore/seul-ulusal-universitesi/"}' \
  https://campusglobal.com.tr/yonetim/api/v1/eksikler/yoksay
```

## Kullanıcılar ve API anahtarları (`server/panel/kullanicilar.mjs`)

Rol: `admin`. Yazan uçlar yalnız oturumla (anahtar, anahtar üretemez). İlk yönetici: kullanıcı tablosu boşken
`PANEL_PASSWORD_HASH` şifresi ve `PANEL_ADMIN_EMAIL` e-postasıyla kendiliğinden açılır.

### `GET /yonetim/api/v1/kullanicilar`

`200 { ok, users: [{ id, name, email, role, disabled, mustChange, createdAt, updatedAt, lastLoginAt }] }`.

### `POST /yonetim/api/v1/kullanicilar`

Gövde `{ "name": "Ayşe", "email": "ayse@example.org", "role": "editor" }`: `201 { ok, user, password }`. `password` bir
kerelik şifredir, yalnız bu cevapta vardır; kişi ilk girişte değiştirir. Hata `422 invalid { errors }` (e-posta biçimi,
e-posta kullanılıyor, rol).

### `POST /yonetim/api/v1/kullanicilar/<id>`

Gövde (biri ya da birkaçı): `{ "role": "viewer" }`, `{ "disabled": true }`, `{ "resetPassword": true }`.
`200 { ok, user, password? }` (`password`: sıfırlamada yeni bir kerelik şifre). Rol değişince, hesap kapanınca ya da
şifre sıfırlanınca kişinin oturumları kapanır. Hata: `404 not_found`, `422 refused` (kendi hesabın ya da son etkin
yönetici), `400 nothing_to_do`.

### `GET /yonetim/api/v1/anahtarlar`

`200 { ok, tokens: [{ id, name, role, prefix, createdAt, createdBy, lastUsedAt, revokedAt }] }`. Anahtarın kendisi
hiçbir zaman dönmez (yalnız ilk 10 karakteri, `prefix`).

### `POST /yonetim/api/v1/anahtarlar`

Gövde `{ "name": "yeni panel", "role": "editor" }`: `201 { ok, token, tokenInfo }`. `token` yalnız bu cevapta vardır.

### `POST /yonetim/api/v1/anahtarlar/<id>/iptal`

`200 { ok }`; zaten iptal: `409 already_revoked`; yok: `404 not_found`.

## Kayıtlar (`server/panel/kayitlar.mjs`)

### `GET /yonetim/api/v1/kayitlar`

Rol: `admin`. Kim ne zaman ne yaptı, en yeni önce. İki kaynak birlikte: panel kayıtları (`audit` tablosu: giriş,
hesaplar, anahtarlar, başvuru durumu, CSV, silme, rakam işaretleri, eksikler, ayarlar) ve derleyicinin işleri
(`jobs`: düzenleme, yeni yazı, sürüme dönüş, yayına geri dönüş, yeniden derleme). Sorgu: `tur` (`giris`,
`kullanici`, `icerik`, `yayin`, `basvuru`, `rakam`, `ayar`), `kisi` (e-posta; anahtarlar `api-token-<id>@campusglobal.local`,
`-` kişisiz kayıtlar), `q` (ayrıntı ya da sayfa içinde), `sayfa`, `limit` (en çok 500).

```json
{ "ok": true, "total": 42, "page": 1, "limit": 100, "groups": { "giris": "Giriş ve çıkış" },
  "entries": [{ "source": "audit", "id": 17, "at": "2026-11-13T09:00:00.000Z", "action": "user_add",
                "label": "Kullanıcı eklendi", "actor": "Yönetici <admin@campusglobal.local>",
                "detail": "user: ece@example.org, role: viewer", "status": null, "target": null }] }
```

`source: "job"` satırlarında `id` iş numarasıdır, `status` işin durumu, `target` sayfa adresi. Başvuruların kişisel
bilgisi kayıtlara yazılmaz (telefon maskeli). CSV: ekranda "CSV indir" (`GET /yonetim/kayitlar/indir/` aynı sorguyla).

## Ayarlar (`server/panel/ayarlar.mjs`)

### `GET /yonetim/api/v1/ayarlar`

Rol: `admin`. Sunucu ayarlarının durumu, gizli değer olmadan: `200 { ok, toggles: { builder_paused, watch_paused,
search_console_verified }, groups: [{ group, rows: [{ label, value, state: "ok"|"warn"|"off"|"info", note }] }] }`.

### `POST /yonetim/api/v1/ayarlar`

Rol: `admin`. Gövde `{ "key": "builder_paused", "value": true }`. Anahtarlar: `builder_paused` (derleyici sıradaki
işleri bekletir), `watch_paused` (rakam bekçisinin zamanlanmış turu atlanır; elle kontrol çalışır),
`search_console_verified` (Eksikler'deki Search Console uyarısı kalkar). `200 { ok, key, value }`; bilinmeyen:
`400 bad_toggle`. Diğer her ayar `deploy/.env` içindedir.

## Başvurular (`server/panel/basvurular.mjs`)

Kişisel veri: şimdilik yalnız `admin`.

### `GET /yonetim/api/v1/basvurular`

Sorgu ekrandaki filtrelerle aynı: `durum` (`new`, `handled`, `customer`), `form`, `q` (ad, telefon, kayıt no),
`baslangic`, `bitis` (YYYY-AA-GG, `TIME_ZONE` gününe göre), `sayfa`, `limit` (en çok 500).
`200 { ok, total, page, limit, leads: [{ leadId, receivedAt, form, name, phone, who, program, country, office,
preferredDay, pagePath, placement, status, statusAt, forwardedAt, anonymisedAt, consentVersion, consentAt, calc }], health }`.

### `POST /yonetim/api/v1/basvurular/durum`

Gövde `{ "leadId": "...", "status": "handled" }`: `200 { ok }`, `400 bad_status`, `404 not_found`. Kayıtlara
`lead_status` olarak yazılır.

## Değişen rakamlar (`server/panel/rakamlar.mjs`)

### `GET /yonetim/api/v1/rakamlar`

Rol: herkes. Rakam bekçisinin son tamamlanan kontrolü: `{ ok, run: { id, trigger, status, startedAt, finishedAt,
counts }, newest, nextAt, requestedAt, items }`. `items` ekrandaki satırlar (`id` işaretlemede kullanılır, `kind`,
`status`: `changed`, `unreachable`, `due`, `price`, `manual`, `pricelist` durumları ve `handled`).

### `POST /yonetim/api/v1/rakamlar/isaretle`

Rol: `admin`, `editor`. Gövde `{ "action": "fixed" | "ignored", "rows": [12, 13] }`: `200 { ok, rows }`.

### `POST /yonetim/api/v1/rakamlar/simdi-kontrol`

Rol: `admin`, `editor`. Elle kontrolü sıraya alır: `202 { ok, queued }`; saatte bir sınırı ya da süren kontrol
`409 { ok: false, error: "recent" | "running" | "queued", retryAt? }`.
