import { expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const app = createApp();

it('links the published kits to their guides before Community, with search and reuse terms', async () => {
  const response = await app.request('/resources');
  expect(response.status).toBe(200);
  const html = await response.text();
  expect(html).toContain('<link rel="canonical" href="https://navii.dev/resources">');
  expect(html).toContain('type="search" aria-label="Search resources"');
  expect(html).toContain('https://creativecommons.org/licenses/by/4.0/');
  expect(html).toContain('Derrick Tsorme');
  expect(html).toContain('Build a team directory with 56 profession avatars');
  expect(html).not.toContain('figma.com/community/file/');
  expect(html).not.toContain('Open in Figma');
  expect(html).not.toContain('class="details"');
  const destinations = {
    'navii-ui': 'https://www.figma.com/community/file/1720473094811332651',
    'avatar-components': 'https://www.figma.com/community/file/1719911706263707620/navii-avatar-components',
    'people-components': 'https://www.figma.com/community/file/1720019647368250510/navii-people-components',
    'collaboration-components': 'https://www.figma.com/community/file/1720032207991892140/navii-collaboration-components',
    'team-user-management': 'https://www.figma.com/community/file/1720032523506036911/navii-team-user-management',
    'project-management': 'https://www.figma.com/community/file/1720032686426302640/navii-project-management',
    'people': 'https://www.figma.com/community/file/1719825594195339087/navii-people-kit-50-profession-avatars',
    'corporate': 'https://www.figma.com/community/file/1720471673970579494',
    'healthcare': 'https://www.figma.com/community/file/1719832059313671009/navii-healthcare-avatar-kit',
    'education': 'https://www.figma.com/community/file/1719841311796624254/navii-education-avatar-kit',
    'fintech': 'https://www.figma.com/community/file/1719852883953439643/navii-fintech-avatar-kit',
    'ecommerce': 'https://www.figma.com/community/file/1719871824688598968/navii-e-commerce-avatar-kit',
    'tech': 'https://www.figma.com/community/file/1719872242799717305/navii-tech-startups-avatar-kit',
    'creatives': 'https://www.figma.com/community/file/1719872378511172538/navii-creatives-freelancers-avatar-kit',
    'home-services': 'https://www.figma.com/community/file/1719872525856896955/navii-home-services-avatar-kit',
    'real-estate': 'https://www.figma.com/community/file/1719872663300172732/navii-real-estate-avatar-kit',
    'travel': 'https://www.figma.com/community/file/1719872925104249790/navii-travel-transport-avatar-kit',
  };
  const guides = Array.from(html.matchAll(/class="kit" href="\/resources\/figma\/([^"]+)"/g), m => m[1]);
  expect(guides).toEqual(Object.keys(destinations));
  for (const [slug, url] of Object.entries(destinations)) {
    const guide = await (await app.request('/resources/figma/' + slug)).text();
    expect(guide).toContain(`class="open" href="${url}" data-resource="${slug}"`);
    expect(guide).toContain('Desktop and mobile layouts · Interactive prototype');
    for (const size of ['desktop', 'mobile']) {
      const path = `/resources/${slug}-${size}.png`;
      expect(guide).toContain(path);
      const image = await app.request(path);
      expect(image.status).toBe(200);
      const bytes = new DataView(await image.arrayBuffer());
      expect(bytes.getUint32(16)).toBe(size === 'mobile' ? 390 : 1360);
      expect(bytes.getUint32(20)).toBeGreaterThanOrEqual(960);
      if (size === 'desktop') {
        const tag = guide.match(/<img [^>]*-desktop\.png"[^>]*>/)?.[0];
        expect(tag, slug).toContain(`width="${bytes.getUint32(16)}" height="${bytes.getUint32(20)}"`);
      }
    }
    const action = guide.split('class="open"')[1]!.split('</a>')[0]!;
    expect(action).toContain('<svg aria-hidden="true"');
    expect(action).toContain('Open in Figma');
    expect(action).not.toContain('↗');
  }
  expect(html).not.toContain('figma.com/design/');
  expect((await (await app.request('/')).text()).match(/href="\/resources"/g)).toHaveLength(3);
  expect(await (await app.request('/sitemap.xml')).text()).toContain('<loc>https://navii.dev/resources</loc>');
});

it('gives every card a single local destination and keeps actions on detail pages', async () => {
  const html = await (await app.request('/resources')).text();
  const grid = html.split('<section class="kits"')[1]?.split('</section>')[0] ?? '';
  const cards = grid.match(/<a class="kit" [^>]*>[\s\S]*?<\/a>/g) ?? [];
  expect(cards).toHaveLength(20);
  for (const card of cards) {
    expect(card).toContain('<img ');
    expect(card).toMatch(/<h2>[^<]+<\/h2>\s*<\/a>$/);
    expect(card).not.toMatch(/<(?:p|small)\b/);
  }
  expect(grid).not.toContain('href="https://');
  expect(grid.match(/<a /g)).toHaveLength(20);
});

it('serves the full-size PNG previews and rejects unknown files', async () => {
  const html = await (await app.request('/resources')).text();
  const libraries = [
    'navii-ui',
    'avatar-components', 'people-components', 'collaboration-components', 'team-user-management',
    'project-management',
  ];
  const avatarKits = [
    'people', 'healthcare', 'education', 'fintech', 'ecommerce', 'tech',
    'creatives', 'home-services', 'real-estate', 'travel',
  ];
  for (const file of [...libraries, ...avatarKits, 'corporate']) {
    const url = `/resources/${file}.png?v=3`;
    expect(html).toContain(`src="${url}"`);
    const response = await app.request(url);
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/png');
    const bytes = new DataView(await response.arrayBuffer());
    expect([bytes.getUint32(16), bytes.getUint32(20)]).toEqual([1440, 810]);
  }
  const credit = '<a href="https://www.boardui.com/">BoardUI</a>';
  expect(html).toContain(credit);
  expect(html).not.toContain('3 mobile screens');
  for (const file of avatarKits) {
    const guide = await (await app.request('/resources/figma/' + file)).text();
    expect(guide).toContain(credit);
    expect(guide).toContain(file === 'people' ? '56 profession avatars' : '24 avatars');
    expect(guide).toContain(`src="/resources/${file}-desktop.png"`);
  }
  expect((await app.request('/resources/unknown.png')).status).toBe(404);
});

it('offers the Team Directory template with its demo, source and real preview', async () => {
  const html = await (await app.request('/resources')).text();
  const path = '/resources/templates/team-directory';
  const card = html.split(`<a class="kit" href="${path}"`)[1]?.split('</a>')[0];
  expect(card).toContain('Team Directory Template');
  expect(card).toContain('src="/resources/team-directory.png"');
  const response = await app.request(path);
  expect(response.status).toBe(200);
  const detail = await response.text();
  expect(detail).toContain('<h1>Team Directory Template</h1>');
  expect(detail).toContain('href="https://navii-team-directory.vercel.app/"');
  expect(detail).toContain('href="https://github.com/uxderrick/navii-team-directory"');
  expect(detail).toContain('src="/resources/team-directory.png"');
  expect(detail).not.toContain('Open in Figma');
  expect(detail).toContain('property="og:image:width" content="1200"');
  expect(detail).toContain('property="og:image:height" content="630"');
  expect(await (await app.request('/sitemap.xml')).text()).toContain(`<loc>https://navii.dev${path}</loc>`);
  const preview = await app.request('/resources/team-directory.png');
  expect(preview.status).toBe(200);
  expect(preview.headers.get('content-type')).toBe('image/png');
  const bytes = new DataView(await preview.arrayBuffer());
  expect([bytes.getUint32(16), bytes.getUint32(20)]).toEqual([1440, 920]);
});

it('links each category and indexes shared libraries and templates once in the full catalog', async () => {
  const response = await app.request('/resources?type=components');
  expect(response.status).toBe(200);
  const html = await response.text();
  const categories = ['all', 'tools', 'components', 'figma', 'templates'];
  for (const type of categories) {
    const url = type === 'all' ? '/resources' : '/resources?type=' + type;
    expect(html).toContain(`href="${url}" data-type="${type}"`);
  }
  const cards = [...html.matchAll(/data-types="([^"]+)"[^>]*>[\s\S]*?<h2>([^<]+)<\/h2>/g)];
  const titles = (type: string) => cards.filter(([, types]) => types?.split(' ').includes(type)).map(m => m[2]);
  expect(cards).toHaveLength(20);
  expect(new Set(cards.map(card => card[2])).size).toBe(20);
  expect(titles('components')).toEqual(['People Picker', 'Navii UI • People Design System', 'Avatar Components', 'People Components', 'Collaboration Components']);
  expect(titles('tools')).toEqual(['Mock User Generator']);
  expect(titles('templates')).toEqual(['Team & User Management', 'Project Management', 'Team Directory Template']);
  expect(titles('figma')).toHaveLength(17);
  expect(titles('figma')).toEqual(expect.arrayContaining([
    'Avatar Components', 'People Components', 'Collaboration Components', 'Team & User Management', 'Project Management',
  ]));
});

it('gives every local resource one return link without repeating its title', async () => {
  const index = await (await app.request('/resources')).text();
  const cards = [...index.matchAll(/<a class="kit" href="(\/[^"]+)"[^>]*>[\s\S]*?<h2>([^<]+)<\/h2>/g)];
  expect(cards.map(match => match[1])).toEqual(expect.arrayContaining([
    '/tools/mock-users', '/components/people-picker', '/resources/figma/avatar-components',
  ]));
  for (const [, path, label] of cards) {
    if (!path || !label) throw new Error('Missing resource destination or title');
    const page = await (await app.request(path)).text();
    const trail = page.split('<h1>')[0]?.match(/<div class="trail">([\s\S]*?)<\/div>/)?.[1];
    expect(trail, path).toContain('href="/resources" data-back');
    expect(trail, path).toMatch(/^<a [^>]+><svg\b[^>]*><path [^>]+\/><\/svg>Resources<\/a>$/);
    const title = label.replaceAll('&amp;', '&');
    expect(page.replaceAll('&amp;', '&').match(/<h1>[^<]+<\/h1>/g), path).toEqual([`<h1>${title}</h1>`]);
  }
});
