# Campus Global kurulum kılavuzu

Bu kılavuz, campusglobal.com.tr sitesini kendi sunucunuza kurmanız için yazıldı. Site şimdiye kadar
Cloudflare üzerinde çalışıyordu; bu paket aynı davranışı (eski adreslerin yönlendirmeleri, güvenlik
başlıkları, gerçek 404 sayfası, sıkıştırma) sizin sunucunuzda kurar ve form başvurularını hiç
kaybetmeyecek şekilde sunucudaki bir veritabanına yazar.

Kısa özet:

- **Site** sabit dosyalardan oluşur (HTML, CSS, resim). Onları **Caddy** (ya da sizde zaten varsa nginx/Apache) sunar.
- **Uygulama** küçük bir Node.js programıdır (`app.mjs`). Yalnızca iki işi var: formlardan gelen başvuruları
  almak (`/api/lead`) ve yönetim panelini göstermek (`/yonetim/`). Uygulama durursa site açık kalır.
- Her şey **Docker** içinde çalışır; sunucuya Node.js kurmanız gerekmez.

Sorun yaşarsanız önce en alttaki "Sorun giderme" bölümüne, günlük işler için `RUNBOOK.md` dosyasına bakın.

---

## 1. Gereksinimler

| Konu | Gereken | Not |
|---|---|---|
| İşletim sistemi | Linux (Ubuntu 22.04/24.04 veya Debian 12 önerilir), 64 bit | Paket Linux dışında denenmedi. |
| Docker | Docker Engine 24+ ve Compose eklentisi (`docker compose version`) | Docker'sız kurulum için en alttaki ek bölüme bakın. |
| RAM | **En az 2 GB + 1 GB swap**, önerilen 4 GB | Ölçüm (2026-11-13, Docker, 2 çekirdek sınırı): derleme ve bütün kontroller birlikte en fazla 0,8 ile 0,95 GB süreç belleği kullandı, `npm ci` (yalnız `package-lock.json` değişince) 0,9 GB. Derleyici kapsayıcısı bu yüzden 1,2 GB sınırla çalışır (`BUILDER_MEM_LIMIT`, varsayılan 1200m; dosya önbelleği dahil). Bu sınırla provada (zip, temiz klasör, `full`): ilk derleme `npm ci` dahil 93 sn, panelden düzenleme + yeni SSS yayını 66 sn, geri dönüş 9 sn; derleyici en fazla 0,98 GB kullandı, swap'a hiç inmedi. Uygulama ve Caddy boşta toplam yaklaşık 55 MB kullandı; rakam bekçisi turunda uygulama 160 MB'a kadar çıktı (sınırı 256 MB). Swap yalnız güvenlik payıdır. Önceki ayarla derleme 1,9 GB süreç belleğine çıkıyordu (3 GB sınır gerekiyordu). |
| Disk | En az 5 GB boş | Ölçüm: paket 220 MB (zip), açılınca yaklaşık 365 MB; `npm ci` sonrası `node_modules` yaklaşık 700 MB; her yayın yaklaşık 200 MB ve 5 yayın saklanır (yaklaşık 1 GB). Yedekler çok küçüktür. |
| Ağ | 80 ve 443 portları dışarıya açık (yalnızca "full" kurulumda) | Derleme sırasında npm paketleri internetten indirilir. |
| Alan adı | DNS kayıtlarını değiştirebilen bir hesap | DNS hesabı site sahibindedir, siz erişim alırsınız. |

Ölçümler 2026-11-12'de Apple Silicon bir Mac üzerinde Docker Desktop ile yapıldı (linux/arm64). Sizin
sunucunuzda (büyük ihtimalle linux/amd64) süreler farklı olacaktır; ilk derlemeyi zamanlayıp not edin.

**Hangi kurulum?**

- Sunucuda 80/443 portlarını kullanan başka bir web sunucusu **yoksa**: `full` (Caddy + uygulama). Önerilen budur; HTTPS sertifikasını Caddy kendisi alır ve yeniler.
- Sunucuda zaten **nginx veya Apache** çalışıyorsa: `app-only`. Uygulama yalnızca `127.0.0.1:8787` üzerinde dinler, sitenin dosyalarını ve yönlendirmelerini sizin nginx/Apache'niz sunar (hazır ayar dosyaları pakette). Bkz. bölüm 6.

---

## 2. Kurulum (10 adım)

Komutlar `root` ya da `sudo` yetkili bir kullanıcıyla yazılmıştır. Klasör `/srv/campusglobal` olarak
varsayılmıştır; değiştirirseniz `deploy/.env` içindeki `CG_HOME` ve yedek yollarını da değiştirin.

**Adım 1. Docker ve swap.**

```sh
curl -fsSL https://get.docker.com | sh          # ya da dağıtımınızın resmi Docker kurulumu
docker compose version                          # Compose eklentisi var mı?
# 1 GB swap (güvenlik payı; 4 GB RAM'li sunucuda da açılabilir):
fallocate -l 1G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
```

**Adım 2. Klasörler ve paket.** Site sahibinden aldığınız `campusglobal-release-<tarih>.zip` dosyasını sunucuya kopyalayın.

```sh
mkdir -p /srv/campusglobal/web /srv/campusglobal/data /srv/campusglobal/keys
cd /srv/campusglobal && unzip campusglobal-release-<tarih>.zip       # /srv/campusglobal/repo oluşur
sha256sum campusglobal-release-<tarih>.zip                          # site sahibinin verdiği .sha256 ile aynı olmalı
chown -R 1000:1000 /srv/campusglobal                                # kapsayıcılar 1000 numaralı kullanıcıyla çalışır
```

**Adım 3. Ayar dosyası.**

```sh
cd /srv/campusglobal/repo/deploy
cp .env.example .env && chmod 600 .env && chown 1000:1000 .env
nano .env        # her satırın üstünde Türkçe açıklaması var
```

**Adım 4. Panel şifreleri.** Panelin iki kilidi var. 2. kilit (panelin kendi girişi) hazır geliyor:
`.env.example` içinde `PANEL_ADMIN_EMAIL=info@campusglobal.com.tr` ve şifre özeti var, şifreyi site sahibi biliyor.
Sizin seçmeniz gereken yalnız 1. kilit:

```sh
# 1. kilit (Caddy'nin şifre penceresi): çıkan değeri PANEL_BASIC_HASH='...' olarak, TEK TIRNAKLA yazın
docker run --rm caddy:2.11.1-alpine caddy hash-password --plaintext 'BIRINCI-SIFRE'
# İsteğe bağlı: 2. kilidi kendi şifrenizle değiştirmek için şifreyi yazıp Enter, çıkan satırı .env'e koyun
cd /srv/campusglobal/repo && docker run --rm -i -v "$PWD":/repo -w /repo node:24.17.0-bookworm-slim node server/ops/hash-password.mjs
```

1. kilidin şifresini site sahibine güvenli bir yoldan iletin.

**Adım 5. Yedek anahtarı.** Site sahibi kendi bilgisayarında bir anahtar çifti üretir (bölüm 8) ve size
yalnızca `backup-public.pem` dosyasını verir. Onu `/srv/campusglobal/keys/backup-public.pem` olarak koyun.
Gizli anahtar (`backup-private.pem`) hiçbir zaman sunucuya gelmez.

**Adım 6. E-posta.** `.env` içinde `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` ve
`OFFICE_EMAIL` alanlarını ofisin e-posta sağlayıcısından aldığınız bilgilerle doldurun (bölüm 5).
Emin değilseniz önce `MAIL_TRANSPORT=file` ile deneyin: e-postalar gönderilmez, `data/mail-out/` içine dosya olarak yazılır.

**Adım 7. İlk derleme.** Paketleri indirir, siteyi üretim ayarlarıyla derler, tüm kontrolleri çalıştırır ve
`web/current` bağlantısını yeni yayına çevirir. İlk seferde birkaç dakika sürer.

```sh
cd /srv/campusglobal/repo/deploy
docker compose --profile tools run --rm build-once
# Son satır "OK build-site: current -> releases/..." olmalı.
```

**Adım 8. DNS'ten önce deneme.** Sertifika alınamayacağı için önce IP adresiyle, HTTPS'siz deneyin:
`.env` içinde geçici olarak `SITE_ADDRESS=http://SUNUCU_IP` ve `PUBLIC_URL=http://SUNUCU_IP` yazın, sonra:

```sh
docker compose --profile full up -d
docker compose --profile tools run --rm ops node server/ops/install-smoke.mjs --env /repo/deploy/.env --base http://SUNUCU_IP --test-lead
```

Sonuç `OK install-smoke: ...` olmalı. `--test-lead` panele "Kurulum Testi" adlı bir başvuru ve ofise bir
e-posta gönderir; tarayıcıda `http://SUNUCU_IP/yonetim/` adresine iki şifreyle girip başvuruyu görün,
sonra "Telefona göre sil" ile `0212 000 00 00` numarasını silin.

**Adım 9. DNS geçişi** (bölüm 3) ve ardından `.env` içinde `SITE_ADDRESS=campusglobal.com.tr`,
`PUBLIC_URL=https://campusglobal.com.tr` olarak geri alıp:

```sh
docker compose --profile full up -d
docker compose --profile full logs -f caddy      # "certificate obtained successfully" satırını bekleyin
```

**Adım 10. Son kontrol ve izleme.**

```sh
docker compose --profile tools run --rm ops node server/ops/install-smoke.mjs --env /repo/deploy/.env \
  --base https://campusglobal.com.tr --www-host www.campusglobal.com.tr --https-redirect
```

Sonra bölüm 10'daki dış izlemeyi kurun ve siteden bir kez gerçek form gönderin.

---

## 3. DNS, TTL, geçiş ve eski sunucuya geri dönüş

1. **Geçişten en az 2 gün önce** alan adının `A` (ve varsa `AAAA`) kayıtlarının TTL değerini 300 saniyeye düşürün. Eski TTL dolana kadar bekleyin.
2. Yeni sunucu adım 8'deki denemeyi geçmiş olmalı.
3. Geçiş günü `campusglobal.com.tr` ve `www.campusglobal.com.tr` kayıtlarını yeni sunucunun IP adresine çevirin. Cloudflare DNS kullanılıyorsa kayıtları ilk gün **"DNS only" (gri bulut)** yapın, yoksa Caddy sertifika alamaz.
4. Caddy ilk istekte sertifikayı kendisi alır (birkaç saniye). `docker compose --profile full logs caddy` ile izleyin.
5. Adım 10'daki kontrolü çalıştırın.
6. **Eski site en az 1 hafta kapatılmasın.** Bir sorun olursa DNS kayıtlarını eski değere geri çevirmek geri dönüştür; TTL 300 olduğu için 5 dakika içinde etkili olur. Geri dönüşte, yeni sunucuda bu arada gelen başvuruları panelden CSV olarak indirip ofise iletin.
7. Her şey bir hafta sorunsuz giderse TTL'i yeniden 3600 yapabilirsiniz.

Arama motoru için: site sahibi Search Console'da alan adını DNS TXT kaydıyla doğrular ve
`https://campusglobal.com.tr/sitemap-index.xml` adresini elle gönderir.

---

## 4. HTTPS

`full` kurulumda Caddy sertifikayı Let's Encrypt'ten alır ve kendisi yeniler; `http://` istekleri
otomatik olarak `https://` adresine, `www` istekleri asıl adrese 301 ile gider. Gerekenler: 80 ve 443
portları dışarıya açık, DNS kaydı bu sunucuyu gösteriyor, `ACME_EMAIL` dolu. Sertifikalar `caddy_data`
Docker biriminde saklanır; bu birimi silmeyin.

`app-only` kurulumda HTTPS sizin nginx/Apache'nizin işidir (örneğin certbot).

---

## 5. Başvuru modu ve e-posta

`LEAD_MODE=db` önerilir ve varsayılandır:

1. Formdan gelen başvuru önce sunucudaki SQLite veritabanına yazılır (`/srv/campusglobal/data/leads.sqlite`), ziyaretçiye hemen "alındı" denir.
2. Arka planda bir kuyruk ofise e-posta gönderir (ad, **maskeli telefon** ve panel bağlantısı; tam numara yalnızca panelde). Make veya CRM adresi de verilmişse oraya da gönderir.
3. Gönderim başarısız olursa artan aralıklarla yaklaşık 2,5 gün boyunca tekrar dener. Hiçbir durumda başvuru kaybolmaz; panelde durur. Tüm denemeler biterse uyarı e-postası gelir ve panelde "başarısız" sayısı kırmızı görünür ("Başarısız iletimleri yeniden dene" düğmesi).

Diğer modlar (`make`, `crm`, `both`) başvuruyu sunucuda saklamaz; hedef çalışmıyorsa ziyaretçi hata görür.
CRM sözleşmesi netleşmeden `crm` kullanmayın.

E-posta ayarı: ofisin e-posta sağlayıcısından SMTP sunucu adı, port (genelde 587, ya da 465 ve
`SMTP_SECURE=true`), kullanıcı adı ve şifre alın. `MAIL_FROM` adresinin o hesaptan gönderilmesine izin
verilmiş olmalı, yoksa e-postalar spam klasörüne düşebilir.

Uyarılar: son 3 iş gününde hiç başvuru gelmezse her iş günü sabah `ALERT_EMAIL` adresine (boşsa
`OFFICE_EMAIL`) bir uyarı gider. Sessizlik genellikle bir arızadır.

Bot koruması: aynı IP'den 60 saniyede en fazla 5 başvuru kabul edilir. Cloudflare Turnstile varsayılan
olarak kapalıdır; açmak için `.env` dosyasında hem `PUBLIC_TURNSTILE_SITE_KEY` hem `TURNSTILE_SECRET`
doldurulur ve yeni bir yayın derlenir (`./release.sh`).

---

## 6. Sunucuda zaten nginx veya Apache varsa (`app-only`)

```sh
cd /srv/campusglobal/repo/deploy
docker compose --profile tools run --rm build-once       # derleme aynı
docker compose --profile app-only up -d                   # uygulama 127.0.0.1:8787 üzerinde
```

**nginx:** sitenin `server { }` bloğunda:

```nginx
server {
    listen 443 ssl http2;
    server_name campusglobal.com.tr;
    # ssl_certificate ... (certbot)
    root /srv/campusglobal/web/current/site;
    include /srv/campusglobal/web/current/config/nginx-site.conf;
}
server { listen 80; server_name campusglobal.com.tr www.campusglobal.com.tr; return 301 https://campusglobal.com.tr$request_uri; }
server { listen 443 ssl; server_name www.campusglobal.com.tr; return 301 https://campusglobal.com.tr$request_uri; }
```

**Apache:** `a2enmod rewrite headers proxy proxy_http deflate` (varsa `brotli`), sonra VirtualHost içinde
`DocumentRoot /srv/campusglobal/web/current/site` ve `Include /srv/campusglobal/web/current/config/apache-site.conf`.

Her yeni yayından sonra web sunucunuzu yeniden yükleyin (`nginx -t && systemctl reload nginx`), çünkü
yönlendirme listesi yayınla birlikte değişebilir. Panel için ikinci kilit olarak dosyadaki yorum satırlarında
gösterilen `auth_basic` (nginx) veya `AuthType Basic` (Apache) bölümünü açmanız önerilir.

Bu üç ayar (Caddy, nginx 1.29, Apache 2.4) aynı kontrol betiğiyle Docker içinde denendi ve geçti.

---

## 7. Yapay zekâ ile yazı (içerik motoru) ve Gemini anahtarı

Panelin **Yapay zekâ ile yazı** ekranı, rakiplerin trafik aldığı ama bizde olmayan bir konuda taslak sayfa yazdırır.
Ekranın üstünde yedi adım tek tek anlatılır (konu seçimi, plan, kaynak toplama, yazım, kontrol, senin onayın, yayın);
her adımın modeli ve gerçek ortalama maliyeti ile süresi orada görünür. Motor **kendi kendine hiç çalışmaz**: her
yazıyı bir kişi başlatır, her sayfa bir kişinin onayını bekler.

**Anahtar.** Site sahibinin verdiği Gemini API anahtarını yalnızca `deploy/.env` içindeki `GEMINI_API_KEY` satırına
yazın; başka bir yere (e-posta, sohbet, dosya) kopyalamayın. Anahtar yalnız **derleyici** (`builder`) kapsayıcısına
gider; uygulama (`app`) kapsayıcısında bu değişken bilerek boştur (`deploy/compose.yaml`). Derleyici anahtarı yalnız
model çağıran adımlara verir, kayıtlarda anahtarın yerine `[redacted]` yazar. Panel yalnız "anahtar var / yok" bilgisini
görür. Boş bırakılırsa motor çalışmaz, panelin geri kalanı etkilenmez. Anahtarı değiştirdikten sonra:
`docker compose --profile full up -d builder`.

**Açmak.** Motor kapalı gelir. Yönetici panelde ekranın altındaki "Motor ayarları"ndan "Motor açık" seçer ve kaydeder
(Kayıtlar ekranına yazılır). Aynı yerde aylık yeni sayfa sınırı (varsayılan 4, en fazla 10) ve yazı başına en çok
harcama (varsayılan 1 USD) değişir.

**Bütçe.** Aylık tavan 20 USD. Motor 16 USD'ye gelince kendini durdurur; kalan 4 USD yedektir ve yalnız yönetici,
panelde ayrı bir onay kutusuyla, o iş için açabilir (Kayıtlar'a yazılır). Harcama, ayarlar ve işaretler
`data/engine.db` dosyasındadır (`ENGINE_DB`, derleyici ve uygulama aynı dosyayı kullanır; gece yedeğine girmez;
kaybolursa bu ayın harcama sayacı, ayarlar ve onay işaretleri sıfırlanır, motor kapalıya döner).

**Bir yazı nasıl ilerler.** Yönetici "Yazıyı başlat" der. Derleyici adımları sırayla, her biri ayrı bir iş olarak
çalıştırır (arada panel düzenlemeleri de sırasını bekler): konu, plan, kaynaklar, yazım, kontrol. Bir adım durursa
sebebi çalışma sayfasında görünür, "Tekrar dene" o adımdan devam eder. Kontrol geçen taslak **onay bekler**: taslak,
kaynaklar (alınan ve bırakılan adresler), bilgiler, her iddianın iki ayrı kontrol sonucu ve maliyet aynı sayfadadır.

- **Onayla ve yayınla** (yönetici veya editör): sayfa ve verileri depoya yazılır, sitenin bütün kontrolleri
  (`npm run verify`) çalışır, geçerse commit edilir; sonra onay işareti kaldırılır ve site her panel düzenlemesi gibi
  derlenip yayına çıkar. Bir kontrol geçmezse hiçbir şey canlıya çıkmaz, sebebi iş sayfasında görünür.
- **Reddet** (yönetici veya editör, bir neden yazmak zorunlu): yayına çıkmamış taslakta depo değişmez; yayındaki bir
  motor sayfası ise kaydı ve bağlantısıyla birlikte kaldırılır, site yeniden derlenir.

Konu listesi derleyici açılırken ve depo her değiştiğinde yenilenir (ekrandaki "Konu listesini yenile" de yapar).
Model kimlikleri `src/data/engine/settings.json` içinde sabittir; değiştirmek bir kod değişikliğidir.

---

## 7b. Panelden içerik düzenleme (derleyici servisi)

Panelin **İçerik** sekmesinden sitedeki yazılar düzenlenir: başlık, açıklama, h1, giriş cümlesi, kart metinleri,
Markdown metin (yanında canlı önizleme), sayfanın sık sorulan soruları (metin, sıra, "Yeni soru ekle", "Sayfadan
kaldır"). **Yeni yazı** bir sayfayı şablon alıp yeni bir adreste **taslak** açar (canlı sitede görünmez); metin bitince
sayfadaki "Yayına al" düğmesi yayına çıkarır. Her sayfanın **Geçmiş** listesinde kimin ne zaman ne değiştirdiği
görünür, "Bu sürüme dön" sayfayı ve SSS dosyalarını o sürümdeki hâline döndürür.

Nasıl çalışır:

1. Uygulama (`app`) depoyu yalnız **okur** (`repo/` salt okunur bağlanır). "Kaydet ve yayınla" önce ucuz
   kontrolleri yapar: uzunluk sınırları (`src/content.config.ts` içinden), uzun tire yok, `{{fact:...}}` etiketleri
   var, iç bağlantılar canlı sitede var, sayfa sen açtıktan sonra başkası tarafından değiştirilmemiş. Geçerse veritabanına
   bir **iş** yazar.
2. **Derleyici** (`builder` servisi, `server/builder.mjs`) işleri sırayla alır: dosyayı yazar, panel kullanıcısının
   adıyla commit eder, siteyi üretim ayarlarıyla derler ve **bütün kontrolleri** (`check-seo`, `check-links`,
   `check-facts`, ...) çalıştırır. Hepsi geçerse yeni yayın canlıya geçer (`web/current`), birkaç dakika sürer.
3. **Bir kontrol geçmezse:** commit geri alınır (bir "Revert panel change" commit'i), **canlı site hiç değişmez**,
   iş "başarısız" olur ve panelde geçmeyen kontrol satırları görünür (İçerik, sayfa, "Ayrıntı ve kayıt").
   Düzelt, tekrar kaydet.
4. Derleyici bir iş sırasında durursa (yeniden başlatma, elektrik), açılışta o iş "interrupted" diye başarısız sayılır
   ve yayınlanmamış commit'i geri alınır.

**Yayınlar** sekmesi (yalnız yönetici): işlerin listesi ve kayıtları, son 5 yayın, "Bu yayına geri dön" (yalnız
canlı yayını eski bir yayına çevirir; depo aynı kalır) ve "Şimdi yeniden derle". Kod güncellemesi (zip) sonrası
`release.sh` yerine panelden "Şimdi yeniden derle" de kullanılabilir. Yönlendirme ya da uygulama kodu değişen bir
yayından sonra iş sayfası "Caddy yeniden yüklenmeli" veya "uygulama yeniden başlatılmalı" der (RUNBOOK.md).

Ayarlar (`deploy/.env`, hepsi isteğe bağlı): `BUILDER_TIMEOUT_MIN` (bir işin en uzun süresi, varsayılan 40),
`BUILDER_MIN_FREE_MB` (derlemeden önce gereken boş disk, varsayılan 1500), `BUILDER_MEM_LIMIT` (kapsayıcı belleği,
varsayılan 1200m), `INDEXNOW_KEY` (doluysa ve `DEPLOY_ENV=production` ise değişen sayfa adresleri IndexNow'a gönderilir;
anahtar dosyası `public/<anahtar>.txt` olarak sitede olmalı, bkz. `scripts/indexnow.mjs`). API: `docs/PANEL-API.md`.

Depo bir git deposu olmalı (zip `.git` klasörünü içerir) ve elle değiştirilmemiş olmalı: commit edilmemiş bir
değişiklik varsa derleyici işi çalıştırmaz ve sebebini yazar.

---

## 7c. Panel hesapları, roller, API

**İlk giriş.** Panelde henüz kullanıcı yokken `PANEL_PASSWORD_HASH` şifresi **ilk yöneticiyi** açar: e-posta
`PANEL_ADMIN_EMAIL` (hazır değer `info@campusglobal.com.tr`), şifre site sahibinde (`.env.example` içindeki hazır özet onun şifresi; kendi şifrenizi kullanmak isterseniz adım 4'teki gibi yeni bir özet üretin). Girince
**Kullanıcılar** sekmesinden herkesi kendi e-postasıyla ekleyin; her yeni hesaba bir kerelik şifre üretilir ve yalnız
o an gösterilir, kişi ilk girişte kendi şifresini seçer. Sonra kendinize de bir yönetici hesabı açıp ilk hesabı
kapatabilirsiniz. Kullanıcı varken `PANEL_PASSWORD_HASH` değiştirmek hiçbir hesabı değiştirmez.

**Roller.** Yönetici: her şey (başvurular, kullanıcılar, API anahtarları, kayıtlar, ayarlar, yayına geri dönüş).
Editör: içerik düzenleme ve yayın, eksikler, rakam işaretleri. İzleyici: yalnız okur. Son etkin yönetici kapatılamaz.
Rolü değişen, kapatılan ya da şifresi sıfırlanan kişinin oturumu hemen kapanır.

**Şifre unutuldu.** Yönetici panelde "Şifre sıfırla" der. Hiçbir yönetici giremiyorsa sunucuda:
`docker compose --profile tools run --rm ops node server/ops/panel-user.mjs reset --email <e-posta>`
(liste: `... panel-user.mjs list`, yeni yönetici: `... panel-user.mjs add --email <e-posta> --name "Ad" --role admin`).

**Kayıtlar** (yönetici): kim ne zaman ne yaptı: girişler, hesaplar, başvuru durumları, CSV indirmeler, silmeler,
içerik düzenlemeleri, yayınlar, geri dönüşler. Kişiye ve türe göre süzülür, CSV indirilir.

**Ayarlar** (yönetici): sunucu ayarlarının durumu (e-posta, Analytics, Turnstile, yedek, IndexNow, rakam bekçisi,
derleyici, disk); şifre ve anahtar değerleri hiç gösterilmez. Üç anahtar `.env` gerektirmez: derleyiciyi duraklat,
rakam bekçisinin haftalık turunu duraklat, Search Console doğrulandı.

**API.** Başka bir panel ya da betik `/yonetim/api/v1/` uçlarını kullanır (`docs/PANEL-API.md`, curl örnekleri
içinde). Yönetici Kullanıcılar > API anahtarları bölümünde rolüyle bir anahtar oluşturur (yalnız bir kez görünür),
istekler `Authorization: Bearer cgp_...` başlığıyla gelir. Aynı başlığa Caddy'nin ilk kilidi (`basic_auth`) sığmadığı
için `deploy/Caddyfile` Bearer anahtarlı `/yonetim/api/v1/*` isteklerini ilk kilitten geçirmez; anahtarı uygulama
denetler, panel ekranları yine iki kilitlidir. nginx/Apache'de ilk kilidi açtıysanız `/yonetim/api/v1/` için kapatın,
yoksa anahtarlar çalışmaz. Kaybolan ya da sızan anahtar iptal edilip yenisi açılır.

---

## 8. Yedekler (gece, şifreli)

- Uygulama her gece `BACKUP_HOUR` saatinde (varsayılan 03:00) veritabanının yedeğini alır ve **site sahibinin açık anahtarıyla şifreler**: `/srv/campusglobal/data/backups/leads-YYYYMMDD-HHMM.sqlite.enc`. Son 14 yedek saklanır.
- Sunucuda yedeği açacak anahtar **yoktur**. Sunucu ele geçirilse bile yedekler okunamaz.
- Yedekleri sunucu dışına da kopyalayın (örneğin her gece `rsync` veya `rclone` ile site sahibinin depolama alanına). Sunucunun diski giderse yedek de gider.

Site sahibi anahtarı **kendi bilgisayarında** bir kez üretir (Node.js 24 gerekir, ya da aynı komut Docker ile):

```sh
node server/ops/backup.mjs keygen --out ~/campusglobal-yedek-anahtari
# backup-public.pem  -> kuruluma verilir
# backup-private.pem -> site sahibinde kalır, ayrıca güvenli bir yere (şifre yöneticisi, USB) kopyalanır
```

Hemen bir yedek almak: `docker compose --profile tools run --rm ops node server/ops/backup.mjs now`

**Geri yükleme** (yedeği açabilen tek kişi site sahibidir):

```sh
node server/ops/backup.mjs restore leads-20261112-0300.sqlite.enc --key backup-private.pem --out leads.sqlite
# sunucuda: uygulamayı durdurun, dosyayı koyun, başlatın
docker compose --profile full stop app
cp leads.sqlite /srv/campusglobal/data/leads.sqlite && rm -f /srv/campusglobal/data/leads.sqlite-wal /srv/campusglobal/data/leads.sqlite-shm
chown 1000:1000 /srv/campusglobal/data/leads.sqlite
docker compose --profile full start app
```

Site dosyalarının yedeği gerekmez: her şey pakette ve site sahibinin kaynak deposunda.

---

## 9. Güncelleme ve geri alma

**Güncelleme.** Site sahibi yeni bir zip verdiğinde. Panelden yapılan yazı düzenlemeleri sunucudaki `repo/`
içinde git commit'i olarak durur; yeni zip onları bilmez. Bu yüzden önce derleyiciyi durdurup panel commit'lerini
yeni depoya taşıyın (aşağıdaki `git pull` satırı; çakışma çıkarsa site sahibine haber verin):

```sh
cd /srv/campusglobal/repo/deploy && docker compose --profile full stop builder
cd /srv/campusglobal
mv repo repo-eski && unzip campusglobal-release-<yeni-tarih>.zip
cp repo-eski/deploy/.env repo/deploy/.env && chown -R 1000:1000 repo
git -C repo-eski log --oneline -5                # panelin son commit'leri ("Panel: ...")
git -C repo -c user.name=panel -c user.email=panel@campusglobal.local pull --no-edit ../repo-eski HEAD
                                                 # panel commit'lerini al; zip zaten içeriyorsa "Already up to date"
cd repo/deploy && ./release.sh            # app-only kurulumda: ./release.sh app-only
docker compose --profile full up -d builder
```

`release.sh` yeni yayını derler, tüm kontrolleri çalıştırır, `web/current` bağlantısını çevirir, uygulamayı
yeniden başlatır ve Caddy'yi yeniden yükler. **Derleme veya bir kontrol başarısız olursa canlı site hiç
değişmez**; hata satırı ekranda kalır. Her şey yolundaysa `repo-eski` klasörünü silebilirsiniz.

**Geri alma.** Son 5 yayın saklanır. Bir önceki yayına dönmek:

```sh
cd /srv/campusglobal/repo/deploy
./rollback.sh                 # önceki yayın
./rollback.sh list            # yayın listesi (* canlı olan)
./rollback.sh full 20261112-101500   # belirli bir yayın
```

Veritabanı geri almadan etkilenmez.

---

## 10. Sağlık ve izleme

- `https://campusglobal.com.tr/api/health` her şey yolundaysa `200` ve `{"ok":true,...}` döner. Disk dolmak üzereyse `503` döner.
- Ücretsiz bir dış izleme servisi (örneğin UptimeRobot veya Better Stack) ile iki adresi 5 dakikada bir kontrol ettirin: ana sayfa ve `/api/health`. Uyarılar **site sahibinin telefonuna** gitsin.
- Panelin üst satırı son başvuru zamanını, iletim kuyruğunu, boş diski ve son yedeği gösterir.
- Kayıtlar: `docker compose --profile full logs --tail 100 app` (telefon numarası kayıtlara yazılmaz).

---

## 11. Rakam bekçisi (haftalık rakam kontrolü)

Sitedeki ücret, tarih, nüfus gibi rakamların her biri `src/content/facts/` içinde resmî kaynağıyla ve kaynaktaki
cümleyle (alıntı) birlikte durur. Uygulama **her pazartesi 06:00'da** (İstanbul saati) bu kaynakların hepsini
sırayla açar ve alıntının hâlâ orada olup olmadığına bakar. Ücretsizdir: düz bir sayfa isteği yapar, yapay zekâ
kullanmaz, Gemini kredisi harcamaz, bot korumalarını aşmaya çalışmaz. **Siteyi kendisi değiştirmez.**

- Sonuçlar panelde: `/yonetim/rakamlar/` ("Değişen rakamlar"). Sırasıyla kaynakta değişmiş görünen rakamlar
  (sayfa bağlantıları, sitedeki değer, eski alıntı, kaynaktaki en yakın metin, kaynak bağlantısı), kaynağına
  ulaşılamayanlar, geçerlilik süresi dolan veya 30 gün içinde dolacak olanlar ve 45 gün içinde biten okul fiyat
  listeleri.
- Bir şey değiştiyse, geçen kontrolde okunan bir kaynağa artık ulaşılamıyorsa ya da süresi doluyorsa
  `ALERT_EMAIL` adresine (boşsa `OFFICE_EMAIL`) tek bir e-posta gider: yalnızca sayılar ve panel bağlantısı.
- Bazı kaynaklar otomatik okunamaz (site istekleri engelliyor ya da içeriği script ile yüklüyor). Bunlar
  `scripts/watch/source-rules.mjs` içinde nedeniyle "elle kontrol" diye işaretlidir: panelde sayfanın altında
  kaynak başına bir satır olarak listelenir, değişmiş ya da ulaşılamadı sayılmaz, e-posta göndermez. Aynı dosya
  bazı kaynaklar için okunabilir resmî kopyayı (Excel, PDF, veri servisi) da tanımlar.
- "Şimdi kontrol et" düğmesi kontrolü sıraya koyar (saatte bir). Bir kontrol, fiyat listeleriyle birlikte 5-7 dakika sürer.
- Ayarlar `.env` içinde: `WATCH_ENABLED` (varsayılan açık), `WATCH_CRON` (varsayılan `0 6 * * 1`).
- Uygulama kabı `deploy/app.Dockerfile` ile kurulur ve PDF okuyucuyu (`pdftotext`, poppler-utils) içerir; ilk
  `up -d` ve her `./release.sh` bu imajı kendisi hazırlar. PDF okuyucu bir sebeple yoksa kaynağı PDF olan rakamlar
  "PDF okunamadı" diye ayrı sayılır ve e-posta göndermez; site sahibi onları kendi bilgisayarında `npm run watch`
  ile kontrol eder (macOS: `brew install poppler`).

**Bir rakam değişmişse ne yapılır?** Sunucuyu yöneten kişi bir şey yapmaz; sayfayı **site sahibi** düzeltir:

1. Panelde kaynak bağlantısını açıp yeni rakamı resmî sayfada kendi gözüyle görür. (Bazen sadece sayfanın
   düzeni değişmiştir, rakam aynıdır: o zaman alıntıyı günceller.)
2. Kaynak deposunda `src/content/facts/<konu>.json` dosyasında `value`, `amount`, `quote` ve `checked`
   alanlarını, dosyanın `changedAt` tarihini düzeltir; eski değeri `stale` listesine ekler. Rakamı kullanan
   sayfaların `updatedDate` tarihini günceller. `npm run check:facts` ve `npm run verify` geçmeli.
3. Yeni paket çıkarır (`node scripts/release.mjs`) ve sunucuyu yöneten kişiye verir; o da bölüm 9'daki gibi
   `./release.sh` çalıştırır. Yeni yayınla birlikte bekçi de yeni rakamları kontrol etmeye başlar.
4. Panelde "Düzeltildi" der. Sadece bu hafta görmezden gelmek için "Yoksay (bu hafta)".

### Fiyat listeleri (okul fiyatlarının haftalık kontrolü)

Aynı haftalık kontrol, ardından her kampüsün okul fiyat listesini de açar (`pricesUrl`, fiyat tablosunun kendi
kaynağı ve `scripts/watch/price-rules.mjs` içindeki ek sayfalar) ve **bizim tablodaki her tutarı** (hafta aralığına
göre ders ücreti, kayıt ve diğer ücretler, haftalık ücretler, konaklama) okulun metninde arar. Yapay zekâ yok:
sayı eşleştirme ve metin parmak izi. Binlik ayıracı (`1.500`, `1,500`, `1 500`), ondalık (`27.50`, `27,50`,
`585,-`) ve önde ya da arkada para birimi (`€300`, `300 EUR`) aynı tutar sayılır. Okul toplam yazıyorsa (2 hafta
1.020) haftalık tutarımız (510) da bulunmuş sayılır. **Fiyatı kendisi değiştirmez.**

Panelde `/yonetim/rakamlar/` sayfasının "Fiyat listeleri" bölümü, kampüs başına bir satır:

- **Tutar bulunamadı**: tutarlarımızdan biri okulun listesinde yok; bizim tutar ve satır adı (örneğin
  "GE20, 1-8 hafta: haftalık") gösterilir. Okul fiyatı değiştirmiş olabilir. **E-posta gönderir.**
- **Yeni yıl listesi**: okulun sayfası bizim yılımızdan (`priceYear`) yeni bir fiyat yılını fiyat kelimesinin
  yanında anıyor (başlık, tablo, PDF adı ya da bağlantı metni) veya aynı adresin bir sonraki yıl hâli açılıyor;
  bulunan cümle ve bağlantı gösterilir. Bağlantı bir web sayfasıysa o sayfada fiyat da görünmeli. **E-posta
  gönderir.**
- **Sayfa değişti**: listenin metni geçen haftadan beri değişti ama tutarlarımızın hepsi hâlâ orada; eklenen ve
  çıkan tutarlar listelenir. Yalnız bilgi, e-posta yok.
- **Okunamadı** ve **Elle kontrol**: liste okunamadı (engel, boş sayfa, 404) ya da görüntü olarak yayımlandığı
  için bir kişi elle bakıyor; aşağıda katlanmış listede durur, e-posta göndermez. Sürekli okunamayan bir listeyi
  nedeniyle `price-rules.mjs` içine `mode: 'manual'` olarak yazın.

Bilinen sınır: tutar listenin herhangi bir yerinde aranır. Bizim tutar, aynı listede başka bir satırda da geçen
bir sayıya değişirse (çok merkezli büyük PDF'ler, örneğin St Giles) fark edilmez; o durumda "Sayfa değişti"
satırındaki eklenen/çıkan tutarlara bakın.

**Bir fiyat değişmişse:** site sahibi okulun listesini açıp kendi gözüyle görür, `src/content/priceSheets/<kampüs>.json`
dosyasını ve kampüsün `pricesChecked` / `priceYear` alanlarını günceller, `npm run verify` geçer, yeni yayın çıkar
ve panelde "Güncellendi" der. Kendi bilgisayarında yalnız fiyat listelerini kontrol etmek için
`npm run watch -- --prices` (parmak izleri `.engine/watch-prices.json` dosyasında kalır, git'e girmez).

---

## 12. KVKK notu

Bu sunucu, formlardan gelen kişisel verileri (ad, telefon, ilgilenilen program, araç yanıtları) saklar.
Hukuki çerçeve bir avukat tarafından teyit edilmelidir; aşağıdakiler teknik tarafın bildiği konulardır:

- Veri sorumlusu Avrupa Göç Danışmanlık Ltd. Şti.'dir (Campus Global). Sunucuyu yöneten kişi **veri işleyen** konumundadır. Kurulumdan önce yazılı bir veri işleme sözleşmesi yapılması gerekir.
- **Sunucunun bulunduğu ülke önemlidir.** Sunucu yurt dışındaysa bu bir yurt dışına aktarımdır (KVKK m. 9) ve ayrıca hukuki dayanak (örneğin standart sözleşme ve Kurul'a bildirim) gerekir. Mümkünse Türkiye'de bir sunucu seçin.
- KVKK aydınlatma metni (`/kvkk/`) barındırma hizmetini ve saklama süresini somut olarak anmıyor olabilir; avukat kontrol etmeli.
- Paket şunları kendiliğinden yapar: başvurular iletildikten 180 gün sonra silinir, "Müşteri" işaretliyse anonimleştirilir (`RETENTION_DAYS`); e-postalarda telefon maskelenir; yedekler site sahibinin anahtarıyla şifrelenir; panel iki şifreyle korunur ve hatalı girişler kilitlenir; her başvuruyla KVKK metninin sürümü ve onay zamanı saklanır.
- Bir kişi verilerinin silinmesini isterse: panelde "Telefona göre sil". İşlem geri alınamaz ve kayıt altına alınır (numara maskeli).
- Panelden indirilen CSV dosyaları tam telefon numaralarını içerir; işiniz bitince silin, e-postayla göndermeyin.

---

## 13. Sorun giderme

| Belirti | Bakılacak yer |
|---|---|
| `build-once` ya da bir panel işi "FAIL build-site" ile bitiyor | Satırdaki komutun çıktısı ekranda. Canlı site değişmedi. Derleme klasörü `repo/.release-build/<tarih>-failed` içinde. "was killed (SIGKILL: most likely out of memory" ya da "JavaScript heap out of memory" görürseniz `deploy/.env` içinde `BUILDER_MEM_LIMIT` (panel işleri) veya `BUILD_MEM_LIMIT` (`build-once`) değerini 1500m yapın, sonra `docker compose --profile full up -d builder`. |
| `npm ci` hata veriyor | Sunucunun internete (registry.npmjs.org) çıkışı var mı? `repo/.npm-cache` silinip tekrar denenebilir. |
| Caddy başlamıyor | `docker compose --profile full logs caddy`. Çoğunlukla `PANEL_BASIC_HASH` boş ya da tek tırnak unutulmuş, veya 80/443 portunu başka bir program kullanıyor (`ss -ltnp | grep -E ':80|:443'`). |
| Sertifika alınamıyor | DNS kaydı bu sunucuyu gösteriyor mu (`dig campusglobal.com.tr`)? Cloudflare kullanılıyorsa "DNS only" mi? 80 portu dışarıya açık mı? |
| Form "gönderemedik" diyor, `/api/health` 503 | Disk dolu olabilir (`df -h`). |
| Form 503 veriyor | `LEAD_MODE` yanlış yazılmış olabilir; uygulama kayıtlarında `config_error` satırına bakın. |
| Ofise e-posta gelmiyor | Panelde "başarısız" sayısı var mı? `docker compose --profile full logs app | grep outbox`. SMTP bilgilerini ve spam klasörünü kontrol edin. |
| Panel "E-posta ya da şifre hatalı" | İlk girişte e-posta `PANEL_ADMIN_EMAIL`, şifre `PANEL_PASSWORD_HASH`'in şifresi. Sonrası kişinin kendi hesabı; unutulduysa bölüm 7c. 5 hatalı denemeden sonra 15 dakika kilitlenir. |
| Uygulama kapsayıcısı sürekli yeniden başlıyor | `web/current` henüz yok (önce derleme) ya da `data` klasörü 1000 kullanıcısına ait değil (`chown -R 1000:1000 /srv/campusglobal`). |
| Panelde "Derleyici yanıt vermiyor" | `docker compose --profile full ps builder` ve `logs --tail 100 builder`. Durmuşsa `up -d`. Kayıtlı işler sırada bekler, kaybolmaz. |
| Panel işi "the repo has changes that are not committed" | Sunucuda `repo/` içinde elle bir dosya değişmiş. `cd /srv/campusglobal/repo && git status`; değişikliği site sahibine sorun, sonra commit edin ya da geri alın. |
| Eski bir adres 404 veriyor | `web/current/config/_redirects-report.md` dosyasında o adres var mı? Yoksa site sahibine bildirin. |

---

## Ek: Docker olmadan (systemd)

Denenmedi. Gerekenler: Node.js 24.17 veya üstü, Caddy 2.11 ve panelden içerik düzenleme için `git`.

```sh
cd /srv/campusglobal/repo && CG_HOME=/srv/campusglobal node server/ops/build-site.mjs --home /srv/campusglobal/web
```

`/etc/systemd/system/campusglobal.service`:

```ini
[Unit]
Description=Campus Global app
After=network.target
[Service]
User=campusglobal
EnvironmentFile=/srv/campusglobal/repo/deploy/.env
Environment=APP_HOST=127.0.0.1 APP_PORT=8787 DATA_DIR=/srv/campusglobal/data
ExecStart=/usr/bin/node /srv/campusglobal/web/current/app/app.mjs
Restart=on-failure
[Install]
WantedBy=multi-user.target
```

Panelden içerik düzenleme için uygulamanın ortamına `REPO_DIR=/srv/campusglobal/repo WEB_HOME=/srv/campusglobal/web`
ekleyin ve derleyiciyi ikinci bir servis olarak çalıştırın (`/etc/systemd/system/campusglobal-builder.service`):

```ini
[Unit]
Description=Campus Global builder (panel jobs)
After=network.target
[Service]
User=campusglobal
WorkingDirectory=/srv/campusglobal/repo
EnvironmentFile=/srv/campusglobal/repo/deploy/.env
Environment=DATA_DIR=/srv/campusglobal/data REPO_DIR=/srv/campusglobal/repo WEB_HOME=/srv/campusglobal/web NODE_OPTIONS=--max-old-space-size=768
ExecStart=/usr/bin/node /srv/campusglobal/repo/server/builder.mjs
Restart=on-failure
[Install]
WantedBy=multi-user.target
```

Caddy için `deploy/Caddyfile` içindeki `app:8787` yerine `127.0.0.1:8787` yazın ve ortam değişkenlerini Caddy'ye verin.
`.env` dosyasındaki tek tırnaklı değerler systemd'de de çalışır, ama boşluk içeren `MAIL_FROM` değerini çift tırnak içine alın.
