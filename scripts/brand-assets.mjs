// Regenerates the favicons, manifest icons and the default OG image from the client's own brand files
// in public/brand/ (copied from the live site, plan 5.6). Run by hand: `node scripts/brand-assets.mjs`.
// Not part of the build. Uses sharp, which Astro already installs.
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const MARK = `${root}brand/logo-mark.png`; // 500x500, transparent
const LOGO = `${root}brand/campus-global-logo.png`; // 500x166, transparent, charcoal wordmark
const TEAL_50 = '#ECFAF7'; // site.themeColor, soft panel colour of mock C
const WHITE = '#FFFFFF';

/** The mark cropped to its visible pixels, as a PNG buffer. */
async function trimmedMark() {
  return sharp(MARK).trim().png().toBuffer();
}

/** Square icon: the trimmed mark centred with `pad` (fraction of size) on each side. */
async function squareIcon(size, pad, background) {
  const inner = Math.round(size * (1 - 2 * pad));
  const mark = await sharp(await trimmedMark())
    .resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  const base = sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: background ?? { r: 0, g: 0, b: 0, alpha: 0 },
    },
  });
  return base.composite([{ input: mark, gravity: 'centre' }]).png({ compressionLevel: 9 }).toBuffer();
}

/** ICO container with embedded PNG images (supported by every current browser). */
function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const entries = [];
  let offset = 6 + 16 * pngs.length;
  for (const { size, data } of pngs) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2); // palette
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(entry);
  }
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

async function main() {
  const icoSizes = [16, 32, 48];
  const icoPngs = [];
  for (const size of icoSizes) icoPngs.push({ size, data: await squareIcon(size, 0.04) });
  await writeFile(`${root}favicon.ico`, ico(icoPngs));

  await writeFile(`${root}apple-touch-icon.png`, await squareIcon(180, 0.14, WHITE));
  await writeFile(`${root}icon-192.png`, await squareIcon(192, 0.12, WHITE));
  await writeFile(`${root}icon-512.png`, await squareIcon(512, 0.12, WHITE));

  // Default OG card: 1200x630 teal-50 with the full logo at its native width (no upscaling blur).
  // It carries no text and no claims (plan 5.6).
  const logo = await sharp(LOGO).png().toBuffer();
  const og = await sharp({ create: { width: 1200, height: 630, channels: 3, background: TEAL_50 } })
    .composite([{ input: logo, gravity: 'centre' }])
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();
  await writeFile(`${root}og/default.jpg`, og);
  console.log('brand assets written');
}

await main();
