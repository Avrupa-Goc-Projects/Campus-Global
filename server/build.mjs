// Bundles the server (server/main.mjs + worker/lead.ts + the src/ modules it imports + nodemailer) into
// ONE file, server/dist/app.mjs, that runs on plain Node 24 with no node_modules and no TypeScript.
// Next to it goes watch-manifest.json: the figures of this tree for the weekly figure watcher (server/watch.mjs).
// Usage: node server/build.mjs [--out <file>]
import { build } from 'esbuild';
import { statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MANIFEST_FILE, buildManifest } from '../scripts/watch/manifest.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export async function bundleServer(outfile = join(ROOT, 'server/dist/app.mjs')) {
  await build({
    entryPoints: [join(ROOT, 'server/main.mjs')],
    outfile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node24',
    tsconfig: join(ROOT, 'tsconfig.json'),
    legalComments: 'linked',
    logLevel: 'warning',
    // nodemailer is CommonJS and calls require() for Node built-ins.
    banner: { js: "import { createRequire as __cgCreateRequire } from 'node:module'; const require = __cgCreateRequire(import.meta.url);" },
  });
  const manifest = buildManifest(ROOT);
  const manifestFile = join(dirname(outfile), MANIFEST_FILE);
  writeFileSync(manifestFile, `${JSON.stringify(manifest)}\n`);
  return { outfile, bytes: statSync(outfile).size, manifestFile, facts: manifest.facts.length, priceSheets: manifest.priceSheets.length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--out');
  const out = i === -1 ? undefined : resolve(process.argv[i + 1]);
  const { outfile, bytes, manifestFile, facts, priceSheets } = await bundleServer(out);
  console.log(`OK server bundle: ${outfile} (${Math.round(bytes / 1024)} KB); ${manifestFile}: ${facts} figures, ${priceSheets} price lists`);
}
