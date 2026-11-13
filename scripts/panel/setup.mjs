// "Kurulum eksikleri": what the running server's configuration still lacks. Computed by the panel module at render
// time from the app's config (server/config.mjs loadConfig) and environment, never by the insights CLI, and never
// shows a secret value (only whether it is set). Dependency-free so the server bundle can import it.
import { makeItem } from './item.mjs';

const on = (v) => ['1', 'true', 'yes', 'on', 'evet'].includes(String(v ?? '').trim().toLowerCase());
const set = (v) => String(v ?? '').trim() !== '';

/**
 * Setup gaps as items of section `kurulum`. `config`: the app config; `env`: process.env (for the build-time
 * PUBLIC_* values and flags the config does not parse yet: PUBLIC_GA_ID, PUBLIC_TURNSTILE_SITE_KEY, INDEXNOW_KEY,
 * SEARCH_CONSOLE_VERIFIED). A value in `config.site` wins over the environment when a later config adds it.
 */
export function setupItems(config = {}, env = {}) {
  const site = config.site ?? {};
  const items = [];
  const add = (id, severity, title, detail) => items.push(makeItem({ id: `kurulum:${id}`, section: 'kurulum', kind: `setup-${id}`, severity, title, detail, family: 'site', editHref: null }));

  const mail = config.mail ?? {};
  if (mail.transport !== 'smtp' || !set(mail.host)) {
    add('smtp', 'yüksek', 'E-posta (SMTP) ayarlı değil', 'Yeni başvuru e-postası ve uyarılar gitmez; başvurular yalnız panelde görünür. .env içinde SMTP_HOST, SMTP_USER, SMTP_PASS ve OFFICE_EMAIL doldur, uygulamayı yeniden başlat.');
  } else if (!(mail.officeTo ?? []).length) {
    add('office-email', 'yüksek', 'Ofis e-posta adresi (OFFICE_EMAIL) boş', 'SMTP ayarlı ama yeni başvuruların gideceği adres yok. .env içinde OFFICE_EMAIL doldur.');
  }
  const ga = site.gaId ?? env.PUBLIC_GA_ID;
  if (!set(ga)) add('ga', 'orta', 'Google Analytics kimliği boş', 'Ziyaret ölçülmüyor. .env içinde PUBLIC_GA_ID (G-...) doldur; yeni yayın gerekir (değer sayfalara derlenir).');
  const tsSecret = config.lead?.turnstileSecret;
  const tsKey = site.turnstileSiteKey ?? env.PUBLIC_TURNSTILE_SITE_KEY;
  if (!set(tsSecret) && !set(tsKey)) {
    add('turnstile', 'düşük', 'Bot koruması (Turnstile) kapalı', 'Formlar yalnız hız sınırıyla korunuyor. Spam gelirse PUBLIC_TURNSTILE_SITE_KEY ve TURNSTILE_SECRET birlikte doldur.');
  } else if (set(tsSecret) !== set(tsKey)) {
    add('turnstile-half', 'yüksek', 'Turnstile yarım ayarlı', 'Site anahtarı ile gizli anahtardan yalnız biri dolu; bu hâlde formlar çalışmaz. İkisini birden doldur ya da ikisini de boşalt.');
  }
  if (!set(config.jobs?.backupPublicKeyFile)) {
    add('backup', 'yüksek', 'Gece yedeği kapalı', 'Başvurular ve panel kayıtları yedeklenmiyor. .env içinde BACKUP_PUBLIC_KEY_FILE ile site sahibinin açık anahtarını göster (README-KURULUM.md, "Yedek").');
  }
  if (config.jobs && config.jobs.enabled === false) {
    add('jobs', 'yüksek', 'Zamanlanmış işler kapalı (JOBS_ENABLED)', 'İletim kuyruğu, KVKK silme, yedek ve rakam bekçisi çalışmaz.');
  }
  const indexNow = site.indexNowKey ?? env.INDEXNOW_KEY;
  if (!set(indexNow)) add('indexnow', 'düşük', 'IndexNow kapalı', 'Yeni ve değişen sayfalar Bing ve Yandex’e bildirilmiyor. INDEXNOW_KEY doldur ve anahtar dosyasını public/ içine koy.');
  const gsc = site.searchConsoleVerified ?? on(env.SEARCH_CONSOLE_VERIFIED);
  if (!gsc) add('search-console', 'orta', 'Search Console doğrulanmadı', 'Google’ın siteyi nasıl gördüğü (dizin, hata, arama sorguları) izlenmiyor. Search Console’da alan adını doğrula, site haritasını gönder, sonra SEARCH_CONSOLE_VERIFIED=true yaz.');
  return items;
}
