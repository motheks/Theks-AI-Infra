import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inspectPath, inspectText } from '../scripts/pr-review.mjs';

test('review guard flags private and generated paths without blocking ordinary documentation', () => {
  for (const path of ['.env','config/.env.prod','private/client.db','backup.zip','secrets/id_ed25519','debug.log','dir/key.pem']) {
    assert.ok(inspectPath(path),path);
  }
  for (const path of ['README.md','.env.example','skills/example/SKILL.md','scripts/pr-review.mjs']) {
    assert.equal(inspectPath(path),null,path);
  }
});

test('review guard identifies synthetic credential indicators and returns rule names, not values', () => {
  const examples = [
    ['-----BEGIN ' + 'PRIVATE KEY-----','private-key'],
    ['gh'+'p_'+'X'.repeat(37),'github-token'],
    ['AK'+'IA'+'X'.repeat(16),'aws-access-key'],
    ['sk'+'-proj-'+'x'.repeat(48),'openai-key']
  ];
  for (const [value,rule] of examples) assert.deepEqual(inspectText(value),[rule]);
  assert.deepEqual(inspectText('Use an environment variable, never put your API key in code.'),[]);
});
