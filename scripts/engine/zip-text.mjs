// Text of the two archive formats some official statistics come in: a ZIP that holds CSV or text files (ISTAT) and
// an Excel workbook (.xlsx, US Census). Only node:zlib; no dependency. A row of a sheet is its cell values joined by
// one space and a CSV keeps its own lines, which is how the stored quotes of such sources were written.
import { inflateRawSync } from 'node:zlib';

/** Uncompressed text larger than this is not extracted (the server has little memory). */
export const MAX_UNZIPPED_BYTES = 64 * 1024 * 1024;

/** True for the first bytes of a ZIP file (xlsx is one too). */
export const isZip = (buf) => buf.length > 4 && buf.readUInt32LE(0) === 0x04034b50;

/** Entries of a ZIP buffer: `[{ name, read: () => Buffer }]`. Throws on a damaged or unsupported archive. */
export function zipEntries(buf, { maxBytes = MAX_UNZIPPED_BYTES } = {}) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65_557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd === -1) throw new Error('not a ZIP archive (no end of central directory)');
  const count = buf.readUInt16LE(eocd + 10);
  let at = buf.readUInt32LE(eocd + 16);
  const out = [];
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(at) !== 0x02014b50) throw new Error('damaged ZIP central directory');
    const method = buf.readUInt16LE(at + 10);
    const compressed = buf.readUInt32LE(at + 20);
    const size = buf.readUInt32LE(at + 24);
    const nameLen = buf.readUInt16LE(at + 28);
    const extraLen = buf.readUInt16LE(at + 30);
    const commentLen = buf.readUInt16LE(at + 32);
    const local = buf.readUInt32LE(at + 42);
    const name = buf.subarray(at + 46, at + 46 + nameLen).toString('utf8');
    at += 46 + nameLen + extraLen + commentLen;
    out.push({
      name,
      size,
      read: () => {
        if (size > maxBytes) throw new Error(`${name} is larger than ${maxBytes} bytes unpacked`);
        if (buf.readUInt32LE(local) !== 0x04034b50) throw new Error(`damaged ZIP entry ${name}`);
        const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
        const data = buf.subarray(start, start + compressed);
        if (method === 0) return data;
        if (method === 8) return inflateRawSync(data, { maxOutputLength: maxBytes });
        throw new Error(`ZIP entry ${name} uses unsupported compression ${method}`);
      },
    });
  }
  return out;
}

const XML_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const unescapeXml = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (XML_ENTITIES[e] ?? m)));
const textOf = (xml) => unescapeXml([...xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => m[1]).join(''));

/**
 * A numeric cell as Excel shows it at most: 15 significant digits, so a binary artefact of the stored double
 * ("47709.899999999994") reads as the figure people see ("47709.9"). Anything that is not a plain number is kept.
 */
export const excelNumber = (raw) => {
  const m = /^-?(\d+)\.(\d+)$/.exec(raw);
  return m && `${m[1]}${m[2]}`.replace(/^0+/, '').length > 15 ? String(Number(Number(raw).toPrecision(15))) : raw;
};

/** Text of an .xlsx workbook: every sheet, one line per row, cell values joined by one space. */
export function xlsxToText(entries) {
  const byName = new Map(entries.map((e) => [e.name, e]));
  const shared = byName.has('xl/sharedStrings.xml') ? [...byName.get('xl/sharedStrings.xml').read().toString('utf8').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => textOf(m[1])) : [];
  const sheets = entries.filter((e) => /^xl\/worksheets\/sheet\d+\.xml$/.test(e.name)).sort((a, b) => Number(/\d+/.exec(a.name)[0]) - Number(/\d+/.exec(b.name)[0]));
  const lines = [];
  for (const sheet of sheets) {
    const xml = sheet.read().toString('utf8');
    for (const row of xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
      const cells = [];
      for (const c of row[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const attrs = c[1];
        const body = c[2] ?? '';
        const type = /\bt="(\w+)"/.exec(attrs)?.[1];
        let value;
        if (type === 'inlineStr') value = textOf(body);
        else {
          const v = /<v>([\s\S]*?)<\/v>/.exec(body)?.[1];
          if (v === undefined) continue;
          value = type === 's' ? (shared[Number(v)] ?? '') : !type || type === 'n' ? excelNumber(unescapeXml(v)) : unescapeXml(v);
        }
        if (String(value).trim() !== '') cells.push(String(value).trim());
      }
      if (cells.length) lines.push(cells.join(' '));
    }
  }
  return lines.join('\n');
}

/**
 * Text of a ZIP download: an .xlsx workbook as rows, any other archive as the concatenation of its text-like files
 * (csv, txt, tsv, json, xml), each decoded as UTF-8 (latin1 when it is not valid UTF-8).
 */
export function zipToText(buf, opts = {}) {
  const entries = zipEntries(buf, opts);
  if (entries.some((e) => e.name === 'xl/workbook.xml')) return xlsxToText(entries);
  const parts = [];
  const max = opts.maxBytes ?? MAX_UNZIPPED_BYTES;
  let total = 0;
  for (const e of entries) {
    if (!/\.(csv|txt|tsv|json|xml)$/i.test(e.name)) continue;
    total += e.size;
    if (total > max) throw new Error(`archive text is larger than ${max} bytes unpacked`);
    const data = e.read();
    let text;
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(data);
    } catch {
      text = data.toString('latin1');
    }
    parts.push(text);
  }
  return parts.join('\n');
}
