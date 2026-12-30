import { expect, it } from 'vitest';
import { PROFESSION_IDS, selectAvatar } from '@usenavii/core';
import { createApp } from '../src/app.js';
import { serialize, shuffleSeed, users } from '../demos/mockData.js';

it('links Resources to the generator and serves its searchable custom picker', async () => {
  const app = createApp();
  const page = await app.request('/tools/mock-users');
  expect(page.status).toBe(200);
  const html = await page.text();
  expect(html).toContain('/playgrounds/mockUsers.js');
  expect(html).toContain('role="combobox"');
  expect(html).not.toContain('<select');
  expect((await app.request('/tools/mock-users/')).status).toBe(308);
  expect(await (await app.request('/sitemap.xml')).text()).toContain('/tools/mock-users</loc>');
  expect((await app.request('/playgrounds/mockUsers.js')).status).toBe(200);
  expect((await app.request('/playgrounds/mockUsers.css')).status).toBe(404);
  expect(await (await app.request('/resources')).text()).toContain('href="/tools/mock-users"');
});

it('generates distinct fictional identities and preserves them across edits', () => {
  const all = users(4294967295, 100);
  expect(new Set(all.map(row => row.email)).size).toBe(100);
  expect(new Set(all.map(row => row.id)).size).toBe(100);
  expect(all.every(row => row.email.endsWith('@example.com'))).toBe(true);
  expect(users(4294967295, 5)).toEqual(all.slice(0, 5));
  expect(users(4294967295, 5, ['doctor']).map(row => row.id)).toEqual(all.slice(0, 5).map(row => row.id));
  for (const invalid of [4, 101, NaN, 7.5]) expect(() => users(1, invalid)).toThrow(RangeError);
});

it('matches every profession to the intended Navii outfit', () => {
  for (const job of PROFESSION_IDS) {
    const [row] = users(0, 5, [job]);
    const url = new URL(row!.avatar);
    expect(url.origin + url.pathname).toBe('https://navii.dev/avatar/' + row!.id);
    expect(selectAvatar(row!.id, { job: url.searchParams.get('job')! }).profession).toBe(job);
  }
});

it('exports the selected dataset and escapes CSV delimiters', () => {
  const data = users(5, 100);
  expect(JSON.parse(serialize(data, 'json'))).toEqual(data);
  expect(serialize(data, 'react')).toContain(serialize(data, 'json'));
  data[0]!.name = 'Last, "First"';
  const csv = serialize(data, 'csv').split('\r\n');
  expect(csv).toHaveLength(101);
  expect(csv[0]).toBe('id,name,email,job,avatar');
  expect(csv[1]).toContain('"Last, ""First"""');
});

it('redraws incomplete seed cycles and repeated palettes instead of favoring the next color', () => {
  const draws = [0xffffffff, 1, 13, 9];
  expect(shuffleSeed(1, () => draws.shift()!)).toBe(9);
  expect(draws).toHaveLength(0);
  expect(shuffleSeed(undefined, () => 0)).toBe(0);
  const initial = [0xffffffff, 42];
  expect(shuffleSeed(undefined, () => initial.shift()!)).toBe(42);
});

it('changes every palette on shuffle, including repeated random draws and a locked job', () => {
  for (const next of [1, 13, 48, 4294967295]) {
    const before = users(1, 100, ['doctor']);
    const draws = [next, 9];
    const after = users(shuffleSeed(1, () => draws.shift()!), 100, ['doctor']);
    for (const [i, row] of after.entries()) {
      const params = new URL(row.avatar).searchParams;
      expect(params.get('job')).toBe('doctor');
      expect(params.get('palette')).not.toBe(new URL(before[i]!.avatar).searchParams.get('palette'));
    }
    expect(new Set(after.map(u => new URL(u.avatar).searchParams.get('eyes'))).size).toBeGreaterThan(1);
  }
});
