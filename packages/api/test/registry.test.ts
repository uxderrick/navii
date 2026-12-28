import { expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { registry, registryFiles } from '../src/registry.js';

const app = createApp();

it('serves the flat registry with source only in installable items', async () => {
  const index = await app.request('/r/registry.json');
  expect(await index.json()).toEqual(registry);
  const legacyIndex = await app.request('/r/navii-registry.json?limit=100&offset=0');
  expect(legacyIndex.status).toBe(200);
  expect(await legacyIndex.json()).toEqual(registry);
  expect(registry.items.map(i => i.name)).toEqual(['avatar', 'avatar-group', 'team-directory']);
  for (const item of registry.items) {
    expect(item.files[0]).not.toHaveProperty('content');
    const filename = item.name + '.json';
    const response = await app.request('/r/' + filename);
    expect(response.status).toBe(200);
    const file = registryFiles.get(filename)!;
    expect(await response.json()).toEqual(file);
    const legacy = await app.request('/r/navii-' + filename);
    expect(legacy.status).toBe(200);
    expect(await legacy.json()).toEqual({ ...file, name: 'navii-' + item.name });
    expect(file.files[0]?.content).toContain('export function Navii');
    for (const dependency of item.registryDependencies) {
      if (dependency !== 'avatar') expect((await app.request(new URL(dependency).pathname)).status).toBe(200);
    }
  }
  expect((await app.request('/r/constructor')).status).toBe(404);
});

it('links the working install commands, docs, partner contact and sitemap', async () => {
  const page = await (await app.request('/integrations')).text();
  const partner = await (await app.request('/partners')).text();
  const sitemap = await (await app.request('/sitemap.xml')).text();
  expect(partner.match(/href="mailto:partners@navii\.dev\?subject=Navii%20partnership/g)).toHaveLength(2);
  expect(partner).toContain('>partners@navii.dev ↗</a>');
  expect(page).toContain('href="/r/registry.json"');
  expect(page.match(/data-code-block>/g)).toHaveLength(8);
  const plain = page.replace(/<[^>]*>/g, '');
  expect(plain.match(/size=\{64\} animated/g)).toHaveLength(3);
  expect(plain).toContain('member.avatar');
  expect(plain).toContain('npx shadcn@latest add @navii/avatar');
  expect(plain).toContain(registry.homepage + '/r/{name}.json');
  for (const item of registry.items) {
    expect(plain).toContain('npx shadcn@latest add ' + registry.homepage + '/r/navii-' + item.name + '.json');
  }
  for (const path of ['/integrations','/partners']) {
    expect(sitemap).toContain('https://navii.dev' + path);
    expect(page).toContain('href="' + path + '"');
  }
});
