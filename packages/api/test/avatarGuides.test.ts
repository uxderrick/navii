import { createAvatar, PROFESSION_IDS } from '@usenavii/core';
import { expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { guides } from '../src/avatarGuides.js';

const app = createApp();
const get = (path: string) => app.request(path);
const slugs = ['job-board', 'team-directory', 'react-chat', 'offline-avatars', 'no-code'];

it('keeps the job guide in the docs and off the landing page', async () => {
  const home = await (await get('/')).text();
  expect(home).not.toContain('href="/docs/job-board"');
  expect(home).not.toContain(`One face, ${PROFESSION_IDS.length} professions`);
  for (const path of ['/docs/professions', '/docs/guides']) {
    expect(await (await get(path)).text()).toContain('href="/docs/job-board"');
  }
  expect((await (await get('/api')).json()).seed.recommended).not.toContain('user.email');
});

it('serves the same five guides to readers and assistants', async () => {
  expect(guides.map(g => g.slug)).toEqual(slugs);
  const sitemap = await (await get('/sitemap.xml')).text();
  const index = await (await get('/llms.txt')).text();
  const combined = await (await get('/llms-full.txt')).text();
  for (const text of [index, combined, await (await get('/docs/job-board')).text()]) {
    expect(text).toContain(`${PROFESSION_IDS.length} professions`);
  }
  for (const g of guides) {
    const path = '/docs/' + g.slug;
    const html = await (await get(path)).text();
    const response = await get(path + '.md');
    expect(response.headers.get('content-type')).toContain('text/markdown');
    const md = await response.text();
    expect(index).toContain(path + '.md');
    expect(sitemap).toContain(path + '</loc>');
    expect(html).toContain('<h1>' + g.heading + '</h1>');
    expect(html).toContain(path + '.md');
    expect(combined).toContain(md);
    for (const step of g.steps) {
      for (const code of step.examples) expect(md).toContain(code);
    }
    expect(md).toContain('Keep emails');
  }
  expect((await get('/docs/unknown.md')).status).toBe(404);
});

it('renders the three job URLs with the same classic identity and the advertised role', async () => {
  const md = await (await get('/docs/job-board.md')).text();
  const urls = md.match(/^https?:\/\/[^\s]+\/avatar\/[^\s]+$/gm) ?? [];
  expect(urls).toHaveLength(3);
  for (const [i, role] of (['chef', 'nurse', 'pilot'] as const).entries()) {
    const url = new URL(urls[i]!);
    const svg = await (await get(url.pathname + url.search)).text();
    expect(svg).toBe(createAvatar('u_7f3a2c', { job: role, professionParts: { classic: true } }));
    expect(svg).toContain(`data-profession="${role}"`);
  }
});
