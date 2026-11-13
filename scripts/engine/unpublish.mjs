// unpublish: the exact inverse of publish (engine v2). It removes what the publish step added for one page: the page
// file, its facts file, its register row, its keyword-target row and its bullet in a hub's "Yeni rehberler" list, runs
// the site gate, and commits "engine: remove <path>" with the reason. It is how a person rejects a draft and how a
// published engine page is rolled back. Deterministic: no model, no network.
//
// It refuses a page the engine did not make (the publish step writes "content engine run <id>" in the page's first
// frontmatter comment), a page another content file still links to, and a facts topic another page still uses. On a
// red gate every file is put back as it was. Files are added by path, never `git add -A`.
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { COMMIT_PREFIX, pagePathFor } from './publish.mjs';
import { StepStop, defaultSpawn } from './util.mjs';

export const REMOVE_PREFIX = 'engine: remove ';
const REGISTER = 'src/data/register.json';
const TARGETS = 'src/data/seo/keyword-targets.json';
const CONTENT = 'src/content';
const HUB_HEADING = 'Yeni rehberler';

const files = (dir) => {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
};
const rel = (root, abs) => relative(root, abs).split(sep).join('/');

/** The register text without the row of `path` (the comma the publish step added before it goes too). */
export function removeRegisterRow(text, path) {
  const lines = text.split('\n');
  const at = lines.findIndex((l) => l.includes(`"path": ${JSON.stringify(path)}`));
  if (at === -1) throw new Error(`no register row for ${path}`);
  const isLast = /^\s*\]\s*$/.test(lines[at + 1] ?? '');
  lines.splice(at, 1);
  if (isLast && at > 0) lines[at - 1] = lines[at - 1].replace(/,\s*$/, '');
  return lines.join('\n');
}

/** The keyword targets without `path`, serialised the way the publish step writes them. */
export function removeTarget(text, path) {
  const targets = JSON.parse(text);
  if (!(path in (targets.pages ?? {}))) throw new Error(`no keyword-target row for ${path}`);
  delete targets.pages[path];
  return `${JSON.stringify(targets, null, 2)}\n`;
}

/** The hub text without the bullet for `path`; the "Yeni rehberler" list goes when it was its last bullet. */
export function removeHubLink(text, path) {
  const lines = text.split('\n');
  const at = lines.findIndex((l) => /^- \[.*\]\(/.test(l) && l.endsWith(`](${path})`));
  if (at === -1) throw new Error(`no hub bullet for ${path}`);
  lines.splice(at, 1);
  const out = lines.join('\n');
  const marker = `\n## ${HUB_HEADING}\n`;
  const h = out.indexOf(marker);
  if (h === -1) return out;
  const next = out.indexOf('\n## ', h + marker.length);
  const section = out.slice(h + marker.length, next === -1 ? out.length : next);
  if (/^- \[/m.test(section)) return out;
  // The list was created by the first publish: remove it, as publish appended it to the trimmed body.
  return `${out.slice(0, h).replace(/\s+$/, '')}\n${next === -1 ? '' : out.slice(next)}`;
}

/** Facts topics the page uses: the file named in its engine comment, plus every token topic of its body. */
function topicsOf(pageText) {
  const named = [...pageText.matchAll(/src\/content\/facts\/([a-z0-9-]+)\.json/g)].map((m) => m[1]);
  const tokens = [...pageText.matchAll(/\{\{fact:([a-z0-9-]+)\.|\[\[facts:([a-z0-9-]+)\]\]/g)].map((m) => m[1] ?? m[2]);
  return { named: [...new Set(named)], used: [...new Set([...named, ...tokens])] };
}

/**
 * Plans the removal without touching the tree: `{ pageRel, factsRels, hubRel, registerId, writes: Map<rel, text>, deletes: [rel] }`.
 * Throws StepStop with the reason when the page may not be removed.
 */
export function planUnpublish({ root, path }) {
  const stop = (m) => {
    throw new StepStop('unpublish', m);
  };
  const pageRel = pagePathFor(path);
  if (!existsSync(join(root, pageRel))) stop(`${pageRel} does not exist`);
  const page = readFileSync(join(root, pageRel), 'utf8');
  const fm = page.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  if (!/content engine run [a-z0-9-]+/.test(fm.split('\n')[0] ?? '')) stop(`${pageRel} was not made by the engine (its first frontmatter line names no engine run); unpublish removes engine pages only`);
  if (!new RegExp(`^path: ${path.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}\\s*$`, 'm').test(fm)) stop(`${pageRel} does not have path ${path}`);
  const registerId = /^register: (R\d{3,})\s*$/m.exec(fm)?.[1] ?? null;
  const { named, used } = topicsOf(page);

  const others = files(join(root, CONTENT)).filter((f) => rel(root, f) !== pageRel && /\.(md|mdx|json)$/.test(f));
  const linking = [];
  let hubRel = null;
  for (const f of others) {
    const r = rel(root, f);
    const text = readFileSync(f, 'utf8');
    const bulletOnly = text.split('\n').filter((l) => l.includes(path) && !(/^- \[.*\]\(/.test(l) && l.endsWith(`](${path})`)));
    if (text.split('\n').some((l) => /^- \[.*\]\(/.test(l) && l.endsWith(`](${path})`))) hubRel = r;
    if (bulletOnly.length) linking.push(r);
  }
  if (linking.length) stop(`other content still links to ${path}: ${linking.join(', ')}; remove those links first`);
  const factsRels = [];
  for (const topic of named) {
    const fr = `${CONTENT}/facts/${topic}.json`;
    if (!existsSync(join(root, fr))) continue;
    const users = others.filter((f) => f.endsWith('.md') && new RegExp(`\\{\\{fact:${topic}\\.|\\[\\[facts:${topic}\\]\\]`).test(readFileSync(f, 'utf8')));
    if (users.length) stop(`the facts topic ${topic} is also used by ${users.map((f) => rel(root, f)).join(', ')}; it stays, so unpublish stops`);
    factsRels.push(fr);
  }
  void used;

  const writes = new Map();
  writes.set(REGISTER, removeRegisterRow(readFileSync(join(root, REGISTER), 'utf8'), path));
  writes.set(TARGETS, removeTarget(readFileSync(join(root, TARGETS), 'utf8'), path));
  if (hubRel) writes.set(hubRel, removeHubLink(readFileSync(join(root, hubRel), 'utf8'), path));
  return { pageRel, factsRels, hubRel, registerId, writes, deletes: [pageRel, ...factsRels] };
}

/**
 * Runs the step: removes the page and its rows, runs the gate, commits on green, restores everything on red.
 * Returns `{ ok, path, commit, removed, edited, reason }`.
 */
export async function runUnpublish({ root, path, reason, spawn = defaultSpawn, verifyCommand = ['npm', 'run', 'verify'], gate = true, ledger = null }) {
  if (!String(reason ?? '').trim()) throw new StepStop('unpublish', 'a reason is required (--reason "...")');
  const plan = planUnpublish({ root, path });
  const touched = [...plan.writes.keys(), ...plan.deletes];
  const dirty = spawn('git', ['status', '--porcelain', '--', ...touched], { cwd: root });
  if (String(dirty.stdout ?? '').trim()) throw new StepStop('unpublish', `uncommitted changes in files unpublish must change, commit or stash them first:\n${dirty.stdout}`);
  const originals = new Map(touched.map((r) => [r, readFileSync(join(root, r), 'utf8')]));
  const restore = () => {
    for (const [r, text] of originals) writeFileSync(join(root, r), text);
  };
  for (const [r, text] of plan.writes) writeFileSync(join(root, r), text);
  for (const r of plan.deletes) rmSync(join(root, r), { force: true });
  if (gate) {
    const { GEMINI_API_KEY: _key, ...env } = process.env;
    const g = spawn(verifyCommand[0], verifyCommand.slice(1), { cwd: root, env });
    if (g.error || g.status !== 0) {
      restore();
      const out = `${g.stdout ?? ''}\n${g.stderr ?? ''}`.split('\n').filter(Boolean).slice(-8).join('\n');
      throw new StepStop('unpublish', `${verifyCommand.join(' ')} is not green (exit ${g.status}); every file was put back. Last lines:\n${out}`);
    }
  }
  const add = spawn('git', ['add', '--', ...touched], { cwd: root });
  const commit = add.status === 0 ? spawn('git', ['commit', '-q', '-m', `${REMOVE_PREFIX}${path}\n\nreason: ${String(reason).trim()}${plan.registerId ? `\nregister ${plan.registerId}` : ''}`], { cwd: root }) : add;
  if (commit.status !== 0) {
    spawn('git', ['reset', '-q', '--', ...touched], { cwd: root });
    restore();
    throw new StepStop('unpublish', `git commit failed: ${commit.stderr || commit.stdout}`);
  }
  const head = String(spawn('git', ['rev-parse', 'HEAD'], { cwd: root }).stdout ?? '').trim();
  if (ledger) ledger.recordPage({ action: 'unpublish', path, commit: head, registerId: plan.registerId, reason: String(reason).trim() });
  return { ok: true, path, commit: head, removed: plan.deletes, edited: [...plan.writes.keys()], registerId: plan.registerId, reason: String(reason).trim() };
}

export { COMMIT_PREFIX };
