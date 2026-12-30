import { expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { filterPeople, togglePerson, type Selection } from '../demos/people-picker/PeoplePicker.js';
import { users } from '../demos/people-picker/sample.js';

vi.mock('@/components/ui/avatar', () => ({}));

it('links the public picker from Resources and the sitemap and restricts the bundle to JS and CSS', async () => {
  const app = createApp();
  const page = await app.request('/components/people-picker');
  expect(page.status).toBe(200);
  const html = await page.text();
  expect(html).not.toContain('noindex');
  expect(html).toContain('<link rel="canonical" href="https://navii.dev/components/people-picker">');
  expect(await (await app.request('/sitemap.xml')).text()).toContain('<loc>https://navii.dev/components/people-picker</loc>');
  const resources = await (await app.request('/resources')).text();
  const card = resources.split('href="/components/people-picker"')[1]?.split('</a>')[0];
  expect(card).toContain('<h2>People Picker</h2>');
  expect(card).toContain('data-keywords="react component');
  for (const ext of ['js', 'css']) {
    const url = '/playgrounds/peoplePicker.' + ext;
    expect(html).toContain(url);
    const asset = await app.request(url);
    expect(asset.status).toBe(200);
    expect(await asset.text()).toContain('pp-field');
  }
  expect((await app.request('/playgrounds/peoplePicker.tsx')).status).toBe(404);
});

it('distinguishes identities and searches across fields without case or word order constraints', () => {
  const matches = filterPeople(users, ' Alex  KIM ');
  expect(matches.map(u => u.email)).toEqual(['alex.kim@example.com', 'alex.design@example.com']);
  expect(filterPeople(users, 'engineering alex')).toEqual([matches[0]]);
  expect(filterPeople(users, '@Alex.design')).toEqual([matches[1]]);
  expect(filterPeople(users, 'unknown')).toEqual([]);
  expect(filterPeople(users, '')).toEqual(users);
});

it('replaces single values and removes only the matching ID while keeping other roles', () => {
  const [first, second] = filterPeople(users, 'Alex Kim');
  if (!first || !second) throw Error('duplicate fixtures missing');
  const editor: Selection = { ...first, role: 'Editor' };
  expect(togglePerson([editor], second, 'single')).toEqual([second]);
  expect(togglePerson([editor], first, 'single')).toEqual([]);
  for (const variant of ['multiple','mention','permissions','stack'] as const) {
    const both = togglePerson([editor], second, variant);
    expect(both).toEqual([editor,second]);
    expect(togglePerson(both, second, variant)).toEqual([editor]);
  }
});
