import {test} from 'node:test';
import assert from 'node:assert/strict';
import {manifest,runnerPlan,discoverRunners,runnerCommand} from '../bin/runners.mjs';
import {mkdtempSync,writeFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('all declared profiles remain blocked for unverified migration targets',()=>{
 for(const role of ['dev','mixed','prod','staging','unknown']) assert.equal(runnerPlan(manifest('laravel'),'migrate',{role,productionAccess:'none'}).execution,'blocked');
});
test('reject modified commands and unsupported actions',()=>{
 const m=manifest('laravel');m.commands={...m.commands,migrate:['php','artisan','migrate:fresh']};
 assert.throws(()=>runnerPlan(m,'migrate',null),/drift/);
 assert.throws(()=>runnerPlan(manifest('laravel'),'deploy',null),/No managed/);
});
test('explicit init never overwrites and plan never writes',()=>{
 const root=mkdtempSync(join(tmpdir(),'theks-runner-'));
 try {writeFileSync(join(root,'artisan'),'not executable');assert.deepEqual(discoverRunners(root),['laravel']);runnerCommand('init',{root,adapter:'laravel',plan:true});assert.equal(existsSync(join(root,'.theks')),false);runnerCommand('init',{root,adapter:'laravel'});assert.throws(()=>runnerCommand('init',{root,adapter:'laravel'}));assert.throws(()=>runnerCommand('migrate',{root}),/Execution blocked/);} finally {rmSync(root,{recursive:true,force:true});}
});
