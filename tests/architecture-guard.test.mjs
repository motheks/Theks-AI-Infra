import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { scanArchitecture, parseArchitectureArgs, architectureCommand } from '../bin/architecture-guard.mjs';

function fixture(run) {
  const root = mkdtempSync(join(tmpdir(), 'theks-architecture-'));
  const git = (...args) => {
    const r = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8' });
    if (r.status !== 0) throw Error(r.stderr || 'Git failed');
    return r.stdout;
  };
  const write = (path, body) => {
    const full = join(root, path);
    mkdirSync(join(full, '..'), { recursive: true });
    writeFileSync(full, body);
  };
  try {
    git('init', '-q');
    git('config', 'user.name', 'Test');
    git('config', 'user.email', 'test@example.invalid');
    write('src/main.js', 'one\ntwo\nthree\n');
    write('vendor/lib.js', 'ignored\n');
    write('src/secret.js', 'ignored\n');
    git('add', '.');
    git('commit', '-qm', 'initial');
    run({ root, git, write });
  } finally { rmSync(root, { recursive: true, force: true }); }
}

test('scan reads tracked source only, with configurable advisory metrics', () => fixture(({root, write}) => {
  write('guard.json', JSON.stringify({ maxLines: 2, frequentChanges: 1, growthLines: 2 }));
  const report = scanArchitecture({ cwd: root, config: 'guard.json' });
  assert.deepEqual(report.files.map(f => f.path), ['src/main.js']);
  assert.equal(report.files[0].lines, 3);
  assert.equal(report.files[0].frequency, 1);
  assert.deepEqual(report.findings.map(f => f.kind).sort(), ['frequency', 'size']);
  assert.equal(architectureCommand('check', { cwd: root, config: 'guard.json' }), 0);
}));

test('base and snapshot detect growth without failing on existing size alone', () => fixture(({root, write, git}) => {
  const initial = scanArchitecture({ cwd: root });
  write('snapshot.json', JSON.stringify(initial));
  write('src/main.js', 'one\ntwo\nthree\nfour\nfive\n');
  write('guard.json', JSON.stringify({ maxLines: 2, growthLines: 2 }));
  const byGit = scanArchitecture({ cwd: root, base: 'HEAD', config: 'guard.json' });
  const bySnapshot = scanArchitecture({ cwd: root, baseline: 'snapshot.json', config: 'guard.json' });
  assert.equal(byGit.files[0].growth, 2);
  assert.equal(bySnapshot.files[0].growth, 2);
  assert.equal(architectureCommand('check', { cwd: root, base: 'HEAD', config: 'guard.json', strict: true }), 1);
  assert.equal(readFileSync(join(root, 'src/main.js'), 'utf8').split('\n').length, 6);
  write('src/main.js', 'one\ntwo\nthree\n');
  assert.equal(architectureCommand('check', { cwd: root, base: 'HEAD', config: 'guard.json', strict: true }), 0);
}));

test('invalid inputs fail explicitly and strict requires comparison', () => fixture(({root, write}) => {
  assert.throws(() => parseArchitectureArgs(['check', '--strict']), /requires/);
  assert.throws(() => parseArchitectureArgs(['scan', '--strict']), /Invalid/);
  assert.throws(() => scanArchitecture({ cwd: root, base: '--help' }), /Git command failed/);
  write('bad.json', JSON.stringify({ maxLines: -1 }));
  assert.throws(() => scanArchitecture({ cwd: root, config: 'bad.json' }), /Invalid guard setting/);
  write('bad.json', JSON.stringify({ schemaVersion: 1, files: [{ path: 'x', lines: -1 }] }));
  assert.throws(() => scanArchitecture({ cwd: root, baseline: 'bad.json' }), /Invalid baseline/);
  assert.throws(() => scanArchitecture({ cwd: root, config: '../outside.json' }));
}));

test('CLI parses options and JSON output is machine readable', () => {
  assert.deepEqual(parseArchitectureArgs(['check', '--base=HEAD', '--strict', '--json']), {
    command: 'architecture', action: 'check', base: 'HEAD', strict: true, json: true
  });
  fixture(({root}) => {
    const cli = new URL('../bin/theks-ai-infra.mjs', import.meta.url);
    const result = spawnSync(process.execPath, [fileURLToPath(cli), 'architecture', 'report', '--json'], { cwd: root, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout).schemaVersion, 1);
  });
});

test('scoped scans read only selected or changed tracked files and reject scoped baselines', () => fixture(({root, write}) => {
  write('src/main.js', 'one\ntwo\nthree\nfour\n');
  assert.deepEqual(scanArchitecture({ cwd: root, base: 'HEAD', changed: true }).files.map(f => f.path), ['src/main.js']);
  assert.equal(scanArchitecture({ cwd: root, paths: ['src/main.js'] }).scope, 'paths');
  assert.throws(() => scanArchitecture({ cwd: root, paths: ['vendor/lib.js'] }), /eligible tracked/);
  assert.throws(() => parseArchitectureArgs(['scan', '--changed']), /requires/);
  write('scoped.json', JSON.stringify(scanArchitecture({ cwd: root, paths: ['src/main.js'] })));
  assert.throws(() => scanArchitecture({ cwd: root, baseline: 'scoped.json' }), /Invalid architecture baseline/);
}));
