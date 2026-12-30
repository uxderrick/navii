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
  expect(guides).toHaveLength(15);
  const titles = new Set<string>();
  for (const url of urls) {
    const path = new URL(url).pathname;
    const response = await app.request(path + '?utm_source=x');
    expect(response.status, path).toBe(200);
    const html = await response.text();
    const head = html.split('</head>')[0]!;
    expect(head.match(/<title>[^<]+<\/title>/g), path).toHaveLength(1);
    expect(head.match(/name="description" content="[^"]+"/g), path).toHaveLength(1);
    expect(head.match(/rel="canonical" href="[^"]+"/g), path).toEqual(['rel="canonical" href="' + url + '"']);
    expect(head.includes('property="og:image"'), path).toBe(true);
    expect(head.includes('noindex'), path).toBe(false);
    expect(html.match(/<h1[ >]/g), path).toHaveLength(1);
    if (!guides.includes(url)) continue;
    titles.add(head.match(/<title>([^<]+)/)![1]!);
    expect(hub.includes('class="details" href="' + path + '"'), path).toBe(true);
    const link = html.match(/class="open" href="([^"]+)"/)?.[1];
    expect(link?.startsWith('https://www.figma.com/community/file/'), path).toBe(true);
    expect(hub.includes('href="' + link + '"'), path).toBe(true);
    const image = head.match(/property="og:image" content="([^"]+)"/)![1]!;
    expect(html.includes('src="' + image.slice(site.length) + '"'), path).toBe(true);
    const crumbs = JSON.parse(head.match(/type="application\/ld\+json">(.+?)<\/script>/)![1]!);
    expect(crumbs['@type']).toBe('BreadcrumbList');
    expect(crumbs.itemListElement.map((c: { item: string }) => c.item)).toEqual([site + '/resources', url]);
  }
  expect(titles.size).toBe(guides.length);
  expect((await app.request('/resources/figma/unknown')).status).toBe(404);
}, 30000);
