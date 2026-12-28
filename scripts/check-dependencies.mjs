// Public metadata only; the resulting lock is a proposal for an unmerged branch.
// Never install or execute upstream candidate code in this write-permission job.
import { readFileSync, writeFileSync } from 'node:fs';
import { dependencies, releaseEndpoint, candidateOf, proposedPin } from '../bin/dependencies.mjs';
const candidates = {}, lockPath = new URL('../integrations/dependencies/lock.json',import.meta.url);
const lock = JSON.parse(readFileSync(lockPath,'utf8'));
for (const [name, dependency] of Object.entries(dependencies)) {
  const response = await fetch(releaseEndpoint(dependency), {
    headers: { 'Accept': 'application/json', 'User-Agent': 'Theks-AI-Infra-dependency-monitor' },
    signal: AbortSignal.timeout(30000), redirect: 'error'
  });
  if (!response.ok) throw Error(name + ': upstream returned HTTP ' + response.status);
  const data = await response.json(), candidate = candidateOf(dependency,data);
  if (!candidate) continue;
  const pin = proposedPin(name,dependency,candidate,data);
  candidates[name] = {...candidate, status:pin ? 'proposed-lock-change' : 'manual-checksum-review'};
  if (pin) lock.dependencies[name] = pin;
}
console.log(JSON.stringify(candidates,null,2));
if (Object.keys(candidates).length) {
  writeFileSync(new URL('../integrations/dependencies/candidates.json', import.meta.url), JSON.stringify(candidates, null, 2) + '\n');
  writeFileSync(lockPath, JSON.stringify(lock,null,2) + '\n');
}
