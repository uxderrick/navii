import { createAvatar } from '@usenavii/core';
import { Resvg } from '@resvg/resvg-js';
import { expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const app = createApp();
const svg = async (path: string) => {
  const response = await app.request('/avatar/' + path);
  expect(response.status).toBe(200);
  return response.text();
};

it('centers the original mascot and fits a 36px silhouette inside a 48px frame', async () => {
  for (const seed of ['guest', ...['59aeff64', 'f4d32709', '26430e71', '78eb30d3']
    .map(id => id + '-1776-41dc-bdec-03d351c2ae81')]) {
    const original = createAvatar(seed, { size: 160 });
    expect(await svg(seed + '?size=160')).toBe(original);
    const fitted = await svg(seed + '?size=160&fit=mascot');
    expect(fitted).toContain(original.slice(original.indexOf('<g class="body">'), -6));
    expect(fitted).not.toContain('<script');
    const { pixels } = new Resvg(fitted).render();
    let top = 160, bottom = -1;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i]! < 150) continue;
      const y = Math.floor(i / 640);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
    expect(Math.abs(top - 20)).toBeLessThanOrEqual(2);
    expect(Math.abs(bottom - 139)).toBeLessThanOrEqual(2);
  }
});

it('keeps explicit backgrounds, labels, size and unknown modes intact', async () => {
  const url = 'guest?fit=mascot&size=48&background=none&title=A%26B';
  const image = await svg(url);
  expect(image).toBe(await svg(url));
  expect(image).toContain('width="48" height="48"');
  expect(image).toContain('<title>A&amp;B</title>');
  expect(image).not.toContain('r="48"');
  expect(await svg('guest?packs=office&fit=mascot')).toBe(await svg('guest?packs=office'));
  expect(await svg('guest?fit=unknown')).toBe(await svg('guest'));
});

it('separates plain and fitted PNG cache entries', async () => {
  const png = async (query: string) => {
    const response = await app.request('/avatar/guest.png?size=48' + query);
    expect(response.headers.get('content-type')).toBe('image/png');
    return Buffer.from(await response.arrayBuffer());
  };
  const plain = await png('');
  const fitted = await png('&fit=mascot');
  expect(fitted.equals(plain)).toBe(false);
  expect((await png('')).equals(plain)).toBe(true);
  expect((await png('&fit=mascot')).equals(fitted)).toBe(true);
});

it('documents the generator URL used by the Filament provider', async () => {
  const docs = await app.request('/docs/http-api');
  expect(docs.status).toBe(200);
  expect((await docs.text()).replaceAll('&#x26;', '&amp;')).toContain('/avatar/alice?size=160&amp;fit=mascot');
});
