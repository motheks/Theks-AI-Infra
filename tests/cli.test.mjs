import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compatible, parseArgs, installedContextVersion } from '../bin/theks-ai-infra.mjs';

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
