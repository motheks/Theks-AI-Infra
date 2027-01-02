import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const repoPattern = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})\/[A-Za-z0-9_.-]{1,100}$/;
const namePattern = /^[a-z][a-z0-9-]{0,63}$/;
const shaPattern = /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/;
const tagPattern = /^[A-Za-z0-9][A-Za-z0-9._+-]{0,99}$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const channels = new Set(['commit', 'stable', 'prerelease', 'tag']);

function validRef(channel, ref) {
  return typeof ref === 'string' && (channel === 'commit' ? shaPattern : tagPattern).test(ref);
}

export function validateConfig(config) {
  if (config?.schema !== 1 || !config.projects || !Object.keys(config.projects).length ||
      Object.keys(config.projects).length > 20) throw Error('Invalid monitor configuration');
  const repos = new Set();
  for (const [name, project] of Object.entries(config.projects)) {
    if (!namePattern.test(name) || !repoPattern.test(project.repository) ||
        project.repository.split('/')[1] === '.' || project.repository.split('/')[1] === '..' ||
        repos.has(project.repository.toLowerCase())) throw Error('Invalid project configuration');
    repos.add(project.repository.toLowerCase());
    if (!project.channels || !Object.keys(project.channels).length) throw Error('Missing channels');
    for (const [channel, baseline] of Object.entries(project.channels)) {
      if (!channels.has(channel) || !baseline || !validRef(channel, baseline.ref) ||
          !datePattern.test(baseline.observedAt) ||
          !(baseline.reviewedAt === null || datePattern.test(baseline.reviewedAt))) {
        throw Error('Invalid channel baseline');
      }
    }
  }
}

export function githubClient(token, fetcher = fetch) {
  return async function request(path, { method = 'GET', body } = {}) {
    // Paths are generated locally. Never follow upstream-provided URLs or redirects.
    if (!path.startsWith('/repos/') || /[\r\n]/.test(path)) throw Error('Invalid API path');
    let response;
    try {
      response = await fetcher('https://api.github.com' + path, {
        method, redirect: 'error', signal: AbortSignal.timeout(15000),
        headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28',
          'User-Agent': 'Theks-AI-Infra-upstream-monitor',
          ...(token ? { Authorization: 'Bearer ' + token } : {}),
          ...(body ? { 'Content-Type': 'application/json' } : {}) },
        ...(body ? { body: JSON.stringify(body) } : {})
      });
    } catch { throw Error('GitHub request failed or timed out'); }
    if (!response.ok) throw Error('GitHub API HTTP ' + response.status);
    try {
      const reader = response.body.getReader();
      const chunks = [];
      let size = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 2_000_000) { await reader.cancel(); throw Error(); }
        chunks.push(Buffer.from(value));
      }
      return JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch { throw Error('Invalid or oversized GitHub response'); }
  };
}

export function selectRef(channel, data) {
  let ref;
  if (channel === 'commit') ref = data?.sha;
  if (channel === 'tag') ref = Array.isArray(data) ? data[0]?.name : undefined;
  if (channel === 'stable') {
    if (data?.draft !== false || data?.prerelease !== false) throw Error('Expected stable release');
    ref = data.tag_name;
  }
  if (channel === 'prerelease') {
    if (!Array.isArray(data)) throw Error('Invalid release list');
    ref = data.find(item => item?.draft === false && item?.prerelease === true)?.tag_name;
    if (ref === undefined) return null; // No prerelease in the first 20 published results.
  }
  if (!validRef(channel, ref)) throw Error('Invalid upstream reference');
  return ref;
}

export async function inspectProject(project, request) {
  const endpoints = { commit: '/commits/HEAD', stable: '/releases/latest',
    prerelease: '/releases?per_page=20', tag: '/tags?per_page=1' };
  const findings = [];
  for (const [channel, baseline] of Object.entries(project.channels)) {
    const ref = selectRef(channel, await request('/repos/' + project.repository + endpoints[channel]));
    if (ref === null) throw Error('Configured prerelease channel unavailable in first 20 releases');
    if (ref !== baseline.ref || baseline.reviewedAt === null) {
      findings.push({ channel, baseline: baseline.ref, ref, initial: baseline.reviewedAt === null });
    }
  }
  return findings;
}

function referenceUrl(repository, channel, ref) {
  const base = 'https://github.com/' + repository;
  if (channel === 'commit') return base + '/commit/' + ref;
  if (channel === 'tag') return base + '/tree/' + encodeURIComponent(ref);
  return base + '/releases/tag/' + encodeURIComponent(ref);
}

export function issueBody(name, project, findings) {
  const lines = ['<!-- theks-upstream-monitor:' + name + ' -->',
    'Upstream review for **' + name + '**.',
    '', '| Channel | Baseline | Current | Reason |', '| --- | --- | --- | --- |'];
  for (const { channel, baseline, ref, initial } of findings) {
    const link = value => '[`' + value + '`](' + referenceUrl(project.repository, channel, value) + ')';
    lines.push('| ' + channel + ' | ' + link(baseline) + ' | ' + link(ref) + ' | ' +
      (initial ? 'Initial review pending' : 'Upstream changed') + ' |');
  }
  lines.push('', 'Sol reviews behavior, compatibility, security and official references. Luna implements only approved changes and runs tests.',
    'After review, explicitly update the relevant baseline and reviewedAt in integrations/upstream-monitor/baselines.json through a PR.',
    'This issue does not authorize dependency updates or execution of upstream code.');
  return lines.join('\n');
}

export async function findManagedIssues(repository, request) {
  const result = [];
  for (let page = 1; page <= 10; page++) {
    const items = await request('/repos/' + repository + '/issues?state=all&per_page=100&page=' + page);
    if (!Array.isArray(items)) throw Error('Invalid issue list');
    result.push(...items.filter(item => !item.pull_request && item.user?.login === 'github-actions[bot]' &&
      typeof item.body === 'string' && /^<!-- theks-upstream-monitor:[a-z][a-z0-9-]{0,63} -->$/.test(item.body.split('\n')[0])));
    if (items.length < 100) return result;
  }
  throw Error('Issue pagination limit reached; cannot safely deduplicate');
}

export async function syncIssues(repository, results, request) {
  if (!repoPattern.test(repository)) throw Error('Invalid target repository');
  const issues = await findManagedIssues(repository, request);
  for (const { name, project, findings } of results) {
    if (!findings.length) continue;
    const marker = '<!-- theks-upstream-monitor:' + name + ' -->';
    const matches = issues.filter(issue => issue.body.split('\n')[0] === marker && issue.title === 'Upstream review: ' + name);
    if (matches.length > 1) {
      throw Error('Conflicting managed issue; manual review required');
    }
    const body = issueBody(name, project, findings);
    const existing = matches[0];
    if (!existing) {
      await request('/repos/' + repository + '/issues', {
        method: 'POST', body: { title: 'Upstream review: ' + name, body }
      });
    } else if (existing.body !== body || existing.state !== 'open') {
      if (!Number.isSafeInteger(existing.number) || existing.number < 1) throw Error('Invalid issue number');
      await request('/repos/' + repository + '/issues/' + existing.number, {
        method: 'PATCH', body: { body, state: 'open' }
      });
    }
  }
}

export async function run(config, request, targetRepository) {
  validateConfig(config);
  const results = [];
  // Complete all upstream reads before writing issues. A failed check must fail the job.
  for (const [name, project] of Object.entries(config.projects)) {
    try { results.push({ name, project, findings: await inspectProject(project, request) }); }
    catch { throw Error('Upstream check failed for ' + name); }
  }
  if (targetRepository) await syncIssues(targetRepository, results, request);
  return results.map(({ name, findings }) => ({ name, channels: findings.map(f => f.channel) }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const config = JSON.parse(readFileSync(new URL('../integrations/upstream-monitor/baselines.json', import.meta.url), 'utf8'));
    const target = process.argv.includes('--issues') ? process.env.GITHUB_REPOSITORY : undefined;
    if (process.argv.includes('--issues') && (!target || !process.env.GITHUB_TOKEN)) {
      throw Error('Issue mode requires GitHub Actions repository and token');
    }
    const publicRequest = githubClient();
    const privateRequest = githubClient(process.env.GITHUB_TOKEN);
    const request = (path, options) => target && path.startsWith('/repos/' + target + '/issues')
      ? privateRequest(path, options) : publicRequest(path, options);
    console.log(JSON.stringify(await run(config, request, target), null, 2));
  } catch (error) {
    // Only locally generated errors are exposed. Network exceptions are normalized above.
    console.error(error.message);
    process.exitCode = 1;
  }
}
