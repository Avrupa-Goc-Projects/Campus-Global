// publish: write the page and its data into the tree, run the site's own gate, commit on green, undo everything on red
// (seo-engine plan 3, decision 7).
//
// Writes: the facts file, the page (with sources, dates, reviewBy), the register row (next free id), the keyword-target
// row and the inbound link on the hub (a "Yeni rehberler" list at the end of the hub body). Then `npm run verify`.
//   green: one commit "engine: add <path>" plus the run id, files added by path (never `git add -A`);
//   red:   every file the step wrote is restored or deleted, the run is marked stuck with the failing gate's lines.
// Engine v2: there is no auto mode. Every page gets dataGaps: ["engine-review"] (the site shows it on the preview with a
// banner and holds it back from production and the sitemap); a person approves it by removing the flag, or rejects it
// with `unpublish` (scripts/engine/unpublish.mjs, the exact inverse of this step). The monthly new-page cap (an
// operational setting in the ledger, default 4, at most 10) counts the pages the engine published this month; the
// claims the two verifier votes disagreed on go to the ledger's review_flags for the person.
// `gateRoot` (engine-quality pass): a clean git worktree of the same repository where the gate runs instead of `root`,
// for a main tree that holds other people's uncommitted work. The worktree is moved to root's HEAD, receives exactly the
// files the step writes, runs the gate, and gets every file back as it was; the commit is still made in `root`.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { trDate } from '../../src/lib/facts-data.mjs';
import { setStatus, writeStep } from './runs.mjs';
import { assertEnabled } from './settings.mjs';
import { StepStop, defaultSpawn } from './util.mjs';

export const COMMIT_PREFIX = 'engine: add ';
const REGISTER = 'src/data/register.json';
const TARGETS = 'src/data/seo/keyword-targets.json';
const FOLDERS = { rehber: 'rehber', sinavlar: 'sinav', ulkeler: 'pillars', universite: 'uni' };
const HUB_HEADING = 'Yeni rehberler';
const BANNER = (today) => `> Son kontrol ${trDate(today)}: bilgiler resmî kaynaklardan alındı, başvurmadan önce ilgili kurumun sayfasından teyit et.`;

/** The content file of a page path: /ulkeler/almanya/demo/ -> src/content/pages/pillars/almanya-demo.md. */
export function pagePathFor(path) {
  const parts = path.split('/').filter(Boolean);
  const folder = FOLDERS[parts[0]];
  if (!folder || parts.length < 2) throw new Error(`no content folder for ${path} (families: ${Object.keys(FOLDERS).join(', ')})`);
  return `src/content/pages/${folder}/${parts.slice(1).join('-')}.md`;
}

/** Highest register id plus one: gaps below it may be reserved by other plans, so they are never filled. */
export function nextRegisterId(rows) {
  const max = Math.max(0, ...rows.map((r) => Number(/^R(\d{3})$/.exec(r.id)?.[1] ?? 0)));
  return `R${String(max + 1).padStart(3, '0')}`;
}

const addDays = (iso, days) => new Date(Date.parse(`${iso}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10);
const q = (s) => JSON.stringify(String(s));

/** The page file: a comment line, frontmatter, the body with the dated banner after its first paragraph. */
export function renderPage({ brief, draft, research, today, registerId, dataGaps }) {
  const fm = draft.frontmatter;
  const reviewDays = brief.ymyl || brief.type === 'fresh' ? 60 : 120;
  const lines = ['---'];
  lines.push(`# ${registerId} ${brief.path} (T09 guide, content engine run ${brief.runId}).${draft.facts ? ` Figures live in src/content/facts/${draft.facts.topic}.json (tokens in the body).` : ''}`);
  lines.push(`path: ${brief.path}`, 'template: T09', `register: ${registerId}`);
  lines.push(`title: ${q(fm.title)}`, `description: ${q(fm.description)}`);
  if (fm.cardTitle) lines.push(`cardTitle: ${q(fm.cardTitle)}`);
  if (fm.cardText) lines.push(`cardText: ${q(fm.cardText)}`);
  lines.push(`h1: ${q(fm.h1)}`, `lead: ${q(fm.lead)}`);
  if (fm.pill) lines.push(`pill: ${q(fm.pill)}`);
  lines.push(`line: ${brief.line}`);
  if (brief.country) lines.push(`country: ${brief.country}`);
  lines.push('breadcrumb:', ...brief.breadcrumb.map((b) => `  - [${q(b[0])}, ${q(b[1])}]`));
  lines.push('priority: P2', 'phase: "3"', `headTerm: ${q(fm.headTerm)}`);
  if (fm.supportingTerms?.length) lines.push(`supportingTerms: [${fm.supportingTerms.map(q).join(', ')}]`);
  lines.push(`ymyl: ${brief.ymyl ? 'true' : 'false'}`, `reviewBy: ${addDays(today, reviewDays)}`, `updatedDate: ${today}`, `publishedDate: ${today}`);
  lines.push('sources:', ...research.sources.map((s) => `  - { name: ${q(s.name)}, url: ${q(s.url)}, accessed: ${today} }`));
  if (dataGaps.length) lines.push(`dataGaps: [${dataGaps.map(q).join(', ')}]`);
  if (fm.related?.length || fm.videos?.length) lines.push('sections:');
  if (fm.videos?.length) lines.push('  videos:', ...fm.videos.map((v) => `    - ${v}`));
  if (fm.related?.length) lines.push('  related:', ...fm.related.map((r) => `    - ${r}`));
  lines.push('---');
  return `${lines.join('\n')}\n${insertBanner(draft.body, BANNER(today))}`;
}

function insertBanner(body, banner) {
  const lines = body.replace(/^\s+/, '').split('\n');
  let i = 0;
  while (i < lines.length && (lines[i].trim() === '' || /^#{1,6}\s/.test(lines[i]))) i++;
  while (i < lines.length && lines[i].trim() !== '') i++;
  lines.splice(i, 0, '', banner);
  return lines.join('\n');
}

/** Adds a bullet to the "Yeni rehberler" list at the end of a hub body (the list is created on the first run). */
export function addHubLink(text, { title, path }) {
  if (text.includes(`](${path})`)) throw new Error(`the hub already links to ${path}`);
  const bullet = `- [${String(title).replace(/[[\]]/g, (c) => (c === '[' ? '(' : ')'))}](${path})`;
  const marker = `\n## ${HUB_HEADING}\n`;
  const at = text.indexOf(marker);
  if (at === -1) return `${text.replace(/\s+$/, '')}\n\n## ${HUB_HEADING}\n\n${bullet}\n`;
  const next = text.indexOf('\n## ', at + marker.length);
  const end = next === -1 ? text.length : next;
  const head = text.slice(0, end).replace(/\s+$/, '');
  return `${head}\n${bullet}\n${text.slice(end)}`;
}

/** The flag every engine page carries until a person approves it. */
export const REVIEW_GAP = 'engine-review';

/** Default monthly new-page cap when no ledger is given (the ledger's operational setting wins). */
export const DEFAULT_MONTHLY_CAP = 4;

/** Article commits ("engine: add /<path>/") made in the Istanbul month of `today` (YYYY-MM-DD); the fallback count without a ledger. */
export function monthlyCount(root, today, spawn = defaultSpawn) {
  const month = today.slice(0, 7);
  const [y, m] = month.split('-').map(Number);
  const next = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
  const r = spawn('git', ['log', `--since=${month}-01T00:00:00+03:00`, `--until=${next}-01T00:00:00+03:00`, '--format=%s'], { cwd: root });
  return String(r.stdout ?? '').split('\n').filter((l) => l.startsWith(`${COMMIT_PREFIX}/`)).length;
}

/** Pages published this month: the ledger's count, else the engine's article commits of the month. */
export function newPagesThisMonth({ ledger, root, today, spawn }) {
  return ledger ? ledger.newPagesThisMonth() : monthlyCount(root, today, spawn);
}

const gateLines = (out) => {
  const all = String(out).split('\n').map((l) => l.trimEnd()).filter(Boolean);
  const hits = all.filter((l) => /^(FAIL|FAILED)\b|^\s*(✖|×)|Error:|\berror\b.*\bTS\d+|\[ERROR\]|^ERR!/i.test(l));
  return (hits.length ? hits : all.slice(-25)).slice(0, 40);
};

/** Runs the step. Throws StepStop when a guard refuses or the gate is red (after the rollback). */
export async function runPublish({ root, brief, research, draft, verify, settings, paths, spawn = defaultSpawn, today, verifyCommand = ['npm', 'run', 'verify'], now = () => Date.now(), gateRoot = null, ledger = null }) {
  assertEnabled(settings);
  const started = now();
  const stop = (message, extra = {}) => {
    writeStep(paths, 'publish', { ok: false, runId: brief.runId, stopped: message, ...extra });
    setStatus(paths, { step: 'publish', state: extra.gateLines ? 'stuck' : 'stopped', message, ...extra });
    throw new StepStop('publish', message, extra);
  };
  if (!verify?.ok) stop('verify.json is not ok: run the verify step and fix the draft before publishing');
  const cap = settings.monthlyNewPageCap ?? DEFAULT_MONTHLY_CAP;
  const made = newPagesThisMonth({ ledger, root, today, spawn });
  if (made >= cap) stop(`monthly new-page cap reached: ${made} page(s) published this month, the cap is ${cap} (npm run engine -- settings --set monthlyNewPageCap=<n>, at most 10)`);

  const pageRel = pagePathFor(brief.path);
  const factsRel = draft.facts ? `src/content/facts/${draft.facts.topic}.json` : null;
  const created = [pageRel, factsRel].filter(Boolean);
  for (const rel of created) if (existsSync(join(root, rel))) stop(`${rel} already exists; the engine never overwrites a file`);
  const edited = [REGISTER, TARGETS, brief.hub.file];
  const dirty = spawn('git', ['status', '--porcelain', '--', ...edited], { cwd: root });
  if (String(dirty.stdout ?? '').trim()) stop(`uncommitted changes in files the engine must edit, commit or stash them first:\n${dirty.stdout}`);

  const originals = new Map(edited.map((rel) => [rel, readFileSync(join(root, rel), 'utf8')]));
  const registerRows = JSON.parse(originals.get(REGISTER));
  if (registerRows.some((r) => r.path === brief.path)) stop(`${brief.path} is already in the register`);
  const registerId = nextRegisterId(registerRows);
  const dataGaps = [REVIEW_GAP];

  const row = { id: registerId, pri: 'P2', wave: 'W7', country: brief.countryName ?? 'Cross-country', path: brief.path, status: 'new', type: 'guide', headTerm: brief.primary };
  const rowText = `{${Object.entries(row).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(', ')}}`;
  const targets = JSON.parse(originals.get(TARGETS));
  targets.pages[brief.path] = { primary: brief.primary, volume: brief.volume ?? 0, secondary: (brief.secondaries ?? []).map((s) => s.kw).slice(0, 8), year: brief.year === true };
  targets.pages = Object.fromEntries(Object.entries(targets.pages).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));

  const writes = new Map([
    [pageRel, renderPage({ brief, draft, research, today, registerId, dataGaps })],
    [REGISTER, originals.get(REGISTER).replace(/\n\]\s*$/, `,\n  ${rowText}\n]\n`)],
    [TARGETS, `${JSON.stringify(targets, null, 2)}\n`],
    [brief.hub.file, addHubLink(originals.get(brief.hub.file), { title: draft.frontmatter.h1, path: brief.path })],
  ]);
  if (factsRel) writes.set(factsRel, `${JSON.stringify(draft.facts, null, 2)}\n`);

  const rollback = () => {
    for (const rel of created) rmSync(join(root, rel), { force: true });
    for (const [rel, text] of originals) writeFileSync(join(root, rel), text);
  };
  if (gateRoot) {
    const head = String(spawn('git', ['rev-parse', 'HEAD'], { cwd: root }).stdout ?? '').trim();
    const status = spawn('git', ['status', '--porcelain'], { cwd: gateRoot });
    if (status.error || status.status !== 0) stop(`the gate worktree ${gateRoot} is not a git worktree: ${status.stderr || status.error?.message}`);
    if (String(status.stdout ?? '').trim()) stop(`the gate worktree ${gateRoot} has changes; it must be clean:\n${status.stdout}`);
    const moved = spawn('git', ['checkout', '-q', '--detach', head], { cwd: gateRoot });
    if (moved.status !== 0) stop(`could not move the gate worktree to ${head}: ${moved.stderr || moved.stdout}`);
  }
  const gateDir = gateRoot ?? root;
  const cleanGate = () => {
    if (!gateRoot) return;
    for (const rel of created) rmSync(join(gateRoot, rel), { force: true });
    for (const [rel, text] of originals) writeFileSync(join(gateRoot, rel), text);
  };
  let gate;
  try {
    for (const [rel, text] of writes) {
      for (const dir of new Set([root, gateDir])) {
        mkdirSync(dirname(join(dir, rel)), { recursive: true });
        writeFileSync(join(dir, rel), text);
      }
    }
    // The site gate never needs the model key: it is not handed to the build process.
    const { GEMINI_API_KEY: _key, ...env } = process.env;
    gate = spawn(verifyCommand[0], verifyCommand.slice(1), { cwd: gateDir, env });
  } catch (e) {
    rollback();
    cleanGate();
    stop(`publish failed before the gate ran: ${e.message}`, { rolledBack: true });
  }
  cleanGate();
  const output = `${gate.stdout ?? ''}\n${gate.stderr ?? ''}`;
  if (gate.error || gate.status !== 0) {
    rollback();
    const lines = gate.error ? [`could not run ${verifyCommand.join(' ')}: ${gate.error.message}`] : gateLines(output);
    stop(`${verifyCommand.join(' ')} is not green (exit ${gate.status}); every file the step wrote was restored. First lines:\n${lines.slice(0, 8).join('\n')}`, { gateLines: lines, rolledBack: true, exitCode: gate.status });
  }

  const files = [...writes.keys()];
  const add = spawn('git', ['add', '--', ...files], { cwd: root });
  const commit = add.status === 0 ? spawn('git', ['commit', '-q', '-m', `${COMMIT_PREFIX}${brief.path}\n\nrun ${brief.runId}`], { cwd: root }) : add;
  if (commit.status !== 0) {
    rollback();
    spawn('git', ['reset', '-q', '--', ...files], { cwd: root });
    stop(`git commit failed: ${commit.stderr || commit.stdout}`, { rolledBack: true });
  }
  const head = String(spawn('git', ['rev-parse', 'HEAD'], { cwd: root }).stdout ?? '').trim();
  const flagged = verify.flagged ?? [];
  if (ledger) {
    ledger.recordPage({ action: 'publish', path: brief.path, runId: brief.runId, commit: head, registerId });
    ledger.addFlags(brief.runId, brief.path, flagged);
  }
  const result = { ok: true, runId: brief.runId, path: brief.path, files, registerId, dataGaps, flagged: flagged.map((f) => ({ sentence: f.sentence, sourceUrl: f.sourceUrl, votes: f.votes?.map((v) => v.verdict) })), commit: head, gateRoot, durationMs: now() - started };
  writeStep(paths, 'publish', result);
  setStatus(paths, { step: 'publish', state: 'done', commit: head });
  return result;
}
