import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { numbersSection } from '../src/numbers.js';
import { avatarCount, collect } from '../../../deploy/refresh-numbers.mjs';

const day = 86_400_000;
const end = Date.UTC(2026, 11, 29);
const updated = end + 4_000_000;
const sample = { scope: 'lifetime-v1', updated, end, npmEnd: end - day, avatarUntil: updated - 60000,
  avatars: 802084, downloads: 30074, stars: 27 };

function source(last = '2026-12-27') {
  return vi.fn(async (url: string) => {
    if (url === 'https://api.github.com/repos/uxderrick/navii') return { stargazers_count: 27 };
    const [period, name] = url.split('/downloads/point/')[1]!.split('/@usenavii/');
    const [start, finish] = period === 'last-day' ? [last, last] : period!.split(':');
    return { package: '@usenavii/' + name, start, end: finish, downloads: 2 };
  });
}

describe('homepage numbers', () => {
  it('renders lifetime counters after sponsors and exposes only public fields', async () => {
    const now = Date.now();
    const today = Math.floor(now / day) * day;
    const app = createApp({ numbers: () => ({ ...sample, updated: now, avatarUntil: now - 60000,
      end: today, npmEnd: today - day, privateField: 'internal' }) });
    const html = await (await app.request('/')).text();
    expect(html).toMatch(/<h3>In Figma<\/h3>.*<h2>Documentation.*id="sponsors".*Navii in numbers.*802,084.*30,074.*>27<.*class="home-finish"/s);
    const section = numbersSection(sample, updated);
    expect(section).toContain('Since May 23, 2026');
    expect(section).toContain('Across 8 packages');
    expect(section).not.toContain('30 days');
    expect(section).not.toContain('Current total');
    expect(section.match(/<svg [^>]*aria-hidden="true"/g)).toHaveLength(3);
    expect(section).toContain('GitHub stars');
    const body = await (await app.request('/numbers.json')).json();
    expect(Object.keys(body)).toEqual(['updated', 'metrics']);
    expect(body.metrics.map((row: unknown[]) => row[1])).toEqual([802084, 30074, 27]);
    expect(JSON.stringify(body)).not.toContain('internal');
  });

  it('hides rolling, expired, future and malformed snapshots', () => {
    expect(numbersSection(sample, updated + day - 1)).toContain('Avatars served');
    expect(numbersSection(sample, updated + day)).toBe('');
    expect(numbersSection(sample, updated - 1)).toBe('');
    for (const value of [undefined, null, {}, { ...sample, scope: undefined }, { ...sample, end: end - 1 },
      { ...sample, stars: -1 }, { ...sample, downloads: '<script>' }, { ...sample, avatars: 1.1 }]) {
      expect(numbersSection(value, updated)).toBe('');
    }
  });

  it('starts each package at publication and discards old rolling totals', async () => {
    const get = source();
    const query = vi.fn(() => sample.avatars);
    expect(await collect(updated, get, query, { ...sample, scope: undefined })).toEqual({ ...sample, downloads: 16 });
    expect(query).toHaveBeenCalledWith(updated - 60000, undefined);
    expect(get.mock.calls.slice(2).map(([url]) => url.split('/point/')[1])).toEqual([
      '2026-05-22:2026-12-27/@usenavii/core', '2026-05-22:2026-12-27/@usenavii/react',
      '2026-07-24:2026-12-27/@usenavii/react-native', '2026-07-24:2026-12-27/@usenavii/vue',
      '2026-07-24:2026-12-27/@usenavii/svelte', '2026-10-22:2026-12-27/@usenavii/angular',
      '2026-10-22:2026-12-27/@usenavii/solid', '2026-10-22:2026-12-27/@usenavii/astro',
    ]);
  });

  it('adds only newly published days and new successful requests', async () => {
    const get = source('2026-12-28');
    const run = vi.fn((_cmd: string, _args: string[], _opts: { input: string }) => '43');
    const next = await collect(updated + 1800000, get,
      (until: number, prior: unknown) => avatarCount(until, prior, run), sample);
    expect(next.avatars).toBe(802127);
    expect(next.downloads).toBe(30090);
    expect(get.mock.calls.slice(2).every(([url]) => url.includes('2026-12-28:2026-12-28'))).toBe(true);
    const sql = run.mock.calls[0]![2].input;
    expect(sql).toContain("e.created_at >= '2026-12-29T01:05:40.000Z'");
    expect(sql).toContain("e.created_at < '2026-12-29T01:35:40.000Z'");
    expect(sql).toContain('navii-api.uxderrick.com');
    expect(avatarCount(next.avatarUntil, next, run)).toBe(next.avatars);
    expect(run).toHaveBeenCalledTimes(1);
    expect(await collect(next.updated, get, () => next.avatars, next)).toEqual(next);
  });

  it('rejects incomplete or malformed upstream counts', async () => {
    await expect(collect(updated, source('2026-12-25'))).rejects.toThrow('Invalid npm window');
    await expect(collect(updated, async () => ({ stargazers_count: null }))).rejects.toThrow('Invalid count');
    expect(() => avatarCount(updated, undefined, () => '')).toThrow('Incomplete avatar history');
  });
});
