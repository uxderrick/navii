import { expect, it } from 'vitest';
import { BUILT_IN_PACKS, PROFESSION_IDS, createAvatar } from '@usenavii/core';
import { createApp } from '../src/app.js';
import { avatar, face } from '../demos/studioAvatar.js';
import { snippets } from './snippets.js';

const app = createApp();
const page = async (path: string) => {
  const response = await app.request(path);
  expect(response.status, path).toBe(200);
  return response.text();
};

it('links the full galleries and pack reference from site navigation and sitemap', async () => {
  const sitemap = await page('/sitemap.xml');
  const home = await page('/');
  for (const path of ['/packs', '/professions', '/docs/packs']) {
    expect(sitemap).toContain('https://navii.dev' + path + '</loc>');
    const html = await page(path);
    expect(html).toContain('id="explore-menu" popover');
    for (const target of ['/packs', '/professions']) {
      expect(html.split('<footer')[1]).toContain(`href="${target}"`);
      expect(home).toContain(`data-gallery href="${target}"`);
    }
  }
  expect((await page('/packs')).match(/<article data-id=/g)).toHaveLength(BUILT_IN_PACKS.length);
  expect((await page('/professions')).match(/<article data-id=/g)).toHaveLength(PROFESSION_IDS.length);
});

it('replaces the hero link row with two galleries of editable avatar examples', async () => {
  const home = await page('/');
  expect(home).not.toContain('browse-links');
  expect(home.split('</header>')[0]).not.toContain('data-gallery');
  for (const [id, route, count] of [['pack', 'packs', 5], ['job', 'professions', 6]] as const) {
    const section = home.split(`id="${id}-gallery"`)[1]!.split('</article>')[0]!;
    expect(section).toContain(`data-gallery href="/${route}"`);
    const links = [...section.matchAll(/href="\/builder#(packs|professions)\/([^?]+)\?seed=([^"]+)"/g)];
    expect(links).toHaveLength(count);
    for (const [, target, item, seed] of links) {
      expect(target).toBe(route);
      if (id === 'pack') {
        expect(seed).toBe('Nora');
        expect(section).toContain(`data-pack="${item}"`);
      }
      expect(id === 'pack' ? BUILT_IN_PACKS.map(p => p.id) : PROFESSION_IDS).toContain(item);
      expect(section).toContain(`/avatar/${seed}.svg?${id === 'pack' ? 'packs' : 'job'}=${item}&amp;`);
    }
  }
});

it('keeps all documented pack examples and Studio exports consistent with the API', async () => {
  const docs = await page('/docs/packs');
  expect(snippets(docs).join('\n')).toContain('packs: [\'office-bright\']');
  const gallery = await page('/packs');
  const seed = 'A%20 / 猫';
  for (const {id} of BUILT_IN_PACKS) {
    expect(docs).toContain('/builder#packs/' + id);
    expect(gallery).toContain('/builder#packs/' + id);
    for (const packMood of ['auto', 'happy']) {
      const preview = avatar({ ...face(seed), pack: id, size: 320, background: 'auto', packMood });
      if (packMood === 'auto') expect(preview.svg).toBe(createAvatar(seed, { packs: [id], size: 320 }));
      expect(await page(preview.path)).toBe(preview.svg);
    }
  }
});

it('opens every role with the same classic identity shown in the gallery', async () => {
  const gallery = await page('/professions');
  for (const job of PROFESSION_IDS) {
    expect(gallery).toContain('/builder#professions/' + job);
    const preview = avatar({ ...face('Aria'), job, size: 320, background: 'auto' });
    expect(gallery).toContain(encodeURIComponent(preview.svg));
    expect(await page(preview.path)).toBe(preview.svg);
  }
});

it.each(['packs', 'professions'])('offers one direct docs action on %s without generator controls', async route => {
  const main = (await page('/' + route)).split('<main ')[1]!.split('</main>')[0]!;
  expect(main.match(/class="read-docs"/g)).toHaveLength(1);
  const action = main.split('<a class="read-docs"')[1]!.split('</a>')[0]!;
  expect(action).toContain(`href="/docs/${route}"`);
  expect(action).toMatch(/<svg aria-hidden="true"[^>]*>[\s\S]*<\/svg>Read docs$/);
  expect(main).not.toMatch(/Randomize|id="seed"|Browse packs|Browse professions|Read the docs/);
  expect(main.includes('type="search"')).toBe(route === 'professions');
  expect(main.includes('aria-label="Industry"')).toBe(route === 'professions');
});
