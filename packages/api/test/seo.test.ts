import { expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const app = createApp();
const site = 'https://navii.dev';

it('serves crawlable HTML with consistent metadata across the public sitemap', async () => {
  const xml = await (await app.request('/sitemap.xml')).text();
  const urls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), m => m[1]!);
  expect(new Set(urls).size).toBe(urls.length);
  const hub = await (await app.request('/resources')).text();
  const guides = urls.filter(url => url.startsWith(site + '/resources/figma/'));
  expect(guides).toHaveLength(17);
  const titles = new Set<string>();
  const previews = new Set<string>();
  for (const url of urls) {
    const path = new URL(url).pathname;
    const response = await app.request(path + '?utm_source=x');
    expect(response.status, path).toBe(200);
    const html = await response.text();
    const head = html.split('</head>')[0]!;
    expect(head.match(/<title>[^<]+<\/title>/g), path).toHaveLength(1);
    expect(head.match(/name="description" content="[^"]+"/g), path).toHaveLength(1);
    expect(head.match(/rel="canonical" href="[^"]+"/g), path).toEqual(['rel="canonical" href="' + url + '"']);
    const preview = head.match(/property="og:image" content="(https:[^"]+)"/)?.[1];
    expect(preview, path).toBeTruthy();
    if (!guides.includes(url)) expect(preview, path).toMatch(/\.png\?v=4$/);
    expect(head, path).toContain(`name="twitter:image" content="${preview}"`);
    const alt = head.match(/property="og:image:alt" content="([^"]+)"/)?.[1];
    expect(alt, path).toBeTruthy();
    expect(head, path).toContain(`name="twitter:image:alt" content="${alt}"`);
    expect(previews.has(preview!), path).toBe(false);
    previews.add(preview!);
    expect(head.includes('noindex'), path).toBe(false);
    expect(html.match(/<h1[ >]/g), path).toHaveLength(1);
    if (!guides.includes(url)) continue;
    titles.add(head.match(/<title>([^<]+)/)![1]!);
    expect(hub.includes('class="kit" href="' + path + '"'), path).toBe(true);
    const link = html.match(/class="open" href="([^"]+)"/)?.[1];
    expect(link?.startsWith('https://www.figma.com/community/file/'), path).toBe(true);
    expect(hub.includes('href="' + link + '"'), path).toBe(false);
    const image = head.match(/property="og:image" content="([^"]+)"/)![1]!;
    expect(hub.includes('src="' + image.slice(site.length) + '"'), path).toBe(true);
    expect(head).toContain('property="og:image:width" content="1440"');
    expect(head).toContain('property="og:image:height" content="810"');
    expect(html).toContain(`src="/resources/${path.split('/').pop()}-desktop.png"`);
    const crumbs = JSON.parse(head.match(/type="application\/ld\+json">(.+?)<\/script>/)![1]!);
    expect(crumbs['@type']).toBe('BreadcrumbList');
    expect(crumbs.itemListElement.map((c: { item: string }) => c.item)).toEqual([site + '/resources', url]);
  }
  expect(titles.size).toBe(guides.length);
  expect((await app.request('/resources/figma/unknown')).status).toBe(404);
}, 30000);

it('shares distinct 1200×630 cards for the galleries and their guides', async () => {
  const images = new Set<string>();
  for (const [path, file] of [
    ['/packs', 'packs'], ['/professions', 'professions'],
    ['/docs/packs', 'packs-guide'], ['/docs/professions', 'professions-guide'],
  ] as const) {
    const head = (await (await app.request(path)).text()).split('</head>')[0]!;
    const url = site + '/og/' + file + '.png?v=4';
    expect(head).toContain(`property="og:image" content="${url}"`);
    expect(head).toContain(`name="twitter:image" content="${url}"`);
    const alt = head.match(/property="og:image:alt" content="([^"]+)"/)?.[1];
    expect(alt).toBeTruthy();
    expect(head).toContain(`name="twitter:image:alt" content="${alt}"`);
    const response = await app.request(url);
    expect(response.headers.get('content-type')).toBe('image/png');
    const png = Buffer.from(await response.arrayBuffer());
    expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    images.add(png.toString('base64'));
  }
  expect(images.size).toBe(4);
  expect((await app.request('/og/unknown.png')).status).toBe(404);
  expect(await (await app.request('/integrations')).text()).toContain(site + '/og/integrations.png');
});

it('renders real social images and rejects unlisted card names', async () => {
  for (const path of ['/og.png', '/og/nextjs.png', '/og/docs-sdk-react-native.png', '/og/blog/v0.34.0.png?v=2']) {
    const response = await app.request(path);
    expect(response.headers.get('content-type'), path).toBe('image/png');
    const png = Buffer.from(await response.arrayBuffer());
    expect([png.readUInt32BE(16), png.readUInt32BE(20)], path).toEqual([1200, 630]);
  }
  for (const path of ['/og/unknown.png', '/og/docs-missing.png', '/og/home.svg', '/og/docs-packs.png']) {
    expect((await app.request(path)).status, path).toBe(404);
  }
}, 30000);

it('gives unlisted demos cards independent of user parameters', async () => {
  for (const name of ['million', 'gallery', 'accra-packs', 'nairobi-packs', 'lagos-packs', 'command-center-packs']) {
    const html = await (await app.request('/' + name + '?prefix=custom')).text();
    expect(html).toContain(`property="og:image" content="${site}/og/${name}.png?v=4"`);
    expect(html).toContain(`name="twitter:image" content="${site}/og/${name}.png?v=4"`);
  }
});

it('keeps old share links working and uses new cards for the three interactive resources', async () => {
  for (const [path, slug] of [
    ['/components/people-picker', 'people-picker'],
    ['/tools/mock-users', 'mock-users'],
    ['/resources/templates/team-directory', 'team-directory'],
  ] as const) {
    const html = await (await app.request(path)).text();
    const url = '/og/' + slug + '.png';
    expect(html).toContain(`property="og:image" content="${site}${url}?v=4"`);
    const preview = await app.request(url);
    expect(preview.status).toBe(200);
    const bytes = new DataView(await preview.arrayBuffer());
    expect([bytes.getUint32(16), bytes.getUint32(20)]).toEqual([1200, 630]);
  }
  const svg = await (await app.request('/og.svg')).text();
  expect(svg).toContain('class="collection-scene"');
  expect(svg.match(/<image /g)).toHaveLength(5);
  expect(svg).toContain('A face for every user.');
});
