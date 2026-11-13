// Outgoing e-mail (nodemailer). Transports: `smtp` (the office mail server), `file` (writes .eml
// files into MAIL_FILE_DIR, for a dry run: nothing leaves the machine) and `none`.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import nodemailer from 'nodemailer';

/** Same rule as worker/lead.ts maskPhone(): `+905321234567` becomes `+90********67`. */
export function maskPhone(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  if (digits.length <= 4) return '*'.repeat(digits.length);
  const prefix = String(phone).startsWith('+') ? '+' : '';
  return `${prefix}${digits.slice(0, 2)}${'*'.repeat(digits.length - 4)}${digits.slice(-2)}`;
}

/**
 * Returns `send(message)` for the configured transport, or null for `none`.
 * `override` (tests): a nodemailer transport object to use instead.
 * @param {any} mail
 * @param {any} [override]
 * @returns {((message: any) => Promise<any>) | null}
 */
export function createMailer(mail, override = null) {
  if (override) return (message) => override.sendMail({ from: mail.from, ...message });
  if (mail.transport === 'none') return null;
  if (mail.transport === 'file') {
    const transport = nodemailer.createTransport({ streamTransport: true, buffer: true, newline: 'unix' });
    return async (message) => {
      const info = await transport.sendMail({ from: mail.from, ...message });
      mkdirSync(mail.fileDir, { recursive: true });
      const file = join(mail.fileDir, `${new Date().toISOString().replace(/[:.]/g, '-')}-${Math.random().toString(36).slice(2, 8)}.eml`);
      writeFileSync(file, info.message);
      return { ...info, file };
    };
  }
  const transport = nodemailer.createTransport({
    host: mail.host,
    port: mail.port,
    secure: mail.secure,
    ...(mail.user ? { auth: { user: mail.user, pass: mail.pass } } : {}),
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  return (message) => transport.sendMail({ from: mail.from, ...message });
}

const FORM_LABEL = {
  lead: 'Danışmanlık formu',
  soru: 'Soru formu',
  calc: 'Hesaplama aracı',
  eligibility: 'Uygunluk kontrolü',
  office: 'Ofis randevusu',
  'yks-robot': 'YKS tercih robotu',
};

/** Office e-mail for one new lead: name, masked phone, a few facts and the panel link. Never the full phone. */
export function newLeadMessage(row, { publicUrl, to }) {
  const link = `${publicUrl}/yonetim/basvurular/?q=${encodeURIComponent(row.lead_id)}`;
  const form = FORM_LABEL[row.form] ?? row.form;
  const lines = [
    'Siteden yeni bir başvuru geldi.',
    '',
    `Ad soyad: ${row.name}`,
    `Telefon: ${maskPhone(row.phone)} (tam numara panelde)`,
    `Form: ${form}`,
  ];
  if (row.who) lines.push(`Kimin için: ${row.who === 'parent' ? 'Veli' : 'Öğrenci'}`);
  if (row.program) lines.push(`Program: ${row.program}`);
  if (row.country) lines.push(`Ülke: ${row.country}`);
  if (row.office) lines.push(`Ofis: ${row.office}`);
  if (row.preferred_day) lines.push(`Tercih edilen gün: ${row.preferred_day}`);
  lines.push(`Sayfa: ${row.page_path}`, `Kayıt no: ${row.lead_id}`, '', `Panelde aç: ${link}`, '', 'Bu e-posta otomatik gönderildi. Telefon numarası KVKK gereği maskelenmiştir.');
  return {
    to,
    subject: `Yeni başvuru: ${row.name} (${form})`,
    text: lines.join('\n'),
  };
}

export function silenceAlertMessage({ lastLeadAt, workingDays, publicUrl, to }) {
  const last = lastLeadAt ? new Date(lastLeadAt).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' }) : 'hiç başvuru yok';
  return {
    to,
    subject: `Uyarı: ${workingDays} iş günüdür siteden başvuru gelmedi`,
    text: [
      `Son ${workingDays} iş gününde siteden hiç başvuru gelmedi.`,
      `Son başvuru: ${last}`,
      '',
      'Bu genellikle bir arıza işaretidir. Kontrol edin:',
      `1. Site açılıyor mu: ${publicUrl}/`,
      `2. Sağlık durumu: ${publicUrl}/api/health`,
      `3. Panel: ${publicUrl}/yonetim/`,
      '4. Formu siteden bir kez deneyin.',
    ].join('\n'),
  };
}

export function outboxFailedMessage({ count, publicUrl, to }) {
  return {
    to,
    subject: `Uyarı: ${count} başvuru iletilemedi`,
    text: [
      `${count} başvuru e-posta, Make veya CRM hedefine tüm denemelere rağmen iletilemedi.`,
      'Başvurular kaybolmadı, panelde duruyor.',
      `Panel: ${publicUrl}/yonetim/`,
    ].join('\n'),
  };
}

/** The figure watcher's alert: counts and the panel link only (no figures, no sources, no pages). */
export function watchAlertMessage({ counts, publicUrl, to }) {
  const parts = [
    counts.changed ? `${counts.changed} değişmiş` : '',
    counts.unreachable ? `${counts.unreachable} kaynağına yeni ulaşılamayan` : '',
    counts.due ? `${counts.due} süresi dolan veya yaklaşan` : '',
  ].filter(Boolean);
  const listParts = [
    counts.pricesMissing ? `${counts.pricesMissing} fiyat listesinde tutar bulunamadı` : '',
    counts.newYear ? `${counts.newYear} okulda yeni yıl listesi` : '',
  ].filter(Boolean);
  const subject = parts.length
    ? `Rakam bekçisi: ${parts.join(', ')} rakam${listParts.length ? `; ${listParts.join(', ')}` : ''}`
    : listParts.length
      ? `Rakam bekçisi: ${listParts.join(', ')}`
      : `Rakam bekçisi: ${counts.prices} fiyat listesi bitiyor`;
  return {
    to,
    subject,
    text: [
      'Rakam kontrolü bitti. Sitedeki bazı rakamlar bir kişinin bakmasını bekliyor.',
      '',
      `Kaynakta değişmiş görünen rakam: ${counts.changed}`,
      `Geçen kontrolde okunan, bu kontrolde kaynağına ulaşılamayan rakam: ${counts.unreachable}`,
      `Geçerlilik süresi dolan veya 30 gün içinde dolacak rakam: ${counts.due}`,
      `45 gün içinde biten veya bitmiş okul fiyat listesi: ${counts.prices}`,
      `Tutarlarımızdan biri okulun listesinde bulunamayan kampüs: ${counts.pricesMissing ?? 0}`,
      `Okulun daha yeni yıl fiyat listesi görünen kampüs: ${counts.newYear ?? 0}`,
      '',
      `Ayrıntılar panelde: ${publicUrl}/yonetim/rakamlar/`,
      '',
      'Site kendiliğinden değişmez: sayfayı bir kişi düzeltir ve yeni yayın çıkar (README-KURULUM.md, "Rakam bekçisi").',
    ].join('\n'),
  };
}
