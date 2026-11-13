# Campus Global: tek sayfalık işletme kılavuzu

Tüm komutlar `cd /srv/campusglobal/repo/deploy` içinde çalıştırılır. Kurulum ve ayrıntılar: `README-KURULUM.md`.
`app-only` kurulumda `full` yerine `app-only`, `app` yerine `app-local` yazın ve sonunda nginx/Apache'yi yeniden yükleyin.

| İş | Komut |
|---|---|
| Durum | `docker compose --profile full ps` ve `curl -s https://campusglobal.com.tr/api/health` |
| Kayıtlar | `docker compose --profile full logs --tail 100 app` (veya `caddy`) |
| Yeni yayın (güncelleme sonrası) | `./release.sh` ya da panel, Yayınlar, "Şimdi yeniden derle" |
| Derleyici (panel işleri) durumu | `docker compose --profile full ps builder` ve `logs --tail 100 builder` |
| Panel işleri sırada kaldı | `docker compose --profile full up -d builder` (işler kaybolmaz, sırayla çalışır) |
| Önceki yayına dön | `./rollback.sh` (liste: `./rollback.sh list`) |
| Kurulum kontrolü | `docker compose --profile tools run --rm ops node server/ops/install-smoke.mjs --env /repo/deploy/.env` |
| Hemen yedek al | `docker compose --profile tools run --rm ops node server/ops/backup.mjs now` |
| Uygulamayı yeniden başlat | `docker compose --profile full restart app` |
| Caddy ayarını yeniden yükle | `docker compose --profile full exec caddy caddy reload --config /etc/caddy/Caddyfile` |
| Hepsini durdur / başlat | `docker compose --profile full down` / `docker compose --profile full up -d` |
| Panel şifresi unutuldu (yönetici yok) | `docker compose --profile tools run --rm ops node server/ops/panel-user.mjs reset --email <e-posta>` |
| Panel kullanıcıları | `docker compose --profile tools run --rm ops node server/ops/panel-user.mjs list` |
| Bellek kullanımı | `docker stats --no-stream` (derleyici en fazla 1,2 GB, uygulama ve Caddy 256 MB sınırlı) |

**Bir şey bozulduysa, sırayla:**

1. Site açılmıyor: `docker compose --profile full ps`. Caddy durmuşsa `up -d`, sonra `logs caddy`. Yeni bir yayından sonra başladıysa `./rollback.sh`.
2. Form çalışmıyor: `/api/health` cevabına bakın. 503 ise disk (`df -h`). Uygulama kayıtlarında `config_error` veya `lead_store_failed` arayın.
3. Ofise e-posta gelmiyor: panelin üst satırında "başarısız" sayısı. SMTP bilgisi değiştiyse `.env` düzeltip `restart app`, sonra paneldeki "Başarısız iletimleri yeniden dene".
4. "3 iş günüdür başvuru yok" e-postası geldi: siteyi açın, bir test formu gönderin, panelde görün. Görünmüyorsa 2. adım.
5. Sertifika hatası: DNS bu sunucuyu mu gösteriyor, 80 portu açık mı (`logs caddy`).

**"Rakam bekçisi" e-postası geldi** (sitedeki bir rakam kaynağında değişmiş, kaynağa ulaşılamıyor, süresi doluyor,
bir okulun fiyat listesinde tutarlarımızdan biri bulunamadı ya da okul yeni yıl listesi yayımladı):
sunucuda bir şey yapmayın. Site sahibine haber verin; panelde `/yonetim/rakamlar/` listesine o bakar, rakamı kaynak
deposunda (fiyatlar için `src/content/priceSheets/`) düzeltir ve yeni paket verir, siz `./release.sh` çalıştırırsınız
(README-KURULUM.md, bölüm 11, "Fiyat listeleri" dahil). Kontrolü
kapatmak: `.env` içinde `WATCH_ENABLED=false`, sonra `restart app`.

**Panelden yapılan bir düzenleme "başarısız" oldu:** sunucuda bir şey yapmayın. Canlı site değişmedi, değişiklik
geri alındı. Panelde işin sayfasındaki "Geçmeyen kontrol satırları" sebebi söyler (ör. başlık 60 karakterden uzun,
kırık bağlantı); düzenleyen kişi düzeltip tekrar kaydeder. Bir yayından sonra site bozuk görünüyorsa: panel,
Yayınlar, bir önceki yayında "Bu yayına geri dön" (ya da `./rollback.sh`). İş sayfası "Caddy yeniden yüklenmeli"
derse Caddy ayarını yeniden yükleyin, "uygulama yeniden başlatılmalı" derse `restart app`.

**Bir panel işi bellek yüzünden düştü** (iş sayfasında "was killed (SIGKILL: most likely out of memory"): canlı site
değişmedi, değişiklik geri alındı. `deploy/.env` içinde `BUILDER_MEM_LIMIT=1500m` yapın,
`docker compose --profile full up -d builder`, sonra paneldeki işi tekrar kaydedin (ya da Yayınlar, "Şimdi yeniden
derle"). Ölçülen ihtiyaç 0,8 ile 0,95 GB, varsayılan sınır 1,2 GB; site çok büyürse sınır da büyür. Sunucu 2 GB
RAM'liyse 1 GB swap açık olsun (README-KURULUM.md, Adım 1).

**Panel işleri:** kim ne yaptı: panel, Kayıtlar. Sunucu bakımı öncesi panel, Ayarlar, "Derleyiciyi duraklat"
(sıradaki işler bekler; bakım bitince kapatın). Bir API anahtarı sızdıysa: panel, Kullanıcılar, anahtarda "İptal et".

**Asla yapılmayacaklar:** `data/` klasörünü veya `caddy_data` Docker birimini silmek; `.env` dosyasını
paylaşmak; yedeği açan gizli anahtarı sunucuya koymak; panel CSV dosyalarını e-postayla göndermek.

**Kişisel veri silme talebi:** panel, "Telefona göre sil". Geri alınamaz.

**Acil durumda site sahibine haber verin** (DNS, alan adı, Search Console ve yedek anahtarı onda).
