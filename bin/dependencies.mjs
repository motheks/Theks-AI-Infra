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
