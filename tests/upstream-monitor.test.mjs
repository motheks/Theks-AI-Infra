import test from 'node:test';
import assert from 'node:assert/strict';
import { validateConfig, selectRef, inspectProject, githubClient, issueBody, syncIssues, run } from '../scripts/upstream-monitor.mjs';

const a = 'a'.repeat(40), b = 'b'.repeat(40);
const baseline = ref => ({ ref, observedAt: '2027-01-02', reviewedAt: '2027-01-02' });
const project = { repository: 'owner/example', channels: { commit: baseline(a) } };
const config = { schema: 1, projects: { example: project } };
const finding = { channel: 'commit', baseline: a, ref: b, initial: false };

test('validates baselines and rejects unsafe identifiers', () => {
  validateConfig(config);
  assert.throws(() => validateConfig({ ...config, projects: { 'bad/name': project } }));
  assert.throws(() => validateConfig({ ...config, projects: { example: { ...project, repository: 'evil/../x' } } }));
  assert.throws(() => validateConfig({ ...config, projects: { example: { ...project, channels: { commit: baseline('bad') } } } }));
});

test('separates stable, prerelease, tag and commit channels', () => {
  const stable = { tag_name: 'v1.2.0', draft: false, prerelease: false };
  const pre = { tag_name: 'v2.0.0-rc.1', draft: false, prerelease: true };
  assert.equal(selectRef('stable', stable), 'v1.2.0');
  assert.throws(() => selectRef('stable', pre));
  assert.equal(selectRef('prerelease', [stable, pre]), 'v2.0.0-rc.1');
  assert.equal(selectRef('prerelease', [stable]), null);
  assert.equal(selectRef('tag', [{ name: 'v1.2.0' }]), 'v1.2.0');
  assert.equal(selectRef('commit', { sha: a }), a);
  assert.equal(selectRef('commit', { sha: 'a'.repeat(64) }), 'a'.repeat(64));
  assert.throws(() => selectRef('tag', [{ name: 'x](https://evil)' }]));
});

test('compares with explicit baseline and never advances it', async () => {
  assert.deepEqual(await inspectProject(project, async path => {
    assert.equal(path, '/repos/owner/example/commits/HEAD'); return { sha: a };
  }), []);
  assert.deepEqual(await inspectProject(project, async () => ({ sha: b })), [finding]);
  const pending = { ...project, channels: { commit: { ...baseline(a), reviewedAt: null } } };
  assert.equal((await inspectProject(pending, async () => ({ sha: a })))[0].initial, true);
  assert.equal(project.channels.commit.ref, a);
});

test('deduplicates, updates and reopens the same managed issue', async () => {
  const results = [{ name: 'example', project, findings: [finding] }];
  const body = issueBody('example', project, [finding]);
  let existing = { number: 7, title: 'Upstream review: example', body, state: 'open', user: { login: 'github-actions[bot]' } };
  const writes = [];
  const request = async (path, options) => {
    if (!options) return existing ? [existing] : [];
    writes.push({ path, ...options }); return {};
  };
  await syncIssues('owner/repo', results, request);
  assert.equal(writes.length, 0);
  existing = { ...existing, state: 'closed', body: body.replace(b, a) };
  await syncIssues('owner/repo', results, request);
  assert.equal(writes[0].method, 'PATCH');
  assert.equal(writes[0].body.state, 'open');
  existing = null;
  await syncIssues('owner/repo', results, request);
  assert.equal(writes[1].method, 'POST');
});

test('ignores third-party markers, rejects duplicate bot issues and fails closed on upstream failure', async () => {
  const results = [{ name: 'example', project, findings: [finding] }];
  const spoof = { number: 1, title: 'Upstream review: example', body: '<!-- theks-upstream-monitor:example -->', user: { login: 'someone' } };
  const bot = { ...spoof, user: { login: 'github-actions[bot]' } };
  let posts = 0;
  await syncIssues('owner/repo', results, async (path, options) => {
    if (options) { posts++; return {}; } return [spoof];
  });
  assert.equal(posts, 1);
  await assert.rejects(syncIssues('owner/repo', results, async () => [bot, { ...bot, number: 2 }]));
  let calls = 0;
  await assert.rejects(run(config, async () => { calls++; throw Error('secret-token'); }, 'owner/repo'),
    error => !error.message.includes('secret-token'));
  assert.equal(calls, 1);
});

test('client restricts origin, rejects redirects and redacts network errors', async () => {
  let options;
  const client = githubClient('secret-token', async (url, opts) => {
    assert.equal(url, 'https://api.github.com/repos/owner/repo/commits/HEAD');
    options = opts; throw Error('secret-token');
  });
  await assert.rejects(client('/repos/owner/repo/commits/HEAD'), error => !error.message.includes('secret-token'));
  assert.equal(options.redirect, 'error');
  await assert.rejects(client('https://evil.example'));
  const failing = githubClient('secret-token', async () => ({ ok: false, status: 403 }));
  await assert.rejects(failing('/repos/owner/repo'), /HTTP 403/);
});
