// indexnow: submit URLs to IndexNow (Bing, Yandex, Seznam, Naver, Yep; Google does not use IndexNow).
// Post-launch only (plan section 13.2). Port of Avrupa Goc 17-seo/teknik/indexnow.mjs with the host parametrised.
//
// Usage: node scripts/indexnow.mjs --key <key> [--dist dist] [--sitemap file.xml] [--only-changed urls.txt]
//        [--host campusglobal.com.tr] [--send]
// Without --send it only prints the payload (dry run). Setup once: put a file `<key>.txt` that contains the
// key into public/ so it is served at https://campusglobal.com.tr/<key>.txt (the dry run checks dist/ for it).
// Every URL must be on --host; the preview host and the www host are refused.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { isMain, parseArgs } from './lib/common.mjs';

export const ENDPOINT = 'https://api.indexnow.org/indexnow';
const KEY_RE = /^[a-zA-Z0-9-]{8,128}$/;

const locsOf = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);

/** URLs of a sitemap file; a sitemap index is followed through sibling files named like the index entries. */
export function sitemapUrls(file) {
  const xml = readFileSync(file, 'utf8');
  if (!/<sitemapindex/.test(xml)) return locsOf(xml);
  return locsOf(xml).flatMap((loc) => {
    const sibling = join(dirname(file), new URL(loc).pathname.split('/').pop());
    return existsSync(sibling) ? sitemapUrls(sibling) : [];
  });
}

/** Builds the IndexNow body. Throws on a bad key, a foreign URL or an empty list. */
export function buildPayload({ key, host, urls }) {
  if (!KEY_RE.test(key ?? '')) throw new Error('a key of 8-128 chars [a-zA-Z0-9-] is required: --key <key>');
  const unique = [...new Set(urls)];
  const foreign = unique.filter((u) => new URL(u).host !== host || new URL(u).protocol !== 'https:');
  if (foreign.length) throw new Error(`${foreign.length} URL(s) are not https://${host}/..., first: ${foreign[0]}`);
  if (unique.length === 0) throw new Error('no URLs to submit');
  return { host, key, keyLocation: `https://${host}/${key}.txt`, urlList: unique.slice(0, 10000) };
}

if (isMain(import.meta.url)) {
  const { flags } = parseArgs(process.argv.slice(2), { strings: ['key', 'dist', 'sitemap', 'only-changed', 'host'] });
  const host = flags.host ?? 'campusglobal.com.tr';
  const dist = resolve(flags.dist ?? 'dist');
  try {
    const urls = flags['only-changed']
      ? readFileSync(flags['only-changed'], 'utf8').split('\n').map((s) => s.trim()).filter(Boolean)
      : sitemapUrls(resolve(flags.sitemap ?? join(dist, 'sitemap-index.xml')));
    const body = buildPayload({ key: flags.key, host, urls });
    const keyFile = join(dist, `${body.key}.txt`);
    if (!existsSync(keyFile) || readFileSync(keyFile, 'utf8').trim() !== body.key) {
      console.error(`WARN ${keyFile}: missing or not equal to the key; IndexNow will reject the submission until it is served at ${body.keyLocation}`);
    }
    if (!flags.send) {
      console.log(`dry run: ${body.urlList.length} URLs would be submitted to ${ENDPOINT}`);
      console.log(JSON.stringify({ ...body, urlList: body.urlList.slice(0, 5) }, null, 2));
      process.exit(0);
    }
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(body),
    });
    console.log(`IndexNow response: ${res.status} ${res.statusText} (200 or 202 = accepted)`);
    process.exit(res.status === 200 || res.status === 202 ? 0 : 1);
  } catch (e) {
    console.error(`FAIL indexnow: ${e.message}`);
    process.exit(1);
  }
}
