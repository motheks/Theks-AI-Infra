import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {assess,inventory,loadProfile,saveProfile} from '../bin/security.mjs';
import {parseArgs} from '../bin/theks-ai-infra.mjs';
test('declarations never establish isolation or enforcement',()=>{
 assert.equal(assess({role:'dev',productionAccess:'none'}).policy,'development-autonomy');
 assert.equal(assess({role:'dev',productionAccess:'write'}).policy,'mixed-target-restricted');
 assert.equal(assess({role:'prod',productionAccess:'none'}).policy,'production-restricted');
 assert.equal(assess(null).policy,'unknown-sensitive-restricted');
 assert.equal(assess(null).isolationVerified,false);
});
test('profile roundtrip excludes secrets and invalid profiles fail closed',()=>{
 const dir=mkdtempSync(join(tmpdir(),'theks-security-'));const path=join(dir,'environment.json');
 try {assert.equal(loadProfile(path),null);saveProfile(path,{schema:1,role:'mixed',productionAccess:'write',secret:'canary'});assert.deepEqual(loadProfile(path),{schema:1,role:'mixed',productionAccess:'write'});writeFileSync(path,'invalid');assert.equal(loadProfile(path),null);assert.throws(()=>saveProfile(path,{schema:1,role:'bad'}));} finally {rmSync(dir,{recursive:true,force:true});}
});
test('inventory reports presence only, not secret values or file contents',()=>{
 const dir=mkdtempSync(join(tmpdir(),'theks-inventory-'));
 try {writeFileSync(join(dir,'.env'),'SECRET=canary');const s=JSON.stringify(inventory(dir,{DATABASE_URL:'canary'}));assert.match(s,/DATABASE_URL/);assert.match(s,/\.env/);assert.doesNotMatch(s,/canary/);} finally {rmSync(dir,{recursive:true,force:true});}
});
test('security CLI accepts only supported actions',()=>{
 assert.deepEqual(parseArgs(['configure','--dry-run']),{command:'configure',dryRun:true});
 assert.deepEqual(parseArgs(['security','scan']),{command:'security',action:'scan'});
 assert.throws(()=>parseArgs(['security','apply']));
});
