// Server configuration from environment variables. Every variable is documented in Turkish in
// .env.example; this module only parses, applies defaults and reports problems.
import { join, resolve } from 'node:path';
import { parseCron } from './cron.mjs';

const bool = (v, def = false) => {
  if (v === undefined || v === '') return def;
  return ['1', 'true', 'yes', 'on', 'evet'].includes(String(v).trim().toLowerCase());
};
const int = (v, def) => {
  const n = Number.parseInt(String(v ?? ''), 10);
  return Number.isFinite(n) ? n : def;
};
const str = (v, def = '') => (v === undefined || v === null || String(v).trim() === '' ? def : String(v).trim());
const list = (v, def = []) =>
  str(v) === '' ? def : String(v).split(',').map((s) => s.trim()).filter(Boolean);

/**
 * @param {Record<string, string | undefined>} env usually process.env
 */
export function loadConfig(env = process.env) {
  const dataDir = resolve(str(env.DATA_DIR, './data'));
  const publicUrl = str(env.PUBLIC_URL, 'https://campusglobal.com.tr').replace(/\/+$/, '');
  const smtpHost = str(env.SMTP_HOST);
  const mailTransport = str(env.MAIL_TRANSPORT, smtpHost ? 'smtp' : 'none').toLowerCase();
  const config = {
    host: str(env.APP_HOST, '127.0.0.1'),
    port: int(env.APP_PORT, 8787),
    publicUrl,
    deployEnv: str(env.DEPLOY_ENV, 'production'),
    dataDir,
    dbFile: resolve(str(env.DB_FILE, join(dataDir, 'leads.sqlite'))),
    lead: {
      mode: str(env.LEAD_MODE, 'db'),
      rateLimit: int(env.LEAD_RATE_LIMIT, 5),
      rateWindowSec: int(env.LEAD_RATE_WINDOW_SEC, 60),
      trustedProxies: list(env.TRUSTED_PROXIES, ['127.0.0.1', '::1']),
      clientIpHeader: str(env.CLIENT_IP_HEADER, 'x-forwarded-for').toLowerCase(),
      turnstileSecret: str(env.TURNSTILE_SECRET),
    },
    forward: {
      makeHookUrl: str(env.MAKE_HOOK_URL),
      crmUrl: str(env.CRM_URL),
      crmSecret: str(env.CRM_SECRET),
      crmFormSite: str(env.CRM_FORM_SITE),
      crmSource: str(env.CRM_SOURCE),
      maxAttempts: int(env.OUTBOX_MAX_ATTEMPTS, 12),
      intervalSec: int(env.OUTBOX_INTERVAL_SEC, 30),
    },
    meta: {
      pixelId: str(env.META_PIXEL_ID, '1115142594363113'),
      capiToken: str(env.META_CAPI_TOKEN),
      testEventCode: str(env.META_TEST_EVENT_CODE),
    },
    mail: {
      transport: mailTransport, // smtp | file | none
      host: smtpHost,
      port: int(env.SMTP_PORT, 587),
      secure: bool(env.SMTP_SECURE, int(env.SMTP_PORT, 587) === 465),
      user: str(env.SMTP_USER),
      pass: str(env.SMTP_PASS),
      from: str(env.MAIL_FROM, 'Campus Global Site <no-reply@campusglobal.com.tr>'),
      officeTo: list(env.OFFICE_EMAIL),
      alertTo: list(env.ALERT_EMAIL),
      fileDir: resolve(str(env.MAIL_FILE_DIR, join(dataDir, 'mail-out'))),
    },
    panel: {
      // Seeds the first admin (users table empty); afterwards people log in with their own e-mail and password.
      passwordHash: str(env.PANEL_PASSWORD_HASH),
      adminEmail: str(env.PANEL_ADMIN_EMAIL, 'admin@campusglobal.local').toLowerCase(),
      adminName: str(env.PANEL_ADMIN_NAME, 'Yönetici'),
      sessionHours: int(env.PANEL_SESSION_HOURS, 12),
      maxLoginFailures: int(env.PANEL_MAX_LOGIN_FAILURES, 5),
      lockMinutes: int(env.PANEL_LOCK_MINUTES, 15),
      pageSize: int(env.PANEL_PAGE_SIZE, 50),
    },
    jobs: {
      retentionDays: int(env.RETENTION_DAYS, 180),
      silenceWorkingDays: int(env.SILENCE_ALERT_WORKING_DAYS, 3),
      dailyHour: int(env.DAILY_JOB_HOUR, 9),
      timeZone: str(env.TIME_ZONE, 'Europe/Istanbul'),
      backupDir: resolve(str(env.BACKUP_DIR, join(dataDir, 'backups'))),
      backupPublicKeyFile: str(env.BACKUP_PUBLIC_KEY_FILE),
      backupKeep: int(env.BACKUP_KEEP, 14),
      backupHour: int(env.BACKUP_HOUR, 3),
      minFreeDiskMb: int(env.MIN_FREE_DISK_MB, 500),
      enabled: bool(env.JOBS_ENABLED, true),
    },
    // Panel v2: the app reads the repo (read-only mount) and the releases; the builder service writes both.
    content: {
      repoDir: str(env.REPO_DIR) ? resolve(str(env.REPO_DIR)) : '',
      webHome: str(env.WEB_HOME) ? resolve(str(env.WEB_HOME)) : str(env.CG_HOME) ? resolve(str(env.CG_HOME), 'web') : '',
      insightsFile: resolve(str(env.INSIGHTS_FILE, join(dataDir, 'insights.json'))),
    },
    // The content engine's SQLite ledger (budget, operational settings, review flags), shared by the builder (which
    // runs the engine) and the app (which shows it and changes the operational settings). Default:
    // <repo>/.engine/engine.db; on the server it lives in DATA_DIR (deploy/compose.yaml), the only folder both write.
    engine: {
      dbFile: str(env.ENGINE_DB) ? resolve(str(env.ENGINE_DB)) : '',
    },
    builder: {
      pollSec: Math.max(1, int(env.BUILDER_POLL_SEC, 3)),
      timeoutMin: Math.max(1, int(env.BUILDER_TIMEOUT_MIN, 40)),
      minFreeMb: int(env.BUILDER_MIN_FREE_MB, 1500),
      buildCommand: str(env.BUILDER_BUILD_CMD),
      indexNowKey: str(env.INDEXNOW_KEY),
    },
    watch: {
      enabled: bool(env.WATCH_ENABLED, true),
      cron: str(env.WATCH_CRON, '0 6 * * 1'),
      manifestFile: str(env.WATCH_MANIFEST),
      delayMs: int(env.WATCH_DELAY_MS, 1500),
      concurrency: Math.max(1, int(env.WATCH_CONCURRENCY, 3)),
    },
  };
  return config;
}

/** Problems that make the server refuse to start (production) or warn (elsewhere). */
export function checkConfig(config) {
  const errors = [];
  const warnings = [];
  const mode = config.lead.mode.toLowerCase();
  if (config.deployEnv === 'production' && !['db', 'make', 'crm', 'both'].includes(mode)) {
    errors.push(`LEAD_MODE must be db, make, crm or both in production (got "${config.lead.mode}")`);
  }
  if (!config.panel.passwordHash) warnings.push('PANEL_PASSWORD_HASH is empty: no first admin can be seeded (fine once the panel has users)');
  else if (!config.panel.passwordHash.startsWith('scrypt:')) errors.push('PANEL_PASSWORD_HASH is not a scrypt hash (run: node server/ops/hash-password.mjs)');
  if (config.mail.transport === 'smtp' && !config.mail.host) errors.push('MAIL_TRANSPORT=smtp needs SMTP_HOST');
  if (!['smtp', 'file', 'none'].includes(config.mail.transport)) errors.push(`MAIL_TRANSPORT must be smtp, file or none (got "${config.mail.transport}")`);
  if (config.mail.transport !== 'none' && config.mail.officeTo.length === 0) warnings.push('OFFICE_EMAIL is empty: no e-mail per new lead');
  if (mode === 'db' && config.mail.transport === 'none' && !config.forward.makeHookUrl && !config.forward.crmUrl) {
    warnings.push('LEAD_MODE=db with no SMTP, Make or CRM: leads are visible in the panel only');
  }
  if (Boolean(config.forward.crmUrl) !== Boolean(config.forward.crmSecret)) warnings.push('CRM_URL and CRM_SECRET must both be set to forward to the CRM');
  if (config.watch.enabled) {
    try {
      parseCron(config.watch.cron);
    } catch (err) {
      warnings.push(`WATCH_CRON is invalid, the figure watcher is off: ${err.message}`);
      config.watch.enabled = false;
    }
  }
  if (!config.jobs.backupPublicKeyFile) warnings.push('BACKUP_PUBLIC_KEY_FILE is empty: nightly backups are disabled');
  if (config.host !== '127.0.0.1' && config.host !== '::1' && config.host !== 'localhost') {
    warnings.push(`APP_HOST=${config.host}: the app listens beyond loopback (expected only inside Docker)`);
  }
  return { errors, warnings };
}

/** Outbox targets implied by the configuration (mode `db`). */
export function forwardTargets(config) {
  const targets = [];
  if (config.mail.transport !== 'none' && config.mail.officeTo.length > 0) targets.push('email');
  if (config.forward.makeHookUrl) targets.push('make');
  if (config.forward.crmUrl && config.forward.crmSecret) targets.push('crm');
  return targets;
}
