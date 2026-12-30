import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./release-audit.mjs', import.meta.url));

function audit(...args) {
  return spawnSync(process.execPath, [script, ...args], {
    encoding: 'utf8',
    env: { ...process.env, AUDIT_BASE: 'HEAD', SKIP_RELEASE_AUDIT: '0' },
  });
}

test('accepts an existing dated changelog heading with or without a v prefix', () => {
  for (const tag of ['v0.34.1', '0.34.1']) {
    const result = audit(tag);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /all clean for v0\.34\.1/);
  }
});

test('keeps the untagged audit available', () => {
  const result = audit();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /all clean\./);
});

test('reports missing literal versions without interpreting patterns or throwing', () => {
  for (const tag of ['', '0.34', '0.34.(1)', '0.34.[', '0.34.1] - 2026', '0.34.1+local']) {
    const result = audit(tag);
    assert.equal(result.status, 1, tag);
    assert.ok(result.stderr.includes('CHANGELOG.md has no entry for v' + tag + '.'), result.stderr);
  }
});
