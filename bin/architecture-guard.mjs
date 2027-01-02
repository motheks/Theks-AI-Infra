import { spawnSync } from 'node:child_process';
import { lstatSync, readFileSync } from 'node:fs';
import { resolve, extname, relative, isAbsolute } from 'node:path';

const defaults = { maxLines: 500, growthLines: 80, historyCommits: 100, frequentChanges: 10, limit: 30, maxFiles: 10000 };
const excludedDirs = new Set(['node_modules', 'vendor', 'dist', 'build', 'coverage', '.git', '.next', 'generated', '__generated__', '.cache']);
const extensions = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.py', '.php', '.go', '.java', '.cs', '.rb', '.rs', '.vue', '.svelte']);
const sensitive = /(^\.|secret|credential|password|private.?key|token)/i;

function eligible(path) {
  const parts = path.replaceAll('\\', '/').split('/');
  const name = parts.at(-1);
  return !parts.some(p => excludedDirs.has(p.toLowerCase()) || sensitive.test(p)) &&
    !sensitive.test(name) && !/\.(min|generated|gen|g)\./i.test(name) &&
    !/(^|[.-])(lock|bundle)([.-]|$)/i.test(name) && extensions.has(extname(name).toLowerCase());
}

function git(root, args, optional = false) {
  const result = spawnSync('git', ['-C', root, ...args], {
    encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, windowsHide: true,
    env: { ...process.env, GIT_OPTIONAL_LOCKS: '0' }
  });
  if (result.error || result.status !== 0) {
    if (optional) return null;
    throw Error('Git command failed: ' + args[0]);
  }
  return result.stdout;
}

function readJson(root, path) {
  const full = resolve(root, path);
  const rel = relative(root, full);
  if (!rel || rel.startsWith('..') || isAbsolute(rel) || !lstatSync(full).isFile()) throw Error('Expected a regular file inside the repository');
  let current = root;
  for (const part of rel.split(/[\\\\/]/)) {
    current = resolve(current, part);
    if (lstatSync(current).isSymbolicLink()) throw Error('Symlinks are not allowed');
  }
  if (lstatSync(full).size > 8 * 1024 * 1024) throw Error('Guard JSON exceeds size limit');
  return JSON.parse(readFileSync(full, 'utf8'));
}

function settings(root, config) {
  const data = config ? readJson(root, config) : {};
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('Invalid guard configuration');
  for (const [key, value] of Object.entries(data)) {
    if (!(key in defaults) || !Number.isSafeInteger(value) || value < 1 || value > 100000) throw Error('Invalid guard setting: ' + key);
  }
  return { ...defaults, ...data };
}

function safeFile(root, path) {
  const full = resolve(root, path);
  const rel = relative(root, full);
  if (!rel || rel.startsWith('..') || isAbsolute(rel)) return null;
  // Do not follow symlinks in any path component.
  let current = root;
  for (const part of rel.split(/[\\/]/)) {
    current = resolve(current, part);
    let stat;
    try { stat = lstatSync(current); } catch { return null; }
    if (stat.isSymbolicLink()) return null;
  }
  const stat = lstatSync(full);
  if (!stat.isFile() || stat.size > 2 * 1024 * 1024) return null;
  const content = readFileSync(full, 'utf8');
  if (content.includes('\0')) return null;
  return content ? content.split('\n').length - Number(content.endsWith('\n')) : 0;
}

export function scanArchitecture({ cwd = process.cwd(), base, baseline, config, changed = false, paths: requested = [] } = {}) {
  const root = git(cwd, ['rev-parse', '--show-toplevel']).trim();
  const options = settings(root, config);
  let paths = [...new Set(git(root, ['ls-files', '-z']).split('\0').filter(Boolean))].filter(eligible);
  if (changed && !base) throw Error('--changed requires --base.');
  if (changed && requested.length) throw Error('Choose either --changed or --path.');
  if (base && baseline) throw Error('Choose either --base or --baseline.');
  if (requested.length) {
    for (const path of requested) if (!paths.includes(path)) throw Error('Expected an eligible tracked repository-relative path: ' + JSON.stringify(path));
    paths = paths.filter(path => requested.includes(path));
  }
  const history = git(root, ['log', '-n', String(options.historyCommits), '--format=', '--name-only', '-z', '--no-renames', '--no-ext-diff', '--no-textconv', '--no-show-signature'], true);
  const counts = new Map();
  if (history !== null) for (const path of new Set(history.split('\0').filter(Boolean))) counts.set(path, 0);
  if (history !== null) {
    // One entry per changed path per commit (renames are treated as delete/add).
    for (const path of history.split('\0').filter(Boolean)) counts.set(path, (counts.get(path) ?? 0) + 1);
  }
  let changes = new Map();
  if (base) {
    const sha = git(root, ['rev-parse', '--verify', '--end-of-options', base + '^{commit}']).trim();
    const diff = git(root, ['diff', '--numstat', '-z', '--no-renames', '--no-ext-diff', '--no-textconv', sha, '--']);
    for (const row of diff.split('\0').filter(Boolean)) {
      const match = /^(\d+|-)\t(\d+|-)\t([\s\S]+)$/.exec(row);
      if (match && match[1] !== '-' && match[2] !== '-') changes.set(match[3], Number(match[1]) - Number(match[2]));
    }
  }
  if (changed) paths = paths.filter(path => changes.has(path));
  if (paths.length > options.maxFiles) throw Error('Tracked source count exceeds maxFiles; increase the configured limit deliberately');
  let previous = new Map();
  if (baseline) {
    const snapshot = readJson(root, baseline);
    if (snapshot.schemaVersion !== 1 || snapshot.scope || !Array.isArray(snapshot.files)) throw Error('Invalid architecture baseline');
    for (const file of snapshot.files) {
      if (typeof file.path !== 'string' || !Number.isSafeInteger(file.lines) || file.lines < 0 || previous.has(file.path)) throw Error('Invalid baseline entry');
      previous.set(file.path, file.lines);
    }
  }
  const files = [];
  const findings = [];
  let skipped = 0;
  for (const path of paths) {
    const lines = safeFile(root, path);
    if (lines === null) { skipped++; continue; }
    const frequency = history === null ? null : counts.get(path) ?? 0;
    const growth = changes.has(path) ? changes.get(path) : baseline ? lines - (previous.get(path) ?? 0) : null;
    const file = { path, lines, frequency, growth };
    files.push(file);
    if (lines > options.maxLines) findings.push({ path, kind: 'size', value: lines });
    if (frequency !== null && frequency >= options.frequentChanges) findings.push({ path, kind: 'frequency', value: frequency });
    if (growth !== null && growth >= options.growthLines) findings.push({ path, kind: 'growth', value: growth });
  }
  files.sort((a,b) => a.path.localeCompare(b.path));
  findings.sort((a,b) => Number(b.kind === 'growth') - Number(a.kind === 'growth') || b.value - a.value || a.path.localeCompare(b.path));
  const shallow = git(root, ['rev-parse', '--is-shallow-repository'], true)?.trim() === 'true';
  return { schemaVersion: 1, scope: changed ? 'changed' : requested.length ? 'paths' : null, options, historyAvailable: history !== null, historyShallow: shallow, skipped, files, findings };
}

export function architectureCommand(action, options) {
  const report = scanArchitecture(options);
  if (options.json) {
    // Report snapshots can be reused as baselines.
    console.log(JSON.stringify({ ...report, findings: report.findings.slice(0, report.options.limit), findingCount: report.findings.length }, null, 2));
  } else {
    console.log('Architecture Guard: ' + report.files.length + ' files; ' + report.skipped + ' skipped; ' + report.findings.length + ' advisory findings.');
    if (!report.historyAvailable) console.log('Git history unavailable; frequency omitted.');
    else if (report.historyShallow) console.log('Shallow Git history: frequency may be incomplete.');
    for (const finding of report.findings.slice(0, report.options.limit)) console.log(finding.kind + ': ' + JSON.stringify(finding.path) + ' (' + finding.value + ')');
    if (report.findings.length > report.options.limit) console.log('Additional findings omitted.');
    console.log('Review responsibilities and consumers in context before refactoring.');
  }
  // Size and frequency never fail a check. Strict mode gates measured growth only.
  return action === 'check' && options.strict && report.findings.some(f => f.kind === 'growth') ? 1 : 0;
}

export function parseArchitectureArgs(args) {
  const [action, ...flags] = args;
  if (!['scan', 'check', 'report'].includes(action)) throw Error('architecture supports scan, check or report.');
  const options = {};
  for (const flag of flags) {
    if (flag === '--changed') options.changed = true;
    else if (flag.startsWith('--path=') && flag.length > 7) (options.paths ??= []).push(flag.slice(7));
    else if (flag === '--json') options.json = true;
    else if (flag === '--strict' && action === 'check') options.strict = true;
    else {
      const match = /^--(base|baseline|config)=(.+)$/.exec(flag);
      if (!match) throw Error('Invalid architecture option: ' + flag);
      options[match[1]] = match[2];
    }
  }
  if (options.changed && !options.base) throw Error('--changed requires --base.');
  if (options.changed && options.paths?.length) throw Error('Choose either --changed or --path.');
  if (options.base && options.baseline) throw Error('Choose either --base or --baseline.');
  if (options.strict && !options.base && !options.baseline) throw Error('--strict requires --base or --baseline.');
  return { command: 'architecture', action, ...options };
}
