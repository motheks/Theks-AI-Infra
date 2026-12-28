import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { reconcileCommands, isManaged, managedContent } from '../bin/project-commands.mjs';
import { compatible, parseArgs, installedContextVersion, nestedNpmEnv, npmPackageArgs, SOURCE, SOURCE_SELECTOR } from '../bin/theks-ai-infra.mjs';

test('Node version gate rejects older or malformed versions', () => {
  for (const v of ['v20.20.0','v24.14.9','24.15.0-beta','unknown']) assert.equal(compatible(v),false);
  for (const v of ['v24.15.0','24.20.1','v26.12.1']) assert.equal(compatible(v),true);
});
test('explicit setup consent and read-only doctor', () => {
  assert.deepEqual(parseArgs(['install','--setup-node']),{command:'install',setupNode:true,skillsOnly:false,dryRun:false});
  assert.throws(()=>parseArgs(['doctor','--setup-node']),/read-only/);
  assert.throws(()=>parseArgs(['install','--force']),/Unknown/);
});
test('detects plugin version without matching other plugin names', () => {
  assert.equal(installedContextVersion('ID VERSION SOURCE\ncontext-mode 2.2.25 context-mode\n'), '2.2.25');
  assert.equal(installedContextVersion('other-context-mode 2.2.25 source'), null);
});
test('nested npm exec drops outer selection, preserves SSH auth, explicitly selects the inner package', () => {
  const env = { npm_config_package: 'outer', NPM_CONFIG_PACKAGE: 'outer', 'npm_config_package[0]': 'outer', npm_config_call: 'outer', GIT_SSH_COMMAND: 'ssh -i key', PATH: '/usr/bin', npm_config_registry: 'https://registry.npmjs.org' };
  assert.deepEqual(nestedNpmEnv(env), { GIT_SSH_COMMAND: 'ssh -i key', PATH: '/usr/bin', npm_config_registry: 'https://registry.npmjs.org' });
  assert.deepEqual(npmPackageArgs('skills', 'skills', ['list','--global']), ['--yes','--package=skills','--','skills','list','--global']);
  assert.deepEqual(npmPackageArgs('context-mode@2.2.25','context-mode',['doctor']), ['--yes','--package=context-mode@2.2.25','--','context-mode','doctor']);
});
test('project commands are idempotent, detect local edits and update only intact managed files', () => {
  const dir = mkdtempSync(join(tmpdir(),'theks-commands-'));
  try {
    assert.throws(() => reconcileCommands(dir,{check:true}), /missing or outdated/);
    assert.deepEqual(reconcileCommands(dir), ['theks-onboard','theks-sync']);
    assert.deepEqual(reconcileCommands(dir,{check:true}), ['theks-onboard','theks-sync']);
    const a = join(dir,'theks-onboard.md'), b = join(dir,'theks-sync.md');
    assert.equal(isManaged(readFileSync(a,'utf8')),true);
    writeFileSync(a, managedContent('older release\n'));
    reconcileCommands(dir);
    assert.match(readFileSync(a,'utf8'),/official-documentation/);
    writeFileSync(b,'custom command\n');
    const before = readFileSync(a,'utf8');
    assert.throws(()=>reconcileCommands(dir),/Local command conflict/);
    assert.equal(readFileSync(b,'utf8'),'custom command\n');
    assert.equal(readFileSync(a,'utf8'),before);
    assert.deepEqual(parseArgs(['onboard','--run']),{command:'onboard',run:true,dryRun:false});
  } finally { rmSync(dir,{recursive:true,force:true}); }
});

test('public distribution selects HTTPS and scopes updates to the Theks repository', () => {
  assert.equal(SOURCE,'https://github.com/motheks/Theks-AI-Infra.git');
  assert.equal(SOURCE_SELECTOR,'motheks/Theks-AI-Infra');
});
