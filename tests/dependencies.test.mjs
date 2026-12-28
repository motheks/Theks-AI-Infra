import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { dependencies, stableVersion, newer, packageSpec, releaseEndpoint, candidateOf, proposedPin } from '../bin/dependencies.mjs';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { memoryAsset, verifyArchive, extractBinary } from '../bin/memory.mjs';
import { parseArgs } from '../bin/theks-ai-infra.mjs';
test('stable version comparison, no prerelease or downgrade', () => {
  assert.equal(stableVersion('v3.8.3'), '3.8.3');
  assert.equal(newer('3.10.0','3.8.3'), true);
  assert.equal(newer('3.8.2','3.8.3'), false);
  assert.throws(() => stableVersion('3.8.3-beta'));
  assert.throws(() => stableVersion('latest'));
});
test('managed packages use exact pins; OAC is watch-only', () => {
  assert.equal(packageSpec('skills'), 'skills@'+dependencies.skills.version);
  assert.equal(packageSpec('context-mode'), 'context-mode@'+dependencies['context-mode'].version);
  assert.throws(() => packageSpec('openagentscontrol'));
});
test('candidate discovery is metadata only, rejects invalid tags and skips prereleases', () => {
  const d = {...dependencies['ai-memory'],version:'3.8.3'};
  assert.equal(releaseEndpoint(d),'https://api.github.com/repos/akitaonrails/ai-memory/releases/latest');
  assert.equal(candidateOf(d,{tag_name:'v3.8.3'}), null);
  assert.equal(candidateOf(d,{tag_name:'v4.0.0',prerelease:true}),null);
  assert.deepEqual(candidateOf(d,{tag_name:'v4.0.0'}),{pinned:'3.8.3',proposed:'4.0.0',source:'https://github.com/akitaonrails/ai-memory/releases/tag/v4.0.0'});
  assert.throws(()=>candidateOf(d,{tag_name:'v4.0.0;bad'}));
  assert.equal(d.version,'3.8.3');
});
test('memory pilot needs explicit subcommand and is limited to supported hosts', () => {
  assert.deepEqual(parseArgs(['memory','install','--dry-run']),{command:'memory',action:'install',dryRun:true});
  assert.throws(()=>parseArgs(['install','--memory']));
  assert.throws(()=>parseArgs(['memory','setup']));
  assert.throws(()=>memoryAsset('win32','x64'));
  assert.ok(memoryAsset('linux','x64').url.endsWith('/v'+dependencies['ai-memory'].version+'/ai-memory-linux-x86_64.tar.gz'));
  assert.match(memoryAsset('linux','arm64').url,/aarch64\.tar\.gz$/);
});
test('memory checksum rejects changed archive', async () => {
  const dir=mkdtempSync(join(tmpdir(),'theks-memory-test-'));
  try {
    const path=join(dir,'archive');
    writeFileSync(path,'abc');
    await verifyArchive(path,'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    writeFileSync(path,'changed');
    await assert.rejects(verifyArchive(path,'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'),/checksum mismatch/);
  } finally { rmSync(dir,{recursive:true,force:true}); }
});

test('extract one verified archive member without unpacking the tree', {skip:process.platform !== 'linux'}, () => {
  const dir=mkdtempSync(join(tmpdir(),'theks-memory-extract-'));
  try {
    const fake=Buffer.from([0x7f,0x45,0x4c,0x46,1,2,3]);
    writeFileSync(join(dir,'ai-memory'),fake);
    writeFileSync(join(dir,'unrelated'),'not extracted');
    const archive=join(dir,'release.tar.gz'), target=join(dir,'staged');
    const result=spawnSync('tar',['-czf',archive,'-C',dir,'ai-memory','unrelated']);
    assert.equal(result.status,0);
    extractBinary(archive,target);
    assert.deepEqual(readFileSync(target),fake);
    assert.throws(()=>extractBinary(archive,target),/EEXIST/);
  } finally { rmSync(dir,{recursive:true,force:true}); }
});

test('proposed pins require both exact release asset digests and never mutate the current lock', () => {
  const d={...dependencies['ai-memory'],version:'3.8.3'};
  const candidate={proposed:'4.0.0'};
  assert.equal(proposedPin('ai-memory',d,candidate,{assets:[]}),null);
  const assetEntries=Object.values(d.assets).map(a=>({name:a.name,state:'uploaded',digest:'sha256:'+'a'.repeat(64)}));
  assert.equal(proposedPin('ai-memory',d,candidate,{assets:assetEntries.slice(1)}),null);
  const pin=proposedPin('ai-memory',d,candidate,{assets:assetEntries});
  assert.equal(pin.version,'4.0.0');
  assert.equal(pin.assets.x64.sha256,'a'.repeat(64));
  assert.equal(d.version,'3.8.3');
  assert.notEqual(pin.assets,d.assets);
  assert.equal(proposedPin('skills',{...dependencies.skills,version:'1.0.0'},{proposed:'2.0.0'},{}).version,'2.0.0');
});
