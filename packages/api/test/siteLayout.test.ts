import { expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const app = createApp();

it('links directly to the parent without repeating the page heading', async () => {
  const integrations = await (await app.request('/integrations')).text();
  const cards = [...integrations.matchAll(/<a id="([^"]+)" href="(\/[^"]+)">/g)];
  expect(cards.length).toBeGreaterThanOrEqual(12);
  const parents = new Map([
    ['/blog/v0.34.0', '/blog'],
    ['/docs/quickstart', '/docs/overview'],
    ['/docs/job-board', '/docs/guides'],
    ['/ui/agents', '/ui'],
    ['/ui/components/avatar', '/ui'],
  ]);
  for (const [, id, path] of cards) {
    if (!id || !path) throw new Error('Missing integration anchor');
    parents.set(path, '/integrations#' + id);
  }
  for (const [path, parent] of parents) {
    const response = await app.request(path);
    expect(response.status, path).toBe(200);
    const html = await response.text();
    const trail = html.split('<h1>')[0]?.match(/<div class="trail">([\s\S]*?)<\/div>/)?.[1];
    expect(html, path).not.toContain('aria-label="Breadcrumb"');
    expect(trail, path).toContain(`href="${parent}" data-back`);
    expect(trail, path).toMatch(/^<a [^>]+><svg\b[^>]*><path [^>]+\/><\/svg>(Blog|Docs|Avatar guides|Navii UI|Integrations)<\/a>$/);
    expect(html.match(/<a [^>]* data-back/g), path).toHaveLength(1);
  }
});

it('gives each blog entry one version link to its release', async () => {
  const html = await (await app.request('/blog')).text();
  const releases = [...html.matchAll(/<article class="bl-entry" id="(v[^"]+)">([\s\S]*?)<\/article>/g)];
  expect(releases.length).toBeGreaterThan(0);
  for (const [, version, entry] of releases) {
    expect(entry?.match(/href="\/blog\/v[^"]+"/g)).toEqual([`href="/blog/${version}"`]);
    expect(entry).toContain(`href="/blog/${version}">${version}</a>`);
  }
});

it('groups the Packs title and introduction in the standard Docs heading', async () => {
  const html = await (await app.request('/docs/packs')).text();
  expect(html).toMatch(/<header class="page-head">\s*<h1>Packs<\/h1>\s*<p class="lede">/);
});
