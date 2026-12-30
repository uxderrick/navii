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
  expect(html).toContain('Build a team directory with 50 profession avatars');
  expect(html).not.toContain('figma.com/community/file/');
  expect(html).not.toContain('Open in Figma');
  expect(html).not.toContain('class="details"');
  const destinations = {
    'avatar-components': 'https://www.figma.com/community/file/1719911706263707620/navii-avatar-components',
    'people-components': 'https://www.figma.com/community/file/1720019647368250510/navii-people-components',
    'collaboration-components': 'https://www.figma.com/community/file/1720032207991892140/navii-collaboration-components',
    'team-user-management': 'https://www.figma.com/community/file/1720032523506036911/navii-team-user-management',
    'project-management': 'https://www.figma.com/community/file/1720032686426302640/navii-project-management',
    'people': 'https://www.figma.com/community/file/1719825594195339087/navii-people-kit-50-profession-avatars',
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
    const action = guide.split('class="open"')[1]!.split('</a>')[0]!;
    expect(action).toContain('<svg aria-hidden="true"');
    expect(action).toContain('Open in Figma');
    expect(action).not.toContain('↗');
  }
  expect(html).not.toContain('figma.com/design/');
  expect((await (await app.request('/')).text()).match(/href="\/resources"/g)).toHaveLength(3);
  expect(await (await app.request('/sitemap.xml')).text()).toContain('<loc>https://navii.dev/resources</loc>');
});

it('keeps resource cards to a preview, heading and action links', async () => {
  const html = await (await app.request('/resources')).text();
  const grid = html.split('<section class="kits"')[1]?.split('</section>')[0] ?? '';
  const cards = grid.split(/<(?:a|article) class="kit[ "]/).slice(1);
  expect(cards).toHaveLength(18);
  for (const card of cards) {
    expect(card).toContain('<img ');
    expect(card).toMatch(/<h2>[^<]+<\/h2>\s*<(?:span>|div class="template-links">)/);
    expect(card).not.toMatch(/<(?:p|small)\b/);
  }
});

it('serves the full-size PNG previews and rejects unknown files', async () => {
  const html = await (await app.request('/resources')).text();
  const original = [
    'avatar-components', 'people-components', 'collaboration-components', 'team-user-management',
    'project-management',
  ];
  const redesigned = [
    'people', 'healthcare', 'education', 'fintech', 'ecommerce', 'tech',
    'creatives', 'home-services', 'real-estate', 'travel',
  ];
  for (const file of [...original, ...redesigned]) {
    const url = `/resources/${file}.png` + (redesigned.includes(file) ? '?v=2' : '');
    expect(html).toContain(`src="${url}"`);
    const response = await app.request(url);
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/png');
    const bytes = new DataView(await response.arrayBuffer());
    expect([bytes.getUint32(16), bytes.getUint32(20)]).toEqual([1920, 1080]);
  }
  const credit = '<a href="https://www.boardui.com/">BoardUI</a>';
  expect(html).toContain(credit);
  const layouts = 'Light and dark desktop layouts · 3 mobile screens';
  expect(html.split(layouts)).toHaveLength(11);
  for (const file of redesigned) {
    const guide = await (await app.request('/resources/figma/' + file)).text();
    expect(guide).toContain(credit);
    expect(guide).toContain(layouts);
    expect(guide).toContain(file === 'people' ? '50 profession avatars' : '24 avatars');
    expect(guide).toContain(`src="/resources/${file}.png?v=2"`);
  }
  expect((await app.request('/resources/unknown.png')).status).toBe(404);
});

it('offers the Team Directory template with its demo, source and real preview', async () => {
  const html = await (await app.request('/resources')).text();
  const card = html.split('<article class="kit template"')[1]?.split('</article>')[0];
  expect(card).toContain('Team Directory Template');
  expect(card).toContain('href="https://navii-team-directory.vercel.app/"');
  expect(card).toContain('href="https://github.com/uxderrick/navii-team-directory"');
  expect(card).toContain('src="/resources/team-directory.png"');
  expect(card).not.toContain('Open in Figma');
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
  expect(cards).toHaveLength(18);
  expect(new Set(cards.map(card => card[2])).size).toBe(18);
  expect(titles('components')).toEqual(['People Picker', 'Avatar Components', 'People Components', 'Collaboration Components']);
  expect(titles('tools')).toEqual(['Mock User Generator']);
  expect(titles('templates')).toEqual(['Team & User Management', 'Project Management', 'Team Directory Template']);
  expect(titles('figma')).toHaveLength(15);
  expect(titles('figma')).toEqual(expect.arrayContaining([
    'Avatar Components', 'People Components', 'Collaboration Components', 'Team & User Management', 'Project Management',
  ]));
});
