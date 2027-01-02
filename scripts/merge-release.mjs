import { readFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import { pathToFileURL } from 'node:url';

export const RELEASE_BRANCH = 'release-please--branches--main--components--theks-ai-infra';
export const REPOSITORY = 'motheks/Theks-AI-Infra';
const VERSION = /^\d+\.\d+\.\d+$/;

function newerVersion(oldVersion, newVersion) {
  if (!VERSION.test(oldVersion) || !VERSION.test(newVersion)) return false;
  const a = oldVersion.split('.').map(BigInt);
  const b = newVersion.split('.').map(BigInt);
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return b[i] > a[i];
  }
  return false;
}

function versionOnly(before, after, key) {
  let a, b;
  try { a = JSON.parse(before); b = JSON.parse(after); } catch { return null; }
  if (!a || !b || typeof a[key] !== 'string' || typeof b[key] !== 'string' ||
      !newerVersion(a[key], b[key])) return null;
  const oldVersion = a[key], newVersion = b[key];
  const oldText = JSON.stringify(oldVersion);
  if (before.split(oldText).length !== 2 ||
      before.replace(oldText, JSON.stringify(newVersion)) !== after) return null;
  return newVersion;
}

export function validateReleaseFiles(files) {
  const expected = ['.release-please-manifest.json', 'CHANGELOG.md', 'package.json'];
  if (files.length !== expected.length || !expected.every(name =>
    files.some(f => f.filename === name && f.status === 'modified'))) return false;
  return true;
}

export function validateReleaseContent(before, after, title) {
  const version = versionOnly(before['package.json'], after['package.json'], 'version');
  if (!version || versionOnly(before['.release-please-manifest.json'],
    after['.release-please-manifest.json'], '.') !== version ||
    title !== `chore(main): release ${version}`) return false;
  const header = '# Changelog\n';
  const oldLog = before['CHANGELOG.md'], newLog = after['CHANGELOG.md'];
  return oldLog.startsWith(header) &&
    newLog.startsWith(`${header}\n## [${version}](`) &&
    newLog.endsWith(oldLog.slice(header.length)) &&
    newLog.length > oldLog.length;
}

export function isReleasePull(pr, appSlug) {
  return Boolean(appSlug && pr.state === 'open' && !pr.draft &&
    pr.base?.ref === 'main' && pr.base?.repo?.full_name === REPOSITORY &&
    pr.head?.repo?.full_name === REPOSITORY && pr.head?.ref === RELEASE_BRANCH &&
    pr.user?.login === `${appSlug}[bot]` &&
    /^chore\(main\): release \d+\.\d+\.\d+$/.test(pr.title));
}

export async function processRelease({ api, run, slug, repository }) {
  if (!slug || repository !== REPOSITORY ||
      run?.event !== 'pull_request' || run.conclusion !== 'success' ||
      run.path !== '.github/workflows/validate.yml' || run.head_branch !== RELEASE_BRANCH ||
      run.head_repository?.full_name !== REPOSITORY) {
    console.log('Release merge not eligible.');
    return;
  }
  const prs = await api(`/pulls?state=open&base=main&head=${encodeURIComponent('motheks:' + RELEASE_BRANCH)}&per_page=100`);
  const candidate = prs.find(p => p.head?.sha === run.head_sha && isReleasePull(p, slug));
  if (!candidate) { console.log('No matching App release PR.'); return; }
  const pr = await api(`/pulls/${candidate.number}`);
  if (!isReleasePull(pr, slug) || pr.number !== candidate.number ||
      pr.head.sha !== run.head_sha || pr.head.sha !== candidate.head.sha) {
    throw new Error('Release PR changed; refusing merge.');
  }
  const rules = await api('/rules/branches/main');
  const required = rules.filter(r => r.type === 'required_status_checks' &&
    r.parameters?.strict_required_status_checks_policy === true)
    .flatMap(r => r.parameters?.required_status_checks ?? []);
  if (!required.some(c => c.context === 'Theks validation' && c.integration_id === 15368)) {
    throw new Error('Strict required Theks validation rule is missing; refusing merge.');
  }
  const checks = await api(`/commits/${pr.head.sha}/check-runs?check_name=Theks%20validation&filter=latest&per_page=100`);
  if (!checks.check_runs?.some(c => c.name === 'Theks validation' &&
      c.app?.id === 15368 && c.status === 'completed' && c.conclusion === 'success' &&
      c.head_sha === pr.head.sha)) {
    throw new Error('Successful required validation for the exact head is missing.');
  }
  const files = await api(`/pulls/${pr.number}/files?per_page=100`);
  if (!validateReleaseFiles(files) || pr.changed_files !== 3) {
    throw new Error('Unexpected release files; refusing merge.');
  }
  const before = {}, after = {};
  for (const { filename } of files) {
    for (const [target, ref] of [[before, pr.base.sha], [after, pr.head.sha]]) {
      const file = await api(`/contents/${filename}?ref=${ref}`);
      if (file.type !== 'file' || file.encoding !== 'base64') throw new Error('Unexpected file format.');
      target[filename] = Buffer.from(file.content, 'base64').toString('utf8');
    }
  }
  if (!validateReleaseContent(before, after, pr.title)) {
    throw new Error('Unexpected release changes; refusing merge.');
  }
  const base = await api('/git/ref/heads/main');
  if (!pr.base.sha || base.object?.sha !== pr.base.sha) {
    throw new Error('Base branch changed; refusing merge.');
  }
  const result = await api(`/pulls/${pr.number}/merge`, 'PUT', { sha: pr.head.sha, merge_method: 'squash' });
  if (!result.merged) throw new Error('GitHub did not merge the release.');
  console.log(`Merged validated release PR #${pr.number}.`);
}

async function main() {
  const token = process.env.RELEASE_TOKEN;
  const slug = process.env.RELEASE_APP_SLUG;
  const event = JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH, 'utf8'));
  const run = event.workflow_run;
  if (!token || !slug || process.env.GITHUB_REPOSITORY !== REPOSITORY ||
      run?.event !== 'pull_request' || run.conclusion !== 'success' ||
      run.path !== '.github/workflows/validate.yml' || run.head_branch !== RELEASE_BRANCH ||
      run.head_repository?.full_name !== REPOSITORY) {
    console.log('Release merge not eligible.');
    return;
  }
  const api = async (path, method = 'GET', body) => {
    const response = await fetch(`https://api.github.com/repos/${REPOSITORY}${path}`, {
      method, headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28' },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    if (!response.ok) throw new Error(`GitHub API ${method} ${path.split('?')[0]}: ${response.status}`);
    return response.json();
  };
  await processRelease({ api, run, slug, repository: process.env.GITHUB_REPOSITORY });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
