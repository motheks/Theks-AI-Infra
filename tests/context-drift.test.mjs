import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, renameSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { inspectDrift } from '../scripts/context-drift.mjs';

test('reports committed, staged, unstaged, renamed and untracked paths without changing Git state', () => {
  const root = mkdtempSync(join(tmpdir(), 'theks-drift-'));
  const g = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore','pipe','pipe'] }).trim();
  const put = (p, s) => writeFileSync(join(root, p), s);
  try {
    g('init'); g('config','user.name','Fixture'); g('config','user.email','fixture@example.invalid');
    mkdirSync(join(root,'app')); mkdirSync(join(root,'docs'));
    put('app/a.php','a'); put('app/rename.php','r'); put('app/local.php','old'); put('docs/domain.md','rules');
    g('add','.'); g('commit','-m','baseline'); const baseline = g('rev-parse','HEAD');
    put('app/a.php','b'); g('add','app/a.php'); g('commit','-m','change');
    renameSync(join(root,'app/rename.php'),join(root,'app/renamed.php')); g('add','-A');
    put('app/local.php','unstaged'); put('other.txt','untracked');
    put('manifest.json',JSON.stringify({baseline,mappings:[{paths:['app/'],contexts:['docs/domain.md','docs/missing.md']}]}));
    const before = g('status','--porcelain'); const report = inspectDrift(root,'manifest.json');
    for (const p of ['app/a.php','app/rename.php','app/renamed.php','app/local.php','other.txt']) assert.ok(report.changed.includes(p),p);
    assert.ok(report.unclassified.includes('other.txt'));
    assert.equal(report.affected.find(x=>x.context==='docs/missing.md').exists,false);
    assert.equal(report.affected.find(x=>x.context==='docs/domain.md').exists,true);
    assert.equal(report.reviewRequired,true); assert.equal(g('status','--porcelain'),before);
    put('invalid.json',JSON.stringify({baseline:'HEAD',mappings:[]}));
    assert.throws(()=>inspectDrift(root,'invalid.json'),/full commit SHA/);
  } finally { rmSync(root,{recursive:true,force:true}); }
});
