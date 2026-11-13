// poster-variants: for every <id>.webp poster in public/videos/stories/ (perf pass 2026-11-13) writes
// - <id>-m.webp, a 360 px wide copy for the srcset of the video wall and the inline video cards (a phone
//   tile is about 200 CSS px wide, so at 1.75x it needs about 350 px, not the 540 px original);
// - <id>-sq.webp, the square the compact home cards show (.vw-row-compact: aspect 1:1, object-position
//   50% 16%), cut at exactly that position, so the card looks the same with about half the bytes.
// Usage: node scripts/poster-variants.mjs [--force]   (skips variants newer than their poster)
// Posters that are already 360 px wide or less are copied unchanged (never upscaled).
import { readdirSync, statSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const DIR = fileURLToPath(new URL('../public/videos/stories/', import.meta.url));
const WIDTH = 360;
const SQUARE_Y = 0.16; // keep in step with `.vw-row-compact .vw-video` object-position in line-art.css
const force = process.argv.includes('--force');

let made = 0;
for (const name of readdirSync(DIR)) {
  if (!/^[A-Za-z0-9_-]+\.webp$/.test(name) || /-(t|m|sq)\.webp$/.test(name)) continue;
  const src = DIR + name;
  const fresh = (out) => {
    try {
      return !force && statSync(out).mtimeMs >= statSync(src).mtimeMs;
    } catch {
      return false; // no variant yet
    }
  };
  const { width = 0, height = 0 } = await sharp(src).metadata();
  const mid = DIR + name.replace(/\.webp$/, '-m.webp');
  if (!fresh(mid)) {
    if (width <= WIDTH) copyFileSync(src, mid);
    else await sharp(src).resize({ width: WIDTH }).webp({ quality: 72 }).toFile(mid);
    made++;
  }
  const sq = DIR + name.replace(/\.webp$/, '-sq.webp');
  if (!fresh(sq)) {
    const top = Math.round(SQUARE_Y * (height - width));
    await sharp(src).extract({ left: 0, top, width, height: width }).webp({ quality: 72 }).toFile(sq);
    made++;
  }
}
console.log(`poster-variants: ${made} written`);
