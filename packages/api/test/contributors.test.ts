import { expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';

it('links the directory, refreshes human contributors and keeps the last good list offline', async () => {
  const app = createApp();
  const get = async (path: string) => (await app.request(path)).text();
  const request = vi.spyOn(globalThis, 'fetch')
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(Response.json([
      { login: 'new-member', type: 'User', contributions: 1 },
      { login: 'robot', type: 'Bot', contributions: 3 },
      { login: '"><script>', type: 'User', contributions: 2 },
    ]))
    .mockResolvedValueOnce(new Response(null, { status: 429 }));
  vi.useFakeTimers({ toFake: ['Date'] });
  try {
    expect(await get('/')).toContain('href="/docs/contributors"');
    expect(await get('/sitemap.xml')).toContain('/docs/contributors');
    const page = await get('/docs/contributors');
    expect(page).toContain('<h5>Community</h5>');
    expect(page).toContain('href="/docs/contributors" aria-current="page"');
    expect(page).toContain('Founder &amp; maintainer');
    expect(page).toContain('https://github.com/uxderrick/navii/blob/main/CONTRIBUTING.md');
    expect(page).toContain('https://github.com/uxderrick/navii/issues');
    for (const login of ['uxderrick', 'mhaadiabu', '404khai']) {
      expect(page).toContain('href="https://github.com/' + login + '"');
      expect(page).toContain('src="https://github.com/' + login + '.png?size=192"');
      expect(page).toContain('aria-label="Show Navii mascot for @' + login + '"');
      expect(page).toContain('/avatar/' + login + '.svg');
    }
    vi.setSystemTime(Date.now() + 61_000);
    const updated = await get('/docs/contributors');
    expect(updated).toContain('/avatar/new-member.svg');
    expect(updated).toContain('>1 commit<');
    expect(updated.match(/class="contributor"/g)).toHaveLength(1);
    await get('/docs/contributors');
    expect(request).toHaveBeenCalledTimes(2);
    vi.setSystemTime(Date.now() + 3_601_000);
    expect(await get('/docs/contributors')).toContain('/avatar/new-member.svg');
    expect(request).toHaveBeenCalledTimes(3);
  } finally {
    vi.useRealTimers();
    request.mockRestore();
  }
});
