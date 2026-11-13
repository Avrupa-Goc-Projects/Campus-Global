// Prints `id uploaded seconds` for every video in public/videos/stories/. The upload date comes from
// the Instagram download file name (<date>_<time>_UTC_<id>.mp4), the length from ffprobe.
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const IG = '/Users/sucreistaken/Desktop/Projects/avrupa/campusglobal-instagram';
const dates = new Map();
for (const account of ['campusgloball', 'campus.italya']) {
  for (const f of readdirSync(join(IG, account)).filter((x) => x.endsWith('.mp4'))) {
    const m = /^(\d{4}-\d{2}-\d{2})_\d{2}-\d{2}-\d{2}_UTC_(.+)\.mp4$/.exec(f);
    if (m) dates.set(m[2], m[1]);
  }
}
for (const f of readdirSync('public/videos/stories').filter((x) => x.endsWith('.mp4')).sort()) {
  const id = f.slice(0, -4);
  const sec = Math.round(Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', join('public/videos/stories', f)], { encoding: 'utf8' })));
  console.log(`${id} ${dates.get(id) ?? '(no date: not an Instagram download)'} ${sec}`);
}
