import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, relative, isAbsolute, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

function git(cwd, args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, windowsHide: true });
}
function entries(s) { return s.split('\0').filter(Boolean); }
function inside(root, p) {
  if (typeof p !== 'string' || !p || isAbsolute(p)) throw Error('Expected a repository-relative path: ' + p);
  const abs = resolve(root, p);
  const rel = relative(root, abs);
  if (rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)) throw Error('Path escapes repository: ' + p);
  return abs;
}
function matches(path, pattern) {
  return pattern.endsWith('/') ? path.startsWith(pattern) : path === pattern;
}

export function inspectDrift(project, manifestPath) {
  const root = git(resolve(project), ['rev-parse', '--show-toplevel']).trim();
  const manifest = JSON.parse(readFileSync(inside(root, manifestPath), 'utf8'));
  if (!/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(manifest.baseline ?? '')) throw Error('Manifest must specify an explicitly reviewed full commit SHA.');
  git(root, ['rev-parse', '--verify', manifest.baseline + '^{commit}']);
  if (!Array.isArray(manifest.mappings)) throw Error('Manifest mappings must be an array.');
  for (const m of manifest.mappings) {
    if (!Array.isArray(m.paths) || !m.paths.length || !Array.isArray(m.contexts) || !m.contexts.length) throw Error('Each mapping requires paths and contexts.');
    for (const p of [...m.paths, ...m.contexts]) inside(root, p);
  }
  const args = ['--name-only', '--no-renames', '-z'];
  const changed = new Set([
    ...entries(git(root, ['diff', ...args, manifest.baseline, 'HEAD', '--'])),
    ...entries(git(root, ['diff', ...args, '--cached', '--'])),
    ...entries(git(root, ['diff', ...args, '--'])),
    ...entries(git(root, ['ls-files', '--others', '--exclude-standard', '-z'])),
  ]);
  const affected = new Map(), unclassified = [];
  for (const path of [...changed].sort()) {
    const contexts = new Set(manifest.mappings.filter(m => m.paths.some(p => matches(path, p))).flatMap(m => m.contexts));
    if (!contexts.size) unclassified.push(path);
    for (const context of contexts) {
      if (!affected.has(context)) affected.set(context, []);
      affected.get(context).push(path);
    }
  }
  const head = git(root, ['rev-parse', 'HEAD']).trim();
  return {
    baseline: manifest.baseline, head, workingTreeDirty: Boolean(git(root, ['status', '--porcelain', '-z'])),
    changed: [...changed].sort(), unclassified,
    affected: [...affected].sort(([a], [b]) => a.localeCompare(b)).map(([context, paths]) => ({ context, paths, exists: existsSync(inside(root, context)) })),
    reviewRequired: changed.size > 0,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [project, manifest] = process.argv.slice(2);
    if (!project || !manifest) throw Error('Usage: node context-drift.mjs <project-dir> <repo-relative-manifest.json>');
    console.log(JSON.stringify(inspectDrift(project, manifest), null, 2));
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
