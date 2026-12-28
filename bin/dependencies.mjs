import { readFileSync } from 'node:fs';
export const dependencies = JSON.parse(readFileSync(new URL('../integrations/dependencies/lock.json', import.meta.url), 'utf8')).dependencies;
export function stableVersion(value) {
  const match = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(value ?? '');
  if (!match) throw Error('Expected a stable semantic version');
  const parts = match.slice(1).map(Number);
  if (!parts.every(Number.isSafeInteger)) throw Error('Invalid version');
  return parts.join('.');
}
export function newer(candidate, pinned) {
  const a = stableVersion(candidate).split('.').map(Number), b = stableVersion(pinned).split('.').map(Number);
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
}
export function packageSpec(name) {
  const d = dependencies[name];
  if (!d || d.source !== 'npm' || d.package !== name || d.mode !== 'managed') throw Error('Unknown managed package');
  return name + '@' + stableVersion(d.version);
}
export function releaseEndpoint(d) {
  if (d.source === 'npm' && /^[a-z0-9-]+$/.test(d.package)) return 'https://registry.npmjs.org/' + d.package + '/latest';
  if (d.source === 'github' && /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(d.repository)) return 'https://api.github.com/repos/' + d.repository + '/releases/latest';
  throw Error('Unknown upstream');
}
export function candidateOf(d, response) {
  if (d.source === 'github' && (response.draft || response.prerelease)) return null;
  const version = stableVersion(d.source === 'npm' ? response.version : response.tag_name);
  if (!newer(version, d.version)) return null;
  return { pinned: stableVersion(d.version), proposed: version, source: d.source === 'npm' ? 'https://www.npmjs.com/package/' + d.package + '/v/' + version : 'https://github.com/' + d.repository + '/releases/tag/v' + version };
}

// Prepare a proposed lock entry only. The trusted-main job writes it on a PR branch,
// never commits directly to main. Asset digest availability is fail-closed.
export function proposedPin(name, dependency, candidate, response) {
  if (!candidate || !newer(candidate.proposed,dependency.version)) return null;
  if (dependency.source === 'npm' && dependency.mode === 'managed' && dependency.package === name) {
    return {...dependency, version: candidate.proposed};
  }
  if (name === 'openagentscontrol' && dependency.mode === 'watch-only') {
    return {...dependency, version:candidate.proposed};
  }
  if (name !== 'ai-memory' || dependency.repository !== 'akitaonrails/ai-memory' || dependency.mode !== 'pilot') return null;
  const assets = {};
  for (const [arch, current] of Object.entries(dependency.assets)) {
    const matches = Array.isArray(response.assets) ? response.assets.filter(asset => asset.name === current.name && asset.state === 'uploaded') : [];
    if (matches.length !== 1 || !/^sha256:[0-9a-f]{64}$/.test(matches[0].digest ?? '')) return null;
    assets[arch] = {name:current.name, sha256:matches[0].digest.slice(7)};
  }
  if (!assets.x64 || !assets.arm64) return null;
  return {...dependency,version:candidate.proposed,assets};
}
