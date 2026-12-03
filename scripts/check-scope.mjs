#!/usr/bin/env node
/**
 * Scope report for a branch or pull request (CONTRIBUTING.md, "Scope").
 *
 *   npm run check:scope -- --task docs/tasks/<task>.md
 *   npm run check:scope -- --allow "src/pages/Partners.jsx,src/data/partners.js"
 *   npm run check:scope -- --base origin/develop --task docs/tasks/<task>.md
 *
 * It compares what this branch changes (its net diff from the point where it left
 * the target branch, after fetching that branch) with the task's allowed paths
 * and scripts/protected-paths.json. It only reports: a flag is a question for
 * the PR, not a verdict. Each flagged file names whose commits changed it, so
 * nobody answers for work merged in from someone else. Nothing is changed.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RULES = JSON.parse(readFileSync(path.join(ROOT, 'scripts', 'protected-paths.json'), 'utf8'));
const LOCK_FILES = ['package-lock.json'];
const PACKAGE_FILES = ['package.json'];
const LARGE_IMAGE_KB = 400;
const DEP_FIELDS = ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'];

function usage() {
  console.log(`Usage: npm run check:scope -- [--task <file>] [--allow <paths>] [--base <ref>] [--no-fetch] [--strict]

  --task <file>    The task brief: its \`\`\`scope block lists the allowed paths and its
                   "Target branch:" line names the branch to compare with.
  --allow <paths>  Allowed paths, comma-separated (instead of, or as well as, --task).
  --base <ref>     Compare with this ref. Default: origin/<target branch>, fetched first.
  --no-fetch       Do not fetch the target branch first (offline).
  --strict         Exit 1 when something must be undone or needs Francis's OK.`);
}

function fail(message) {
  console.error(`check:scope: ${message}`);
  process.exit(2);
}

function git(args) {
  return execFileSync('git', ['-c', 'core.quotePath=false', ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 256 * 1024 * 1024,
  });
}

function tryGit(args) {
  try {
    return git(args);
  } catch {
    return null;
  }
}

function parseArgs(argv) {
  const options = { base: null, task: null, allow: [], noFetch: false, strict: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = () => {
      const next = argv[i + 1];
      if (next === undefined) fail(`${arg} needs a value.`);
      i += 1;
      return next;
    };
    if (arg === '--base') options.base = value();
    else if (arg === '--task') options.task = value();
    else if (arg === '--allow') options.allow.push(...value().split(',').map((s) => s.trim()).filter(Boolean));
    else if (arg === '--no-fetch') options.noFetch = true;
    else if (arg === '--strict') options.strict = true;
    else if (arg === '--help' || arg === '-h') {
      usage();
      process.exit(0);
    } else fail(`unknown option ${arg}. Run with --help.`);
  }
  return options;
}

/** `*` stays in one folder, `**` crosses folders, a trailing `/` means everything inside. */
function compilePattern(raw) {
  let glob = String(raw).trim().replace(/\\/g, '/').replace(/^\.\//, '');
  if (!glob) return null;
  if (glob.endsWith('/')) glob += '**';
  const hasWildcard = /[*?]/.test(glob);
  let source = '';
  for (let i = 0; i < glob.length; i += 1) {
    const ch = glob[i];
    if (ch === '*') {
      if (glob[i + 1] === '*') {
        i += 1;
        if (glob[i + 1] === '/') {
          i += 1;
          source += '(?:.*/)?';
        } else source += '.*';
      } else source += '[^/]*';
    } else if (ch === '?') source += '[^/]';
    else source += ch.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  const exact = new RegExp(`^${source}$`);
  // A plain folder name without a trailing slash still covers what is inside it.
  const folder = hasWildcard ? null : `${glob}/`;
  return (file) => exact.test(file) || (folder !== null && file.startsWith(folder));
}

function readTask(file) {
  let text;
  try {
    text = readFileSync(path.resolve(process.cwd(), file), 'utf8');
  } catch {
    fail(`cannot read the task file ${file}.`);
  }
  const block = text.match(/```scope[^\n]*\r?\n([\s\S]*?)```/);
  const allow = block
    ? block[1]
        .split(/\r?\n/)
        .map((line) => line.replace(/^\s*[-*]\s+/, '').replace(/`/g, '').trim())
        .filter((line) => line && !line.startsWith('#'))
    : [];
  const target = text.match(/^[\s>*_-]*target branch[\s*_]*:[\s*_]*`?([A-Za-z0-9._/-]+)`?/im);
  return { allow, target: target ? target[1] : null, hasBlock: Boolean(block) };
}

const refExists = (ref) => tryGit(['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]) !== null;

let fetchNote = null;
function fetchBranch(branch) {
  const ok = tryGit(['fetch', '--quiet', 'origin', `+refs/heads/${branch}:refs/remotes/origin/${branch}`]);
  if (ok === null) {
    fetchNote =
      `could not fetch origin/${branch} (offline, or no such branch). Compared with the copy already on this ` +
      'computer: if it is old, files from work merged in from others can show up below, with their names.';
  }
}

function resolveBase(options, target) {
  if (options.base) {
    const remote = options.base.match(/^origin\/(.+)$/);
    if (remote && !options.noFetch) fetchBranch(remote[1]);
    if (!refExists(options.base)) fail(`cannot find ${options.base}.`);
    return options.base;
  }
  if (tryGit(['remote', 'get-url', 'origin']) !== null) {
    if (!options.noFetch) fetchBranch(target);
    if (refExists(`origin/${target}`)) return `origin/${target}`;
  }
  if (refExists(target)) return target;
  return fail(`cannot find the target branch "${target}". Use --base <ref>.`);
}

function readJsonAt(ref, file) {
  const text = tryGit(['show', `${ref}:${file}`]);
  if (text === null) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

const options = parseArgs(process.argv.slice(2));
if (tryGit(['rev-parse', '--is-inside-work-tree']) === null) fail('run this inside the eraaxis-website repository.');

const task = options.task ? readTask(options.task) : null;
const allowList = [...(task?.allow || []), ...options.allow];
const allowPatterns = allowList.map(compilePattern).filter(Boolean);
const isAllowed = (file) => allowPatterns.some((test) => test(file));
const protectedRules = RULES.protected.map((rule) => ({ reason: rule.reason, tests: rule.paths.map(compilePattern) }));
const protectedReason = (file) => protectedRules.find((rule) => rule.tests.some((test) => test(file)))?.reason || null;

const target = task?.target || 'develop';
const base = resolveBase(options, target);
const mergeBase = (tryGit(['merge-base', base, 'HEAD']) || '').trim();
if (!mergeBase) fail(`this branch shares no history with ${base}.`);
const shortBase = mergeBase.slice(0, 10);
const branch = (tryGit(['rev-parse', '--abbrev-ref', 'HEAD']) || 'HEAD').trim();
const dirty = (tryGit(['status', '--porcelain']) || '').trim() !== '';

const changes = git(['diff', '--name-status', '--no-renames', mergeBase, 'HEAD'])
  .split('\n')
  .filter(Boolean)
  .map((line) => {
    const [status, ...rest] = line.split('\t');
    return { status: status[0], file: rest.join('\t') };
  });
const changed = new Set(changes.map((c) => c.file));

const numstat = new Map();
for (const line of git(['diff', '--numstat', '--no-renames', mergeBase, 'HEAD']).split('\n').filter(Boolean)) {
  const [added, deleted, ...rest] = line.split('\t');
  numstat.set(rest.join('\t'), { added: Number(added) || 0, deleted: Number(deleted) || 0 });
}

const commitAuthors = (tryGit(['log', '--no-merges', '--format=%an', `${mergeBase}..HEAD`]) || '')
  .split('\n')
  .map((s) => s.trim())
  .filter(Boolean);
const authorCounts = new Map();
for (const name of commitAuthors) authorCounts.set(name, (authorCounts.get(name) || 0) + 1);

function authorsOf(file) {
  const names = (tryGit(['log', '--no-merges', '--format=%an', `${mergeBase}..HEAD`, '--', file]) || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const unique = [...new Set(names)];
  return unique.length ? unique.join(', ') : 'only in a merge commit';
}

// This repository is public: settings files and build output never go in.
// New images: .webp, sized to how they are shown (AGENTS.md).
const never = [];
const imageNotes = [];
for (const c of changes) {
  if (c.status === 'D') continue;
  const name = path.posix.basename(c.file);
  if (/^\.env($|\.)/.test(name) && name !== '.env.example') {
    never.push({ ...c, why: 'a settings file with real values, in a public repository. Remove it and tell Francis at once: the values in it must be changed.' });
    continue;
  }
  if (c.file.startsWith('dist/')) {
    never.push({ ...c, why: 'build output: npm run build makes it; it is never committed.' });
    continue;
  }
  if (!/\.(webp|jpe?g|png|gif|bmp|tiff?|heic|avif|svg)$/i.test(name)) continue;
  if (c.status === 'A' && c.file.startsWith('src/assets/') && !/\.(webp|svg)$/i.test(name)) {
    imageNotes.push(`${c.file}: images on the site are .webp. Convert it, and keep the original out of the repository.`);
  }
  const bytes = Number(tryGit(['cat-file', '-s', `HEAD:${c.file}`]) || 0);
  if (bytes > LARGE_IMAGE_KB * 1024) {
    imageNotes.push(`${c.file}: ${Math.round(bytes / 1024)} KB. Size it to the largest width it is shown at.`);
  }
}

// Packages: what was added, removed or changed, and lock files changed alone.
const packageNotes = [];
const depsChanged = new Set();
for (const file of PACKAGE_FILES) {
  if (!changed.has(file)) continue;
  const before = readJsonAt(mergeBase, file) || {};
  const after = readJsonAt('HEAD', file) || {};
  for (const field of DEP_FIELDS) {
    const was = before[field] || {};
    const now = after[field] || {};
    for (const name of Object.keys(now)) {
      if (!(name in was)) {
        packageNotes.push(`${file}: adds ${name} ${now[name]} (${field})`);
        depsChanged.add(file);
      } else if (was[name] !== now[name]) {
        packageNotes.push(`${file}: changes ${name} ${was[name]} -> ${now[name]}`);
        depsChanged.add(file);
      }
    }
    for (const name of Object.keys(was)) {
      if (!(name in now)) {
        packageNotes.push(`${file}: removes ${name}`);
        depsChanged.add(file);
      }
    }
  }
  if (before.version !== after.version) packageNotes.push(`${file}: version ${before.version} -> ${after.version} (versions are bumped only at release)`);
  if (JSON.stringify(before.scripts || {}) !== JSON.stringify(after.scripts || {})) packageNotes.push(`${file}: npm scripts changed`);
}
for (const lock of LOCK_FILES) {
  if (!changed.has(lock)) continue;
  const pkg = lock.replace('package-lock.json', 'package.json');
  if (!depsChanged.has(pkg)) {
    packageNotes.push(`${lock}: changed with no package change (usually \`npm install\` run instead of \`npm ci\`). Undo: git checkout ${shortBase} -- ${lock}`);
  }
}

// Environment names: new ones belong in .env.example (and in Netlify, at release).
const envNotes = [];
const envExample = tryGit(['show', 'HEAD:.env.example']) || '';
const ENV_DIRS = ['src', 'netlify', 'scripts'];
const ENV_PATTERNS = [
  /import\.meta\.env\.(VITE_[A-Z0-9_]+)/g,
  /Netlify\.env\.get\(\s*["']([A-Z][A-Z0-9_]*)["']/g,
  /process\.env\.([A-Z][A-Z0-9_]*)/g,
];
const IGNORED_ENV = new Set(['NODE_ENV', 'CI', 'NETLIFY', 'ALLOW_MAIN_PUSH']);
const seenEnv = new Set();
let currentFile = null;
for (const line of git(['diff', '-U0', '--no-renames', mergeBase, 'HEAD', '--', ...ENV_DIRS]).split('\n')) {
  if (line.startsWith('+++ ')) {
    currentFile = line.slice(4).replace(/^b\//, '');
    continue;
  }
  if (!line.startsWith('+') || !currentFile) continue;
  for (const pattern of ENV_PATTERNS) {
    for (const match of line.matchAll(pattern)) {
      const name = match[1];
      if (seenEnv.has(name) || IGNORED_ENV.has(name)) continue;
      seenEnv.add(name);
      if (new RegExp(`^\\s*#?\\s*${name}=`, 'm').test(envExample)) continue;
      // Already used before this branch: not this branch's to document.
      if (tryGit(['grep', '-q', '-w', '-e', name, mergeBase, '--', ...ENV_DIRS]) !== null) continue;
      envNotes.push(`${name} (first used in ${currentFile}) is not in .env.example.`);
    }
  }
}

// Sort every file into one group.
const needsOk = [];
const outside = [];
const inScope = [];
const allowedProtected = [];
const unscoped = [];
const neverFiles = new Set(never.map((c) => c.file));
for (const c of changes) {
  if (neverFiles.has(c.file)) continue;
  const reason = protectedReason(c.file);
  const allowedHere = isAllowed(c.file);
  if (reason && allowedHere) {
    allowedProtected.push(c);
    inScope.push(c);
  } else if (reason) needsOk.push({ ...c, why: reason });
  else if (!allowPatterns.length) unscoped.push(c);
  else if (allowedHere) inScope.push(c);
  else outside.push(c);
}

let files = 0;
let added = 0;
let deleted = 0;
for (const c of changes) {
  if (LOCK_FILES.includes(c.file)) continue;
  files += 1;
  const counts = numstat.get(c.file);
  if (counts) {
    added += counts.added;
    deleted += counts.deleted;
  }
}
const large = files > RULES.large.files || added + deleted > RULES.large.lines;

// Report.
const out = [];
const say = (text = '') => out.push(text);
const STATUS = { A: 'added', M: 'changed', D: 'deleted', T: 'type changed' };
const label = (c) => `${c.file} (${STATUS[c.status] || c.status})`;
function section(title, items, render) {
  if (!items.length) return;
  say();
  say(`${title} (${items.length})`);
  for (const item of items) say(`  - ${render(item)}`);
}

say(`Scope report: ${branch} compared with ${base} (merge base ${shortBase})`);
if (task) {
  say(`Task: ${options.task}: ${task.allow.length} allowed path(s)${task.hasBlock ? '' : ' (no ```scope block found in it)'}`);
}
if (options.allow.length) say(`Allowed with --allow: ${options.allow.join(', ')}`);
if (!allowPatterns.length) say('No task scope given (--task or --allow): files outside the protected list are listed without judgement.');
const authorSummary = [...authorCounts].map(([name, count]) => `${name} ${count}`).join(', ') || 'none';
say(`Commits on this branch: ${commitAuthors.length} (${authorSummary})`);
say(`Changed: ${files} file(s), +${added} -${deleted} lines (lock files not counted)`);
if (fetchNote) say(`Note: ${fetchNote}`);
if (dirty) say('Note: there are uncommitted changes; they are not in this report.');

if (!changes.length) {
  say();
  say('No changes compared with the target branch.');
} else {
  section('MUST BE UNDONE', never, (c) => `${label(c)} [${authorsOf(c.file)}]\n      ${c.why}`);
  section("NEEDS FRANCIS'S OK (protected, not allowed by the task)", needsOk, (c) => `${label(c)} [${authorsOf(c.file)}]\n      ${c.why}`);
  section("OUTSIDE THE TASK'S PATHS (say why in the PR)", outside, (c) => `${label(c)} [${authorsOf(c.file)}]`);
  section('CHANGED (no task scope given)', unscoped, (c) => label(c));
  section('IN SCOPE', inScope, (c) => `${label(c)}${allowedProtected.includes(c) ? ' (protected; the task allows it)' : ''}`);
  section('IMAGES', imageNotes, (note) => note);
  section('PACKAGES', packageNotes, (note) => note);
  section('NEW ENVIRONMENT NAMES (add to the .env.example file and the PR deploy steps)', envNotes, (note) => note);
  if (large) {
    say();
    say(`SIZE: larger than ${RULES.large.files} files or ${RULES.large.lines} lines. Fine if the task is big; otherwise split it.`);
  }
}

say();
say(
  `Summary: must be undone ${never.length} | needs Francis's OK ${needsOk.length} | ` +
    `outside the task's paths ${outside.length} | in scope ${inScope.length}` +
    (unscoped.length ? ` | unscoped ${unscoped.length}` : ''),
);
say("A flag is a question, not a verdict: answer each one in the PR's \"Outside the task's scope\" section.");
say('Names in [ ] are the people whose commits changed that file.');

console.log(out.join('\n'));
if (options.strict && (never.length || needsOk.length)) process.exit(1);
