import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const license = await readFile(new URL('../LICENSE', import.meta.url), 'utf8');
assert.match(license, /^MIT License\r?\n/);
const output = await mkdtemp(join(tmpdir(), 'navii-licenses-'));
try {
  for (const sdk of ['core', 'react', 'react-native', 'vue', 'svelte', 'solid', 'angular', 'astro', 'flutter']) {
    const cwd = new URL(`../packages/${sdk}/`, import.meta.url);
    // pnpm can copy a workspace license into a package that lacks its own.
    assert.equal(await readFile(new URL('LICENSE', cwd), 'utf8'), license, sdk);
    if (sdk === 'flutter') continue;

    const manifest = JSON.parse(await readFile(new URL('package.json', cwd), 'utf8'));
    assert.equal(manifest.license, 'MIT', sdk);
    execFileSync('pnpm', ['pack', '--pack-destination', output], { cwd });
    const archive = join(output, `usenavii-${sdk}-${manifest.version}.tgz`);
    const unpack = file => execFileSync('tar', ['-xOf', archive, 'package/' + file], { encoding: 'utf8' });
    assert.equal(unpack('LICENSE'), license, sdk);
    assert.equal(JSON.parse(unpack('package.json')).license, 'MIT', sdk);
    console.log(`Verified MIT license in ${manifest.name}@${manifest.version}`);
  }
} finally {
  await rm(output, { recursive: true, force: true });
}
