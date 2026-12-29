import { expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const app = createApp();

it('canonicalizes every non-root sitemap page with a trailing slash', async () => {
  const xml = await (await app.request('/sitemap.xml')).text();
  const paths = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), m => new URL(m[1]).pathname);
  expect(paths).toContain('/integrations');
  for (const path of paths.filter(p => p !== '/')) {
    const response = await app.request(path + '/');
    expect(response.status, path).toBe(308);
    expect(response.headers.get('location'), path).toBe(path);
  }
});

it('keeps the original query and removes repeated trailing slashes in one hop', async () => {
  const query = '?tag=a%2Fb&tag=b+c&empty=';
  for (const method of ['GET', 'HEAD']) {
    for (const path of ['/integrations', '/docs', '/docs/overview', '/blog/v0.23.0', '/gallery']) {
      const response = await app.request(path + '///' + query, { method });
      expect(response.status, path).toBe(308);
      expect(response.headers.get('location')).toBe(path + query);
    }
  }
});

it('leaves matched routes, avatar seeds and the existing fallback alone', async () => {
  for (const path of ['/', '/integrations', '/avatar/team/member/']) {
    expect((await app.request(path)).status, path).toBe(200);
  }
  for (const path of ['/missing/', '//other.example/', '/%2Fother.example/', '/integrations//other/']) {
    const response = await app.fetch(new Request('https://navii.dev' + path));
    expect(response.headers.get('location'), path).toBe('/');
  }
  const post = await app.request('/integrations/', { method: 'POST' });
  expect(post.status).toBe(302);
  expect(post.headers.get('location')).toBe('/');
});

it.each([
  '/api/', '/healthz/', '/random/', '/group/', '/docs/no-such-page/',
  '/blog/not-a-version/', '/blog/v999.999.999/',
])('does not permanently redirect non-page or unknown path %s', async (path) => {
  const response = await app.request(path);
  expect(response.status).toBe(302);
  expect(response.headers.get('location')).toBe('/');
});

it('accepts both patch release paths without adding patch notes to the sitemap', async () => {
  const xml = await (await app.request('/sitemap.xml')).text();
  expect(xml).not.toContain('/blog/v0.33.1<');
  for (const path of ['/blog/v0.33.1', '/blog/0.33.1']) {
    expect((await app.request(path + '/')).headers.get('location')).toBe(path);
    expect((await app.request(path)).status).toBe(200);
  }
});
