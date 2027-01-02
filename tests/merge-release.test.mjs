import test from 'node:test';
import assert from 'node:assert/strict';
import { RELEASE_BRANCH, REPOSITORY, isReleasePull, validateReleaseFiles, validateReleaseContent, processRelease } from '../scripts/merge-release.mjs';

const files = ['.release-please-manifest.json', 'CHANGELOG.md', 'package.json']
  .map(filename => ({ filename, status: 'modified' }));
const before = {
  'package.json': '{"name":"example","version":"0.7.0"}',
  '.release-please-manifest.json': '{".":"0.7.0"}',
  'CHANGELOG.md': '# Changelog\n\n## old\n'
};
const after = {
  'package.json': '{"name":"example","version":"0.8.0"}',
  '.release-please-manifest.json': '{".":"0.8.0"}',
  'CHANGELOG.md': '# Changelog\n\n## [0.8.0](url)\n\n## old\n'
};
const title = 'chore(main): release 0.8.0';
const pr = {
  state: 'open', draft: false, title,
  base: { ref: 'main', repo: { full_name: REPOSITORY } },
  head: { ref: RELEASE_BRANCH, repo: { full_name: REPOSITORY } },
  user: { login: 'release-app[bot]' }
};

test('only the configured App and exact repository and branch qualify', () => {
  assert.equal(isReleasePull(pr, 'release-app'), true);
  for (const change of [
    { user: { login: 'github-actions[bot]' } },
    { head: { ...pr.head, ref: RELEASE_BRANCH + '-evil' } },
    { head: { ...pr.head, repo: { full_name: 'other/repo' } } },
    { base: { ...pr.base, ref: 'other' } }, { draft: true }, { title: 'fix: code' }
  ]) assert.equal(isReleasePull({ ...pr, ...change }, 'release-app'), false);
  assert.equal(isReleasePull(pr, ''), false);
});

test('only version updates and an appended changelog qualify', () => {
  assert.equal(validateReleaseFiles(files), true);
  assert.equal(validateReleaseFiles([...files, { filename: 'evil.js', status: 'added' }]), false);
  assert.equal(validateReleaseContent(before, after, title), true);
  assert.equal(validateReleaseContent(before, { ...after, 'package.json': after['package.json'].replace('example', 'evil') }, title), false);
  assert.equal(validateReleaseContent(before, { ...after, 'CHANGELOG.md': after['CHANGELOG.md'].replace('old', 'changed') }, title), false);
  assert.equal(validateReleaseContent(before, { ...after, '.release-please-manifest.json': '{".":"0.9.0"}' }, title), false);
  assert.equal(validateReleaseContent(before, after, 'chore(main): release 0.9.0'), false);
});

const run = {
  event: 'pull_request', conclusion: 'success', path: '.github/workflows/validate.yml',
  head_branch: RELEASE_BRANCH, head_sha: 'head-sha', head_repository: { full_name: REPOSITORY }
};

function mockApi(options = {}) {
  const calls = [];
  const detail = {
    ...pr, number: 18, changed_files: 3,
    base: { ...pr.base, sha: 'base-sha' },
    head: { ...pr.head, sha: options.changedHead ? 'new-head' : 'head-sha' }
  };
  // GitHub list responses omit changed_files.
  const { changed_files, ...listed } = {
    ...detail, head: { ...detail.head, sha: 'head-sha' }
  };
  const api = async (path, method = 'GET', body) => {
    calls.push({ path, method, body });
    if (path.startsWith('/pulls?')) return [listed];
    if (path === '/pulls/18') return detail;
    if (path === '/rules/branches/main') return [{
      type: 'required_status_checks', parameters: {
        strict_required_status_checks_policy: !options.nonStrict,
        required_status_checks: [{ context: 'Theks validation', integration_id: 15368 }]
      }
    }];
    if (path.startsWith('/commits/')) return { check_runs: [{
      name: 'Theks validation', app: { id: 15368 }, status: 'completed',
      conclusion: options.failedCheck ? 'failure' : 'success', head_sha: 'head-sha'
    }] };
    if (path.startsWith('/pulls/18/files')) return files;
    if (path.startsWith('/contents/')) {
      const url = new URL(path, 'https://api.github.com');
      const name = url.pathname.slice('/contents/'.length);
      const content = (url.searchParams.get('ref') === 'base-sha' ? before : after)[name];
      return { type: 'file', encoding: 'base64', content: Buffer.from(content).toString('base64') };
    }
    if (path === '/git/ref/heads/main') return { object: { sha: options.changedBase ? 'new-base' : 'base-sha' } };
    if (path === '/pulls/18/merge' && method === 'PUT') return { merged: true };
    throw new Error('Unexpected request: ' + path);
  };
  return { api, calls };
}

test('full API flow loads detail and merges only the validated head', async () => {
  const { api, calls } = mockApi();
  await processRelease({ api, run, slug: 'release-app', repository: REPOSITORY });
  assert.ok(calls.some(c => c.path === '/pulls/18'));
  assert.deepEqual(calls.filter(c => c.method === 'PUT'), [{
    path: '/pulls/18/merge', method: 'PUT', body: { sha: 'head-sha', merge_method: 'squash' }
  }]);
});

test('changed head, changed base, non-strict rules and failed CI prevent merge', async () => {
  for (const option of ['changedHead', 'changedBase', 'nonStrict', 'failedCheck']) {
    const { api, calls } = mockApi({ [option]: true });
    await assert.rejects(processRelease({ api, run, slug: 'release-app', repository: REPOSITORY }));
    assert.equal(calls.some(c => c.method === 'PUT'), false, option);
  }
});

test('privileged checkout uses the trusted main ref and verifies the event SHA before issuing a token', async () => {
  const { readFile } = await import('node:fs/promises');
  const workflow = await readFile(new URL('../.github/workflows/merge-release.yml', import.meta.url), 'utf8');
  assert.match(workflow, /ref: refs\/heads\/main\n\s+persist-credentials: false/);
  assert.match(workflow, /GIT_DEFAULT_HASH: \$\{\{ steps\.git_format\.outputs\.format \}\}/);
  const verify = workflow.indexOf('test "$(git rev-parse HEAD)" = "$GITHUB_SHA"');
  const token = workflow.indexOf('uses: actions/create-github-app-token@');
  assert.ok(verify >= 0 && token > verify);
});
