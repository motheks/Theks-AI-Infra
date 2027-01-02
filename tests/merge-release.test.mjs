import test from 'node:test';
import assert from 'node:assert/strict';
import { RELEASE_BRANCH, REPOSITORY, isReleasePull, validateReleaseFiles, validateReleaseContent } from '../scripts/merge-release.mjs';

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
