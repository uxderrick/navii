import { BUILT_IN_PACKS, createAvatar } from '@usenavii/core';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { docSlugs } from '../src/docs.js';

const app = createApp();
const POLAR_ORG = '00000000-0000-0000-0000-000000000001';
const POLAR_BENEFIT = '00000000-0000-0000-0000-000000000002';

async function get(path: string): Promise<Response> {
  return app.fetch(new Request(`http://test${path}`));
}

async function getWithHeaders(path: string, headers: Record<string, string>): Promise<Response> {
  return app.fetch(new Request(`http://test${path}`, { headers }));
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('api', () => {
  it('GET / returns landing HTML', async () => {
    const res = await get('/');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/html');
    const body = await res.text();
    expect(body).toContain('<title>Navii');
  });

  it('GET / landing omits Pro from navigation and keeps Blog in the footer', async () => {
    const res = await get('/');
    expect(res.status).toBe(200);
    const body = await res.text();
    expect(body).not.toContain('href="/docs/pro"');
    expect(body).not.toContain('href="/pro"');
    expect(body).toContain('<a href="/blog">blog</a>');
    expect(body).not.toContain('<a href="/blog">blog</a>\n      <a href="https://github.com/uxderrick/navii">github</a>');
  });

  it('shows the 22 profession samples and links the usage guide', async () => {
    const home = await (await get('/')).text();
    expect(home).not.toContain('id="job-form"');
    expect(home.match(/class="tile"/g)).toHaveLength(24);
    for (const path of ['builder#professions/chef', 'accra-packs', 'lagos-packs', 'nairobi-packs', 'command-center-packs']) {
      expect(home).toContain(`class="tile" href="/${path}"`);
    }
    const builder = await (await get('/builder')).text();
    expect(builder.match(/data-job="/g)).toHaveLength(22);
    expect(builder).toContain('href="/docs/professions"');
    expect(builder).toContain('id="btn-random"');
    const guide = await (await get('/docs/professions')).text();
    expect(guide).toContain('ICU Nurse');
    expect(guide).toContain('PROFESSION_IDS');
    expect(guide).toContain('All packs are free');
    expect(guide).toContain('href="/builder#professions"');
    expect(guide.match(/class="role-preview"/g)).toHaveLength(22);
    expect(await (await get('/blog/v0.30.0')).text()).toContain('Professions');
  });

  it('renders the same custom profession as the SDK without a license', async () => {
    const path = '/avatar/demo.svg?job=ICU%20Nurse&body=pear&eyes=star&mouth=flat&accessory=glasses&palette=mint&mood=happy&background=ring&animated=1&size=192';
    expect(await (await get(path)).text()).toBe(createAvatar('demo', {
      job: 'ICU Nurse', size: 192, animated: true, paletteId: 'mint', mood: 'happy', background: 'ring',
      professionParts: { body: 'pear', eyes: 'star', mouth: 'flat', accessory: 'glasses' },
    }));
    const invalid = await get('/avatar/demo.svg?job=nurse&body=constructor&eyes=unknown');
    expect(await invalid.text()).toBe(createAvatar('demo', { job: 'nurse' }));
    expect(await (await get('/avatar/demo.svg?body=tall')).text()).toBe(createAvatar('demo'));
  });

  it('matches demo titles without returning artwork, credentials or user input', async () => {
    const match = (body: string) => app.request('/professions/match', { method: 'POST', body });
    expect(await (await match('Regional Customer Care Officer')).json()).toEqual({ profession: 'customer-support' });
    expect(await (await match('ICU Nurse')).json()).toEqual({ profession: 'nurse' });
    expect(await (await match('<script>alert(1)</script>')).json()).toEqual({ profession: null });
    expect((await match('  ')).status).toBe(400);
    expect((await match('a'.repeat(121))).status).toBe(400);
    expect((await match('a'.repeat(1025))).status).toBe(413);
  });

  it('GET /api returns JSON metadata', async () => {
    const res = await get('/api');
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({
      name: 'navii',
      compatibility: {
        freeApi: expect.stringContaining('documented endpoints'),
        proFeatures: expect.stringContaining('free'),
      },
    });
  });

  it('GET /command-center-packs renders gallery and product use-case tabs', async () => {
    const res = await get('/command-center-packs?count=12&size=72');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/html');
    const body = await res.text();
    expect(body).toContain('data-tab-target="gallery"');
    expect(body).toContain('data-tab-target="use-cases"');
    expect(body).toContain('id="gallery-panel"');
    expect(body).toContain('id="use-cases-panel"');
    expect(body).toContain('Workspace switcher');
    expect(body).toContain('Team seats');
    expect(body).toContain('Project cards');
    expect(body).toContain('Integration list');
    expect(body).toContain('Activity feed');
    expect(body).toContain('Customer table');
  });

  it('GET /figma redirects to the Figma community plugin', async () => {
    const res = await get('/figma');
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe(
      'https://www.figma.com/community/plugin/1640037999835658823',
    );
  });

  it('retires purchase links even with a checkout token configured', async () => {
    const configured = createApp({ polarAccessToken: 'test' });
    const network = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Unexpected purchase'));
    for (const path of ['/pro', '/docs/pro', '/checkout?products=old']) {
      const res = await configured.request(path);
      expect(res.status).toBe(302);
      expect(res.headers.get('location')).toBe('/builder');
    }
    expect(network).not.toHaveBeenCalled();
    expect(docSlugs()).not.toContain('pro');
    const guide = await (await get('/docs/professions')).text();
    expect(guide).toContain('professionParts');
    expect(guide).not.toContain('Bearer');
    expect(guide).toContain('class="shiki');
  });

  it('GET /docs/quickstart renders all static code blocks with Shiki', async () => {
    const res = await get('/docs/quickstart');
    expect(res.status).toBe(200);
    const body = await res.text();
    expect(body).toContain('class="shiki');
    expect(body).not.toContain('<pre class="code"><code>');
  });

  it('GET /docs/* does not render legacy static code blocks', async () => {
    for (const slug of docSlugs()) {
      const res = await get(`/docs/${slug}`);
      expect(res.status).toBe(200);
      const body = await res.text();
      expect(body).not.toContain('<pre class="code"><code>');
    }
  });

  it('documents every framework package', async () => {
    const pages = [
      ['sdk-react-native', '@usenavii/react-native', 'react-native-svg'],
      ['sdk-vue', '@usenavii/vue', 'Vue 3'],
      ['sdk-svelte', '@usenavii/svelte', 'Svelte 5'],
      ['sdk-flutter', 'usenavii', 'flutter_svg'],
    ] as const;

    for (const [slug, packageName, peer] of pages) {
      const res = await get(`/docs/${slug}`);
      expect(res.status).toBe(200);
      const body = await res.text();
      expect(body).toContain(packageName);
      expect(body).toContain(peer);
    }
  });

  it('documents self-contained framework adapters', async () => {
    const recipes = await (await get('/docs/recipes')).text();
    expect(recipes).toContain('@usenavii/react-native');

    const react = await (await get('/docs/sdk-react')).text();
    expect(react).toContain('inline SVG');
    expect(react).toContain('The SVG adapter is bundled for compatibility');
    expect(react).toContain('@mhaadi/svg</code> installs automatically');
  });

  it('publishes detailed v0.28.1 compatibility guidance', async () => {
    const res = await get('/blog/v0.28.1');
    expect(res.status).toBe(200);
    const body = await res.text();
    expect(body).toContain('Node ESM');
    expect(body).toContain('SSR');
    expect(body).toContain('Metro 0.76');
    expect(body).toContain('No component API changes');
  });

  it('GET /avatar/:seed returns SVG', async () => {
    const res = await get('/avatar/alice');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('image/svg+xml');
    const body = await res.text();
    expect(body.startsWith('<svg')).toBe(true);
  });

  it('renders every pack and legacy Pro request without contacting billing', async () => {
    const network = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Unexpected billing request'));
    const configured = createApp({ polarOrganizationId: POLAR_ORG, polarBenefitId: POLAR_BENEFIT });
    for (const pack of BUILT_IN_PACKS) {
      const res = await configured.request('/avatar/demo.svg?packs=' + pack.id);
      expect(res.status).toBe(200);
      expect(await res.text()).toBe(createAvatar('demo', { packs: [pack.id] }));
    }
    for (const flag of ['1','true']) {
      const res = await configured.request('/avatar/demo.svg?pro=' + flag, { headers: { authorization: 'Bearer expired' } });
      expect(await res.text()).toBe(createAvatar('demo'));
    }
    const existing = await configured.request('/avatar/demo.svg?job=chef&body=pear', { headers: { authorization: 'Bearer existing' } });
    expect(await existing.text()).toBe(createAvatar('demo', { job: 'chef', professionParts: { body: 'pear' } }));
    expect((await configured.request('/avatar/demo.png?packs=office,mono')).status).toBe(200);
    expect((await configured.request('/avatar/demo.png?job=nurse&packs=office')).status).toBe(200);
    expect(network).not.toHaveBeenCalled();
  });

  it('caches each pack order independently when palettes differ', async () => {
    const png = async (server: typeof app, packs: string) => {
      const res = await server.request('/avatar/ordered.png?packs=' + packs);
      expect(res.headers.get('content-type')).toBe('image/png');
      return Buffer.from(await res.arrayBuffer());
    };
    const first = await png(app, 'neon,mono');
    const reversed = await png(createApp(), 'mono,neon');
    expect(reversed.equals(first)).toBe(false);
    expect((await png(app, 'mono,neon')).equals(reversed)).toBe(true);
    expect((await png(app, 'neon,mono')).equals(first)).toBe(true);
  });

  it('keeps professions and their custom parts separate in the public PNG cache', async () => {
    const request = (path: string) => get('/avatar/' + path);
    const svg = await request('alice.svg?job=Senior%20Frontend%20Engineer');
    expect(await svg.text()).toContain('data-profession="developer"');
    const png = async (job: string) => {
      const response = await request('alice.png?job=' + job);
      expect(response.headers.get('content-type')).toBe('image/png');
      return new Uint8Array(await response.arrayBuffer());
    };
    const chef = await png('chef');
    for (const change of ['body=tall', 'eyes=star', 'mouth=flat', 'accessory=glasses']) {
      expect(await png('chef&' + change)).not.toEqual(chef);
    }
    const custom = await request('alice.svg?job=chef&body=wisp&eyes=star&mouth=grin&accessory=none');
    expect(await custom.text()).toBe(createAvatar('alice', { job: 'chef',
      professionParts: { body: 'wisp', eyes: 'star', mouth: 'grin', accessory: 'none' },
    }));
    expect(await png('nurse')).not.toEqual(chef);
    expect(await png('chef')).toEqual(chef);
  });

  it('GET /avatar/:seed without pro query remains anonymous', async () => {
    const res = await get('/avatar/alice');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('image/svg+xml');
  });

  it('sets x-navii-warning when seed looks like an email', async () => {
    const res = await get('/avatar/' + encodeURIComponent('user@example.com'));
    expect(res.status).toBe(200);
    expect(res.headers.get('x-navii-warning')).toContain('plaintext-email-seed');
  });

  it('omits x-navii-warning for hashed seeds', async () => {
    const res = await get(
      '/avatar/973dfe463ec85785f5f95af5ba3906eedb2d931c24e69824a89ea65dba4e813b',
    );
    expect(res.status).toBe(200);
    expect(res.headers.get('x-navii-warning')).toBeNull();
  });

  it('strips .svg extension from seed', async () => {
    const a = await (await get('/avatar/alice')).text();
    const b = await (await get('/avatar/alice.svg')).text();
    expect(a).toBe(b);
  });

  it('respects size param within bounds', async () => {
    const res = await get('/avatar/alice?size=256');
    const body = await res.text();
    expect(body).toContain('width="256"');
  });

  it('clamps oversized size', async () => {
    const res = await get('/avatar/alice?size=99999');
    const body = await res.text();
    expect(body).toContain('width="1024"');
  });

  it('honors palette query', async () => {
    const a = await (await get('/avatar/x?palette=mint')).text();
    const b = await (await get('/avatar/x?palette=rose')).text();
    expect(a).not.toBe(b);
  });

  it('is byte-identical for same seed + params', async () => {
    const a = await (await get('/avatar/alice?size=64')).text();
    const b = await (await get('/avatar/alice?size=64')).text();
    expect(a).toBe(b);
  });

  it('GET /avatar/:seed.png returns PNG bytes', async () => {
    const res = await get('/avatar/alice.png?size=64');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/png');
    const buf = new Uint8Array(await res.arrayBuffer());
    // PNG magic: 89 50 4E 47 0D 0A 1A 0A
    expect(buf[0]).toBe(0x89);
    expect(buf[1]).toBe(0x50);
    expect(buf[2]).toBe(0x4e);
    expect(buf[3]).toBe(0x47);
  });

  it('PNG ignores animated flag', async () => {
    // animated would only affect SVG; PNG must still raster successfully
    const res = await get('/avatar/alice.png?animated=1');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/png');
  });

  it('GET /healthz returns ok', async () => {
    const res = await get('/healthz');
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ ok: true });
  });

  it('GET /group returns composed SVG', async () => {
    const res = await get('/group?seeds=alice,bob,carol&size=48');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('image/svg+xml');
    const body = await res.text();
    expect(body.startsWith('<svg')).toBe(true);
    expect(body.match(/<svg\b[^>]*\bx="/g)?.length).toBe(3);
  });

  it('GET /group requires seeds', async () => {
    const res = await get('/group');
    expect(res.status).toBe(400);
  });

  it('GET /group honors max + emits +N tile', async () => {
    const res = await get('/group?seeds=a,b,c,d,e,f&size=32&max=3');
    const body = await res.text();
    expect(body).toContain('+4');
  });

  it('GET /group escapes custom SVG color params', async () => {
    const ring = encodeURIComponent('#fff" stroke-width="99');
    const tileBg = encodeURIComponent('#000" opacity="0');
    const res = await get(`/group?seeds=a,b,c&max=2&ring=${ring}&tileBg=${tileBg}`);
    const body = await res.text();
    expect(body).toContain('stroke="#fff&quot; stroke-width=&quot;99"');
    expect(body).toContain('fill="#000&quot; opacity=&quot;0"');
    expect(body).not.toContain('stroke="#fff" stroke-width="99"');
    expect(body).not.toContain('fill="#000" opacity="0"');
  });

  it('GET /avatar escapes tileBg before rendering SVG', async () => {
    const tileBg = encodeURIComponent('#fff" onload="alert(1)');
    const res = await get(`/avatar/alice?tileBg=${tileBg}`);
    const body = await res.text();
    expect(body).toContain('fill="#fff&quot; onload=&quot;alert(1)"');
    expect(body).not.toContain('fill="#fff" onload="alert(1)"');
  });

  it('GET /group caps seeds at 50', async () => {
    const many = Array.from({ length: 80 }, (_, i) => `u${i}`).join(',');
    const res = await get(`/group?seeds=${many}&size=24&max=50`);
    expect(res.status).toBe(200);
  });

  it('GET /random returns SVG inline with no-store + x-navii-seed', async () => {
    const res = await get('/random?size=128&palette=mint');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('image/svg+xml');
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('access-control-allow-origin')).toBe('*');
    const seedHeader = res.headers.get('x-navii-seed') ?? '';
    expect(seedHeader.length).toBeGreaterThan(0);
    const body = await res.text();
    expect(body.startsWith('<svg')).toBe(true);
    expect(body).toContain('width="128"');
  });

  it('GET /random picks a fresh seed AND fresh SVG bytes each request', async () => {
    const seeds = new Set<string>();
    const bodies = new Set<string>();
    for (let i = 0; i < 5; i++) {
      const res = await get('/random');
      seeds.add(res.headers.get('x-navii-seed') ?? '');
      bodies.add(await res.text());
    }
    expect(seeds.size).toBe(5);
    expect(bodies.size).toBe(5);
  });

  it('GET /random.png returns PNG bytes inline', async () => {
    const res = await get('/random.png?size=128');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/png');
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect((res.headers.get('x-navii-seed') ?? '').length).toBeGreaterThan(0);
    const buf = new Uint8Array(await res.arrayBuffer());
    expect(buf.length).toBeGreaterThan(100);
    // PNG signature
    expect(buf[0]).toBe(0x89);
    expect(buf[1]).toBe(0x50);
  });
});

describe('rate limit', () => {
  it('emits 429 after max requests in window', async () => {
    const limited = createApp({
      rateLimit: { windowMs: 60_000, max: 3 },
      trustProxy: true,
    });
    const send = () =>
      limited.fetch(
        new Request('http://test/avatar/alice', { headers: { 'x-forwarded-for': '1.2.3.4' } }),
      );
    expect((await send()).status).toBe(200);
    expect((await send()).status).toBe(200);
    expect((await send()).status).toBe(200);
    const blocked = await send();
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get('retry-after')).toBeTruthy();
    expect(blocked.headers.get('x-ratelimit-limit')).toBe('3');
  });

  it('isolates buckets per IP', async () => {
    const limited = createApp({
      rateLimit: { windowMs: 60_000, max: 1 },
      trustProxy: true,
    });
    const a = await limited.fetch(
      new Request('http://test/avatar/a', { headers: { 'x-forwarded-for': '1.1.1.1' } }),
    );
    const b = await limited.fetch(
      new Request('http://test/avatar/b', { headers: { 'x-forwarded-for': '2.2.2.2' } }),
    );
    expect(a.status).toBe(200);
    expect(b.status).toBe(200);
  });
});

describe('png cache', () => {
  it('serves repeat PNG requests from cache (smoke)', async () => {
    const cached = createApp({ cache: { max: 16 } });
    const url = 'http://test/avatar/zzz.png?size=64';
    const a = await (await cached.fetch(new Request(url))).arrayBuffer();
    const b = await (await cached.fetch(new Request(url))).arrayBuffer();
    expect(a.byteLength).toBe(b.byteLength);
  });
});
