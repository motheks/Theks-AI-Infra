// Metadata only. Never install or execute upstream candidate code.
import { writeFileSync } from 'node:fs';
import { dependencies, releaseEndpoint, candidateOf } from '../bin/dependencies.mjs';
const candidates = {};
for (const [name, dependency] of Object.entries(dependencies)) {
  const response = await fetch(releaseEndpoint(dependency), {
    headers: { 'Accept': 'application/json', 'User-Agent': 'Theks-AI-Infra-dependency-monitor' },
    signal: AbortSignal.timeout(30000), redirect: 'error'
  });
  if (!response.ok) throw Error(name + ': upstream returned HTTP ' + response.status);
  const candidate = candidateOf(dependency, await response.json());
  if (candidate) candidates[name] = candidate;
}
writeFileSync(new URL('../integrations/dependencies/candidates.json', import.meta.url), JSON.stringify(candidates, null, 2) + '\n');
console.log(JSON.stringify(candidates, null, 2));
