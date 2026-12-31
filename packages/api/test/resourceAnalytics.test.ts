import { runInNewContext } from 'node:vm';
import { expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { copyScript } from '../src/codeBlock.js';
import { resourceAnalytics } from '../src/resourceAnalytics.js';

const paths = ['/resources/templates/team-directory', '/resources/figma/people-components', '/resources', '/tools/mock-users', '/components/people-picker', '/builder'];
const code = resourceAnalytics.replace('<script id="resource-metrics">', '').replace('</script>', '');
const app = createApp();

function simulate(path: string, settings: Record<string, unknown> = {}, host = 'https://navii.dev',
  referrer = 'https://www.linkedin.com/in/private?email=secret') {
  const location = new URL(path, host);
  const track = vi.fn();
  const append = vi.fn();
  const tracker = { dataset: {}, onload: () => {} };
  const link = Object.assign(new EventTarget(), { dataset: { resource: 'people-components' } });
  const source = Object.assign(new EventTarget(), { dataset: { resource: 'directory-source' } });
  if (location.pathname === '/resources/templates/team-directory') link.dataset.resource = 'directory-demo';
  const document = Object.assign(new EventTarget(), {
    title: 'Navii', referrer,
    head: { append }, createElement: () => tracker,
    querySelectorAll(selector: string) {
      if (location.pathname === '/resources/templates/team-directory') {
        return selector === 'main a[data-resource]' ? [link, source] : [link];
      }
      return selector === (path.startsWith('/resources/figma/') ? 'main a.open[data-resource]' : 'main a[data-resource]') ? [link] : [];
    },
  });
  runInNewContext(code, {
    window: { umami: { track } }, document, location, URL, URLSearchParams, navigator: settings,
  });
  function emit(name: string, detail: string) {
    document.dispatchEvent(new CustomEvent('navii:' + name, { detail }));
  }
  return { track, append, tracker, link, source, emit, document };
}

it.each(paths)('serves one guarded tracker on %s with a single sanitized view', async path => {
  const html = await (await app.request(path)).text();
  expect(html).toContain(resourceAnalytics);
  expect(html.match(/analytics\.uxderrick\.com\/script\.js/g)).toHaveLength(1);
  const { track, append, tracker } = simulate(path + '?q=secret&utm_source=x&utm_medium=organic_social&utm_campaign=navii_resources&utm_content=secret#private');
  expect(append).toHaveBeenCalledOnce();
  expect(tracker.dataset).toMatchObject({ autoTrack: 'false', websiteId: '9adc73e7-ce4c-454c-bd2c-663eca5c9abe' });
  tracker.onload();
  expect(track.mock.calls).toEqual([[{
    website: '9adc73e7-ce4c-454c-bd2c-663eca5c9abe', hostname: 'navii.dev', title: 'Navii',
    referrer: 'https://linkedin.com',
    url: 'https://navii.dev' + path + '?utm_source=x&utm_medium=organic_social&utm_campaign=navii_resources',
  }]]);
});

it.each([
  ['devto', 'dev.to', 'dev.to'],
  ['reddit', 'old.reddit.com', 'reddit.com'],
  ['hackernews', 'news.ycombinator.com', 'news.ycombinator.com'],
])('keeps %s attribution on the view and both export events', (source, host, domain) => {
  const path = '/tools/mock-users?utm_source=' + source + '&utm_medium=referral&utm_campaign=navii_resources&utm_content=mock_users';
  const { track, tracker, emit } = simulate(path + '&q=secret#private', {}, undefined, 'https://' + host + '/private?user=secret');
  emit('mock_copy', 'json');
  tracker.onload();
  emit('mock_download', 'csv');
  expect(track.mock.calls.map(([event]) => event.name)).toEqual([undefined, 'mock_copy', 'mock_download']);
  for (const [event] of track.mock.calls) {
    expect(event.url).toBe('https://navii.dev' + path);
    expect(event.referrer).toBe('https://' + domain);
  }
  expect(JSON.stringify(track.mock.calls)).not.toMatch(/secret|private/);
});

it.each([
  ['', '?utm_source=devto', '', '?utm_source=devto'],
  ['https://www.reddit.com/r/example', '', 'https://reddit.com', ''],
  ['https://news.ycombinator.com.evil.example', '?utm_source=unknown', '', ''],
  ['https://notdev.to', '?utm_source=devto.example', '', ''],
  ['https://ycombinator.com', '', '', ''],
  ['http://reddit.com', '', '', ''],
])('checks referrer %s independently of campaign %s', (referrer, query, origin, expected) => {
  const { track, tracker } = simulate('/tools/mock-users' + query, {}, undefined, referrer);
  tracker.onload();
  expect(track.mock.calls[0]?.[0]).toMatchObject({
    referrer: origin, url: 'https://navii.dev/tools/mock-users' + expected,
  });
});

it('excludes nonproduction pages, privacy opt-outs and unrelated routes', () => {
  expect(simulate('/resources', {}, 'http://localhost:8888').append).not.toHaveBeenCalled();
  expect(simulate('/resources', { doNotTrack: '1' }).append).not.toHaveBeenCalled();
  expect(simulate('/builder', { globalPrivacyControl: true }).append).not.toHaveBeenCalled();
  expect(simulate('/other').append).not.toHaveBeenCalled();
});

it('counts resource links, including middle clicks, without cancelling navigation or duplicating page views', async () => {
  const html = await (await app.request('/resources')).text();
  const ids = Array.from(html.matchAll(/data-resource="([a-z-]+)"/g), m => m[1]);
  expect(new Set(ids).size).toBe(20);
  expect(ids).toEqual(expect.arrayContaining(['navii-ui', 'corporate']));
  expect(ids).toContain('team-directory');
  const detail = await (await app.request('/resources/templates/team-directory')).text();
  expect([...detail.matchAll(/data-resource="([a-z-]+)"/g)].map(m => m[1])).toEqual(['directory-demo', 'directory-source']);
  const { link, track, tracker } = simulate('/resources?type=components');
  expect(link.dispatchEvent(new Event('click', { cancelable: true }))).toBe(true);
  expect(track).not.toHaveBeenCalled();
  tracker.onload();
  for (const button of [1, 2]) link.dispatchEvent(Object.assign(new Event('auxclick'), { button }));
  expect(track).toHaveBeenCalledTimes(3);
  expect(track.mock.calls.slice(1).map(([p]) => [p.name, p.data.item])).toEqual([
    ['resource_click', 'people-components'], ['resource_click', 'people-components'],
  ]);
});

it.each([
  ['/components/people-picker', 'picker_copy', 'Example.tsx'],
  ['/tools/mock-users', 'mock_copy', 'csv'],
  ['/tools/mock-users', 'mock_download', 'react'],
  ['/builder', 'builder_copy', 'url'],
] as const)('accepts only known values on %s for %s', (path, name, value) => {
  const { emit, track, tracker } = simulate(path);
  tracker.onload();
  emit(name, 'private@example.com');
  emit('other', value);
  emit(name, value);
  expect(track).toHaveBeenCalledTimes(2);
  expect(track.mock.calls[1]![0]).toMatchObject({ name, data: { item: value } });
  track.mockRejectedValueOnce(Error('blocked'));
  emit(name, value);
  track.mockImplementationOnce(() => { throw Error('blocked'); });
  emit(name, value);
});

it('tracks the builder tab only after a successful clipboard write', async () => {
  const { document, track, tracker } = simulate('/builder?seed=secret');
  tracker.onload();
  let copy!: () => Promise<void>;
  const button = { addEventListener: (_: string, listener: typeof copy) => { copy = listener; }, querySelector: () => ({}) };
  const block = { querySelector: (selector: string) => {
    if (selector === '.copy-icon') return button;
    if (selector.includes('data-tab')) return { dataset: { tab: 'react' } };
    if (selector === 'pre') return { textContent: 'secret' };
    return null;
  } };
  const writeText = vi.fn().mockRejectedValueOnce(Error('denied')).mockResolvedValueOnce(undefined);
  runInNewContext(copyScript, {
    document: { querySelectorAll: () => [block], dispatchEvent: document.dispatchEvent.bind(document) },
    navigator: { clipboard: { writeText } }, CustomEvent, clearTimeout, setTimeout: vi.fn(),
  });
  await copy();
  expect(track).toHaveBeenCalledOnce();
  await copy();
  expect(track.mock.calls[1]![0]).toMatchObject({ name: 'builder_copy', data: { item: 'react' } });
  expect(JSON.stringify(track.mock.calls)).not.toContain('secret');
});

it('records the Figma guide CTA without sending the query', () => {
  const path = '/resources/figma/people-components';
  const { link, track, tracker } = simulate(path + '?q=secret');
  tracker.onload();
  link.dispatchEvent(new Event('click'));
  expect(track.mock.calls[1]?.[0]).toMatchObject({
    name: 'resource_click', data: { item: 'people-components' }, url: 'https://navii.dev' + path,
  });
});

it('counts the directory demo and repository as separate destinations', () => {
  const { link, source, track, tracker } = simulate('/resources/templates/team-directory');
  tracker.onload();
  link.dispatchEvent(new Event('click'));
  source.dispatchEvent(new Event('click'));
  expect(track.mock.calls.slice(1).map(([p]) => p.data.item)).toEqual(['directory-demo', 'directory-source']);
});
