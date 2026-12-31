import { expect, it, vi } from 'vitest';
import { runInNewContext } from 'node:vm';
import { siteLogo, uiLogo } from '../src/uiLogo.js';
import { createApp } from '../src/app.js';
import { metrics } from '../src/resourceAnalytics.js';
import { uiDocs } from '../src/uiDocs.js';
import { cards, entries, index, paths, redirects } from '../src/uiIndex.js';
import { currentView, readView, viewPath } from '../demos/ui/navigation.js';

const app = createApp();
const body = async (path: string) => (await app.request(path)).text();

it('serves a unique indexable document and share image for each library entry', async () => {
  const sitemap = await body('/sitemap.xml');
  expect(entries.size).toBe(60);
  expect(cards.size).toBe(63);
  expect(Object.keys(uiDocs)).toHaveLength(60);
  for (const [file, path] of cards) {
    const html = await body(path);
    expect(sitemap).toContain('<loc>https://navii.dev' + path + '</loc>');
    expect(html).toContain('rel="canonical" href="https://navii.dev' + path + '"');
    expect(html).toContain('property="og:image" content="https://navii.dev/ui/og/' + file + '?v=4"');
    if (!entries.has(path)) continue;
    const key = path.slice(4);
    expect(uiDocs[key]!.props.length).toBeGreaterThan(0);
    expect(html).toContain('class="ui-reference"');
    const title = key.startsWith('templates/') ? 'API reference' : 'Props';
    expect(html).toMatch(new RegExp('</pre>\\s*<h3>' + title + '</h3>'));
    expect(html).toContain('function Example()');
  }
  for (const file of ['ui.png', 'ui-components-assign-share.png', 'ui-templates-project-board.png']) {
    const image = await app.request('/ui/og/' + file);
    expect(image.headers.get('content-type')).toBe('image/png');
    const buffer = Buffer.from(await image.arrayBuffer());
    expect([buffer.readUInt32BE(16),buffer.readUInt32BE(20)]).toEqual([1200,630]);
  }
  expect((await app.request('/ui/og/unknown.png')).status).toBe(404);
  expect((await app.request('/ui/components/unknown')).status).toBe(404);
});

it('preserves old links, page collisions, tabs and variants', () => {
  for (const path of ['/ui/components/people-picker?tab=code', '/ui/templates/project-board']) {
    expect(viewPath(currentView(new URL(path + '#top', 'https://navii.dev')))).toBe(path);
  }
  expect(Object.keys(redirects)).toHaveLength(61);
  for (const [key, path] of Object.entries(redirects)) {
    expect(viewPath(readView('#' + key + '?tab=code'))).toBe(path + '?tab=code');
  }
  expect(viewPath(readView('#avatar-group?variant=compact&tab=install'))).toBe('/ui/components/avatar-group?variant=compact&tab=install');
});

it('links to machine-readable instructions and 204 working registry URLs', async () => {
  expect(await body('/llms.txt')).toContain('/ui/llms.txt');
  expect(await body('/ui/llms.txt')).toContain('/ui/registry.json');
  expect(await body('/ui/SKILL.md')).toContain('name: navii-ui');
  expect(await body('/ui/agents')).toContain('.agents/skills/navii-ui');
  expect(await body('/ui/getting-started')).toContain('navii-people-picker-multiple');
  expect(await (await app.request('/ui/registry.json')).json()).toEqual(index);
  const urls = new Set(index.flatMap(item => item.variants.flatMap(variant => [variant.registry, variant.animated])));
  expect(urls.size).toBe(204);
  for (const url of urls) expect((await app.request(new URL(url).pathname)).status).toBe(200);
  expect(await body('/playgrounds/ui-sources.json')).toContain('PeoplePicker.tsx');
});

it('counts only successful registry GETs without identifying users', async () => {
  const onUiDownload = vi.fn();
  const api = createApp({onUiDownload});
  const path = '/r/ui/navii-avatar-round.json?token=private';
  await api.request(path);
  await api.request(path, {method:'HEAD'});
  await api.request(path, {headers:{DNT:'1'}});
  await api.request(path, {headers:{'Sec-GPC':'1'}});
  await api.request('/r/ui/navii-missing.json');
  expect(onUiDownload.mock.calls).toEqual([['navii-avatar-round.json']]);
});

it('restricts UI analytics to public paths and known actions, honoring privacy signals', () => {
  const script = metrics(paths).replace(/^<script[^>]+>|<\/script>$/g,'');
  for (const [host,privacy] of [['https://navii.dev',false],['https://preview.example',false],['https://navii.dev',true]] as const) {
    const track = vi.fn();
    const element = {dataset:{}, onload:()=>{}};
    const document = Object.assign(new EventTarget(), {
      querySelectorAll:()=>[], createElement:()=>element, head:{append:vi.fn()}, title:'Navii UI',
    });
    runInNewContext(script, { document, URL, URLSearchParams, navigator:{globalPrivacyControl:privacy},
      location:new URL('/ui/components/avatar?q=private#private',host), window:{umami:{track}} });
    element.onload();
    for (const detail of ['preview','copy-command','private']) document.dispatchEvent(new CustomEvent('navii:ui',{detail}));
    expect(track.mock.calls.map(([event])=>event.name)).toEqual(privacy || host.includes('preview') ? [] : [undefined,'ui_preview','ui_copy-command']);
    expect(JSON.stringify(track.mock.calls)).not.toContain('private');
  }
});

it('links the Navii UI mark to the homepage and keeps the main site brand separate', async () => {
  for (const path of ['/ui', '/ui/agents', '/ui/getting-started', '/ui/components/avatar', '/ui/templates/team-management']) {
    const html = await body(path);
    const nav = html.split('<nav class="top"')[1]!.split('</nav>')[0]!;
    expect(nav).toContain(`<a class="brand" href="/">${uiLogo}</a>`);
    expect(html.split(uiLogo)).toHaveLength(2);
  }
  for (const path of ['/', '/resources', '/builder', '/docs/quickstart', '/blog']) {
    const site = await body(path);
    expect(site, path).toContain(`<a class="brand" href="/">${siteLogo}</a>`);
    if (path === '/') {
      const showcase = site.split('id="home-ui"')[1]!.split('</section>')[0]!;
      expect(showcase.split(uiLogo)).toHaveLength(2);
      expect(site.replace(showcase, '')).not.toContain(uiLogo);
    } else {
      expect(site, path).not.toContain(uiLogo);
    }
  }
  expect(siteLogo).toContain('aria-label="Navii"');
  expect(siteLogo).not.toContain('rotate(-7');
  expect(uiLogo).toContain('rotate(-7');
  expect(await body('/million')).toContain(siteLogo);
  const icon = await body('/favicon.svg');
  expect(icon).toContain('fill="#ffac36"');
  expect(icon).not.toContain('rotate(-7');
  const touch = await app.request('/apple-touch-icon.png');
  expect(touch.headers.get('content-type')).toBe('image/png');
  expect(new DataView(await touch.arrayBuffer()).getUint32(16)).toBe(180);
});

it('serves the rotating landing preview and keeps agent navigation on its own page', async () => {
  const home = await body('/ui');
  expect(home).toContain('id="ui-demo"');
  expect(home).not.toContain('class="nav-builder"');
  expect(home).toContain('src="/playgrounds/uiHome.js"');
  expect(home).not.toContain('src="/playgrounds/ui.js"');
  const script = await app.request('/playgrounds/uiHome.js');
  expect(script.headers.get('content-type')).toContain('javascript');
  const demo = await script.text();
  expect(home).toContain('aria-label="Page previews"');
  expect(home.split('<div class="playground">')[1]!.split('</header>')[0]).not.toContain('<a ');
  expect(demo).toContain('Search conversations');
  for (const feature of ['Pause page previews', 'Play page previews', 'Search tasks', 'np-team', 'visibilitychange']) {
    expect(demo).toContain(feature);
  }
  for (const removed of ['Try a page', 'Open full page', 'np-directory']) {
    expect(demo).not.toContain(removed);
  }
  expect(home).not.toContain('class="ui-brand"');
  expect(home).toContain('<h1>Join the <span class="crew"');
  expect(home).toContain(' Navii.<br><span class="ship">Ship faster.</span>');
  const heading = home.match(/<h1>.*?<\/h1>/s)?.[0];
  const footer = home.match(/<footer\b.*?<\/footer>/s)?.[0];
  expect(heading?.match(/<picture>/g)).toHaveLength(3);
  expect(footer?.match(/<picture>/g)).toHaveLength(1);
  expect(footer).toContain('/navii-harbour.webp');
  expect(home).toContain('class="agents"');
  expect(home).toContain('href="/ui/getting-started">Get started</a>');
  expect(home).toContain('prefers-reduced-motion:no-preference');
  expect(home).toContain('href="/playgrounds/uiHome.css"');
  const styles = await body('/playgrounds/uiHome.css');
  expect(styles).toMatch(/#ui-demo :is\(\.demo-page,\s*\.np-inbox-contacts,\s*\.np-inbox-log\)\s*\{\s*overflow:\s*clip/);
  expect(styles).toContain('Changa One');
  expect(styles).toContain('SIL OPEN FONT LICENSE');
  const libraryStyles = await body('/playgrounds/ui.css');
  expect(libraryStyles).toContain('Changa One');
  expect(libraryStyles).toContain('SIL OPEN FONT LICENSE');
  for (const path of ['/ui/components/people-picker', '/ui/templates/project-board', '/ui/getting-started', '/ui/agents']) {
    const html = await body(path);
    expect(html).toContain('class="ui-action" href="/ui"');
    expect(html).not.toContain('src="/playgrounds/uiHome.js"');
    expect(html).not.toContain('class="nav-builder"');
    expect(html).toContain('popovertarget="nav-menu"');
  }
  expect(home).toContain('href="/ui/agents"');
  const agents = await body('/ui/agents');
  const prompt = agents.split('Full library prompt')[1]!.split('</code>')[0]!;
  expect(prompt).toContain('/ui/registry.json');
  expect(prompt).toContain('all components and page templates');
  expect(prompt).toContain('attach the JSON');
  expect(prompt).not.toContain('/r/ui/');
  expect(agents).not.toContain('Team workspace');
});

it('features six distinct components and six page templates with their own documentation links', async () => {
  const home = await body('/ui');
  for (const [section, group] of [['components', 'components'], ['pages', 'templates']] as const) {
    const grid = home.split('aria-labelledby="ui-' + section + '"')[1]!.split('</section>')[0]!;
    const tiles = [...grid.matchAll(/<a class="tile" href="([^"]+)">[\s\S]*?<h3>([^<]+)/g)];
    expect(tiles).toHaveLength(6);
    expect(new Set(tiles.map(tile => tile[1])).size).toBe(6);
    for (const [, href, title] of tiles) {
      expect(href).toMatch(new RegExp('^/ui/' + group + '/'));
      expect(entries.get(href!)?.name).toBe(title);
      expect((await app.request(href!)).status).toBe(200);
    }
  }
});

it('keeps one back action and puts both browse cards after the setup example', async () => {
  for (const path of ['/ui/getting-started', '/ui/agents', '/ui/components/avatar', '/ui/templates/team-management']) {
    const html = await body(path);
    const nav = html.split('<div class="trail">')[1]!.split('</div>')[0]!;
    expect(nav.match(/<a /g)).toHaveLength(1);
    expect(nav).toContain('href="/ui"');
    expect(nav).toMatch(/^<a [^>]+><svg\b[^>]*><path [^>]+\/><\/svg>Navii UI<\/a>$/);
    if (html.includes('id="library"')) {
      const header = html.split('<main id="library">')[1]!.split('</header>')[0]!;
      expect(header).toContain('<h1>Components <span>&amp; pages</span></h1>');
      expect(header.match(/<a /g)).toHaveLength(1);
    }
    if (path !== '/ui/getting-started') {
      expect(html).not.toContain('class="ui-browse-cards"');
      continue;
    }
    const cards = html.split('3. Render the example')[1]!.split('4. Explore Navii UI')[1]!.split('License and feedback')[0]!;
    expect(cards).toContain('href="/ui/components/avatar"');
    expect(cards).toContain('href="/ui/templates/team-management"');
  }
});
