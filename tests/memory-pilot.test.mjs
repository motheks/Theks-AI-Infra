import test from 'node:test';
import assert from 'node:assert/strict';
import { hookArgs, markerContent, shellQuote, ancestorMarkers } from '../bin/memory-pilot.mjs';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
test('hooks use custom data directory and allowlist without inline bearer',()=>{
 const args=hookArgs('/tmp/pilot');
 assert.deepEqual(args.slice(0,4),['--data-dir','/tmp/pilot','--config','/tmp/pilot/config.toml']);
 assert.equal(args.at(-1),'allowlist');
 assert.ok(!args.includes('--auth-token'));
});
test('marker names reject injection',()=>{
 assert.match(markerContent('pilot-test'),/project = "pilot-test"/);
 assert.throws(()=>markerContent('bad"'));
 assert.equal(shellQuote("a'b"),"'a'\\''b'");
});
test('ancestor marker detection',()=>{
 const root=mkdtempSync(join(tmpdir(),'theks-marker-'));
 try { const child=join(root,'child');mkdirSync(child);const marker=join(root,'.ai-memory.toml');writeFileSync(marker,'');assert.ok(ancestorMarkers(child).includes(marker)); } finally {rmSync(root,{recursive:true,force:true});}
});
