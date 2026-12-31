import { readFileSync } from 'node:fs';
import { BUILT_IN_PACKS, createAvatar, PROFESSION_IDS, selectAvatar } from '@usenavii/core';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { examples, exampleTemplates, fillTemplate } from '../src/landingTemplates.js';
import { toolAvatar, toolOptions, toolSnippet } from '../src/toolAvatar.js';
import { docSlugs } from '../src/docs.js';
import { snippets } from './snippets.js';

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
  it('loads the harbour lazily and keeps each responsive image within its transfer budget', async () => {
    for (const path of ['/', '/ui']) {
      const html = await (await get(path)).text();
      const footer = html.match(/<footer[^>]*>([\s\S]*?)<\/footer>/)?.[1] ?? '';
      expect(footer).toMatch(/<img[^>]+src="\/navii-harbour.webp"[^>]+loading="lazy"/);
      expect(footer).toContain('srcset="/navii-harbour-mobile.webp"');
      expect(footer).toContain('srcset="/navii-harbour-tablet.webp"');
    }
    for (const [path, limit] of [
      ['/navii-coast-760.webp', 35000],
      ['/navii-coast-1440.webp', 75000],
      ['/navii-bay-760.webp', 55000],
      ['/navii-bay-1440.webp', 135000],
      ['/navii-harbour-mobile.webp', 60000],
      ['/navii-harbour-tablet.webp', 90000],
      ['/navii-harbour.webp', 125000],
    ] as const) {
      const response = await get(path);
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toBe('image/webp');
      expect(response.headers.get('cache-control')).toContain('max-age=86400');
      const image = Buffer.from(await response.arrayBuffer());
      expect(image.toString('ascii', 8, 12)).toBe('WEBP');
      expect(image.byteLength, path).toBeLessThan(limit);
    }
  });

  it('keeps release headlines readable and the full Builder link in the article', async () => {
    for (const path of ['/blog', '/blog/v0.31.0']) {
      const html = await (await get(path)).text();
      expect(html).toContain('<h2 class="bl-headline">Customize all 22 professions in the Builder.</h2>');
      expect(html).toContain('<a href="https://navii.dev/builder#professions">Builder</a>');
    }
  });

  it('shares the homepage navigation and footer across page templates', async () => {
    const nav = /<nav class="top" aria-label="Main">[\s\S]*?<\/nav>/g;
    const footer = /<footer class="bottom" id="footer">[\s\S]*?<\/footer>/g;
    const html = await (await get('/')).text();
    const home = html.match(nav);
    const homeFooter = html.match(footer);
    expect(homeFooter).toHaveLength(1);
    expect(home).toHaveLength(1);
    for (const path of [
      '/partners', '/integrations', '/resources', '/shadcn', '/makerkit', '/nextjs', '/supabase', '/builder', '/docs/professions', '/blog', '/blog/v0.30.0', '/privacy', '/support',
      '/thanks', '/gallery', '/accra-packs', '/lagos-packs', '/nairobi-packs', '/command-center-packs',
    ]) {
      const body = await (await get(path)).text();
      expect(body.match(footer), path).toEqual(homeFooter);
      expect(body, path).toContain('id="top"');
      expect(body.replace(/<select id="doc-page"[^>]*><\/select>/, '').match(nav), path).toEqual(home);
    }
  });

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
    const footer = body.match(/<footer[^>]*>([\s\S]*?)<\/footer>/)?.[1] ?? '';
    expect(footer).toContain('<a href="/blog">Blog</a>');
    for (const href of ['/privacy', '/support', '/api', 'https://github.com/uxderrick/navii', '#top']) {
      expect(footer).toContain(`href="${href}"`);
    }
    expect(footer).toContain('Open source · MIT');
    expect(body).toContain('id="top"');
    expect(body).not.toContain('<a href="/blog">blog</a>\n      <a href="https://github.com/uxderrick/navii">github</a>');
  });

  it('uses the light palette and frames the headline with selectable characters before the generator', async () => {
    for (const path of ['/', '/docs/professions', '/builder', '/blog', '/privacy', '/support']) {
      const html = await (await get(path)).text();
      expect(html, path).toContain('color-scheme: light');
      expect(html, path).not.toContain('color-scheme: dark');
      if (path === '/') {
        const hero = html.split('</header>')[0]!;
        expect(hero).toContain('<source media="(max-width:760px)" srcset="/navii-bay-760.webp">');
        expect(hero).toMatch(/<img[^>]+src="\/navii-bay-1440.webp"[^>]+fetchpriority="high"/);
        const styles = [...hero.matchAll(/class="tile"[^>]+data-style="([^"]+)"/g)].map(match => match[1]);
        expect(styles).toHaveLength(8);
        expect(styles.slice(0, 4)).toEqual(['developer', 'photographer', 'artist', 'chef']);
        for (const style of styles) expect(hero).toContain(`<option value="${style}">`);
        expect(hero).toMatch(/<h1>A face for <em>every user.<\/em><\/h1>[\s\S]*<h2>Meet your Navii<\/h2>[\s\S]*id="avatar-name"/);
        expect(html).not.toContain('class="eyebrow"');
      }
    }
  });

  it('offers a free avatar preview, a primary Builder action and four documentation shortcuts', async () => {
    const html = await (await get('/')).text();
    expect(html).toContain('class="primary" href="/builder"');
    expect(html).toContain('class="secondary" href="/docs/quickstart"');
    expect(html.split('</header>')[0]).not.toContain('class="secondary" href="/figma"');
    expect(html).toContain('class="secondary" href="/figma"');
    expect(html).toMatch(/\.bookshelf\s*\{[^}]*display:\s*grid/);
    const shelf = html.split('id="reference"')[1]!.split('</section>')[0]!;
    expect(shelf.match(/class="doc-card"/g)).toHaveLength(4);
    expect([...shelf.matchAll(/href="([^"]+)"/g)].map(match => match[1])).toEqual([
      '/docs/quickstart', '/docs/parts', '/docs/professions', '/docs/http-api', '/docs/overview',
    ]);
    expect(html).toContain('id="copy-avatar" type="button" aria-label="Copy avatar URL"');
    expect(html).toContain('id="copy-status" role="status"></span>');
    expect(html).toContain('<path class="link"');
    expect(html).not.toContain('Open Builder');
    expect(html).toContain('data-builder>Try the Builder</a>');
    const finish = html.split('<section class="home-finish">')[1]!.split('</section>')[0]!;
    expect(finish).toContain('Ready to set sail?');
    expect(finish).toContain('href="/builder" data-builder>Build your Navii</a>');
    expect(finish).toContain('href="/docs/quickstart">Install Navii</a>');
    expect(html).not.toContain('logo-motion');
    expect(html).toMatch(/<\/header>\s*<section id="install" aria-labelledby="examples"/);
    expect(html).toContain('<h2 id="trusted-title">Built with Navii</h2>');
    const brands = html.split('<section id="trusted"')[1]!.split('</section>')[0]!;
    expect(brands).toContain('class="brand-grid"');
    const links = [...brands.matchAll(/<a class="logo" href="(https:[^"]+)"[^>]*aria-label="([^"]+)"/g)];
    expect(links).toHaveLength(14);
    expect(new Set(links.map(link => link[1])).size).toBe(14);
    expect(new Set(links.map(link => link[2])).size).toBe(14);
    expect(html).not.toContain('brandScroll');
    expect(html).toContain('<option value="developer">Developer</option>');
    expect((await get('/logos/navii-figma-v5.png')).headers.get('content-type')).toBe('image/png');
  });

  it('credits Sentry after the customer showcase', async () => {
    const html = await (await get('/')).text();
    const sections = Array.from(html.matchAll(/<section id="([^"]+)"/g), match => match[1]);
    expect(sections.slice(sections.indexOf('trusted'), sections.indexOf('sponsors') + 1))
      .toEqual(['trusted', 'sponsors']);
    const sponsors = html.split('<section id="sponsors"')[1]!.split('</section>')[0]!;
    expect(sponsors).toContain('<h2 id="sponsors-title">The people behind Navii</h2>');
    expect(sponsors).toContain('<h3>Supported by</h3>');
    expect(sponsors).toContain('href="mailto:partners@navii.dev?subject=Navii%20sponsorship"');
    expect(sponsors).toContain('href="/docs/contributors">Meet our contributors</a>');
    expect(sponsors).toContain('src="https://github.com/');
    expect(sponsors).toContain('<div class="logos-row">');
    expect(sponsors).toMatch(/<a class="logo" href="https:\/\/sentry\.io\/"[^>]*>\s*<img class="lg" src="\/logos\/sentry\.svg" alt="Sentry"/);
    const logo = await get('/logos/sentry.svg');
    expect(logo.headers.get('content-type')).toContain('image/svg+xml');
    expect(await logo.text()).toContain('<svg');
  });

  it('keeps the same personal features across jobs and varies them by name', async () => {
    const classic = await (await get('/avatar/Derrick.svg')).text();
    expect(classic).not.toBe(createAvatar('Aria'));
    for (const job of PROFESSION_IDS) {
      const svg = await (await get('/avatar/Derrick.svg?identity=classic&job=' + job)).text();
      expect(svg).toContain('data-profession="' + job + '"');
      expect(svg.replace(/<g data-profession=[\s\S]*<\/g>/, '')).toBe(classic);
    }
  });

  it('offers five quick styles, a labeled randomizer and a compact navigation menu', async () => {
    const home = await (await get('/')).text();
    expect([...home.matchAll(/data-look="([^"]*)"/g)].map(match => match[1]))
      .toEqual(['', 'chef', 'developer', 'artist', 'photographer']);
    expect(home).toContain('data-builder>Customize');
    expect(home).toContain('<label for="avatar-name">Name or user ID</label>');
    expect(home).toContain('<label for="avatar-style">Style</label>');
    expect(home).toContain('id="mascot"');
    expect(home).toMatch(/<h2>Meet your Navii<\/h2>[\s\S]*?id="mascot"[\s\S]*?id="avatar-name"[\s\S]*?aria-label="Quick styles"[\s\S]*?id="copy-avatar"/);
    expect(home).toContain('id="shuffle" type="button" aria-label="Randomize name"');
    for (const html of [home, await (await get('/docs/overview')).text()]) {
      expect(html).toContain('popovertarget="nav-menu"');
      expect(html).toContain('id="nav-menu" popover');
      const nav = html.split('<nav class="top"')[1]!.split('</nav>')[0]!;
      const [desktop, mobile] = nav.split('<div id="nav-menu" popover>');
      for (const menu of [desktop, mobile]) {
        expect(menu).not.toContain('href="/builder"');
        expect(menu).toContain('<a href="/ui">Navii UI</a>');
      }
      expect(nav).not.toContain('class="nav-builder"');
    }
  });

  it('shares the generator artwork with the tool demos, including classic jobs and pack backgrounds', () => {
    const seed = 'Jo "J" & 李';
    const classic = { job: 'chef', professionParts: { classic: true } };
    expect(toolAvatar(seed, toolOptions(new URLSearchParams()))).toEqual({ ...selectAvatar(seed), background: 'none' });
    const options = toolOptions(new URLSearchParams('job=chef&identity=classic'));
    expect(toolAvatar(seed, options)).toEqual({ ...selectAvatar(seed, classic), background: 'none' });
    expect(toolSnippet(seed, options)).toContain(JSON.stringify(seed));
    const pack = toolOptions(new URLSearchParams('packs=neon'));
    expect(toolAvatar(seed, pack)).toEqual(selectAvatar(seed, { packs: ['neon'] }));
    expect(toolSnippet(seed, pack)).not.toContain('face.background');
  });

  it('pairs each app example with the same profession images in every copy format', async () => {
    const html = await (await get('/')).text();
    expect(html).not.toContain('Meet the team');
    expect(html.match(/id="usecases"/g)).toHaveLength(1);
    const preview = html.slice(html.indexOf('id="preview-wrap"'), html.indexOf('id="app-demo"'));
    expect(preview).toContain('id="usecases">Messaging Inbox</div>');
    expect(preview).toContain('id="app-code"');
    expect(preview).toContain('aria-label="Avatar code"');
    expect(preview).toContain('<span>Avatar code</span>');
    const panel = html.slice(html.indexOf('id="app-demo"'), html.indexOf('class="app-more"'));
    expect(panel).toContain('<dialog id="app-drawer" aria-labelledby="app-title">');
    expect(panel).toContain('aria-label="Close code"');
    expect(html).toContain('aria-controls="app-drawer"');
    expect(html).not.toContain('class="app-tabs"');
    expect(fillTemplate('__NAME__', '<{&}>', false)).toBe('&#60;&#123;&#38;&#125;&#62;');
    expect(html).toContain('More than avatars.');
    const showcase = html.split('id="home-ui"')[1]!.split('</section>')[0]!;
    expect(showcase.match(/<a /g)).toHaveLength(1);
    expect(showcase).toContain('href="/ui">Explore Navii UI</a>');
    expect(showcase).toMatch(/inert aria-hidden="true"[\s\S]*id="team-preview"/);
    expect(html).toMatch(/id="install"[\s\S]*id="collection"[\s\S]*id="tools"[\s\S]*id="home-ui"[\s\S]*id="trusted"/);
    for (const path of ['/ui/templates/messaging-inbox', '/ui/components/team-directory', '/ui/components/people-picker']) {
      expect(html).toContain(`href="${path}"`);
      expect((await get(path)).status).toBe(200);
    }
    expect(html).toContain('<pre><code>npm install @usenavii/core</code></pre>');
    expect(html).toContain('href="/ui"');
    expect(html).not.toContain('<select id="framework-select"');
    expect(html).toContain('/playgrounds/inApp.js');
    expect(html).toContain('/playgrounds/inApp.css');
    expect(html.indexOf('id="preview-wrap"')).toBeLessThan(html.indexOf('class="editor-card"'));
    expect(examples.map(e => e.label)).toEqual(['Messaging Inbox', 'Team Directory', 'People Picker', 'Project Board', 'Comment Thread', 'Profile Card']);
    const templates = exampleTemplates('https://api.navii.dev');
    for (const { id, people, path } of examples) {
      expect(html).toContain('href="/ui/' + path + '"');
      expect((await get('/ui/' + path)).status).toBe(200);
      expect(html).toContain(`data-pv="${id}"`);
      const { urls, ...formats } = templates[id]!;
      expect(urls).toHaveLength(people.length);
      for (const [i, url] of urls.entries()) {
        expect(url).toContain(`job=${people[i]!.job}&identity=classic`);
        for (const snippet of Object.values(formats)) expect(snippet).toContain(url);
      }
    }
  });

  it('uses the selected profession for the profile without replacing comment text', () => {
    const snippets = exampleTemplates('https://api.navii.dev', new URLSearchParams('job=chef'));
    expect(snippets.profile!.html).toContain('<small>Chef</small>');
    expect(snippets.profile!.react).not.toContain('Product designer');
    expect(snippets.chat!.html).toContain('The new icons are ready.');
    expect(snippets.team!.html).toContain('<small>Developer</small>');
  });

  it.each(['ab%41', '100%', 'A%25 / 猫'])('keeps the literal avatar name %s in copied examples', async name => {
    const url = exampleTemplates('', new URLSearchParams()).profile!.urls[0]!;
    const image = await get(fillTemplate(url, name, false));
    expect(image.status).toBe(200);
    expect(await image.text()).toBe(createAvatar(name, { size: 76 }));
  });

  it('carries the generated look into every example and copy format without restyling teammates', () => {
    for (const params of ['', 'job=chef&identity=classic&', 'packs=accra-gallery&']) {
      const templates = exampleTemplates('https://api.navii.dev', new URLSearchParams(params));
      for (const { id, people } of examples) {
        const { urls, ...snippets } = templates[id]!;
        const image = fillTemplate(urls[0]!, "Jo's & Co", false);
        expect(image).toContain(`/avatar/Jo%27s%20%26%20Co.svg?${params}size=`);
        if (people.length > 1) expect(urls[1]).toContain('job=developer&identity=classic');
        for (const code of Object.values(snippets)) expect(fillTemplate(code, "Jo's & Co", false)).toContain(image);
      }
    }
  });

  it('keeps desktop docs navigation as the source for the mobile picker', async () => {
    const html = await (await get('/docs/professions')).text();
    expect(html).toContain('id="doc-page" aria-label="Documentation page"');
    expect(html).toContain('href="/docs/professions" aria-current="page"');
    expect(html.match(/class="sb-item/g)).toHaveLength(docSlugs().length);
  });

  it('shows the 56 profession samples and links the usage guide', async () => {
    const home = await (await get('/')).text();
    expect(home).not.toContain('id="job-form"');
    expect(home).toContain('<option value="command-center">Command center</option>');
    for (const path of ['builder#professions/chef', 'accra-packs', 'lagos-packs', 'nairobi-packs']) {
      expect(home).toContain(`class="tile" href="/${path}"`);
    }
    const builder = await (await get('/builder')).text();
    expect(builder.match(/data-job="/g)).toHaveLength(56);
    expect(builder).toContain('href="/docs/professions"');
    expect(builder).toContain('id="btn-random"');
    const guide = await (await get('/docs/professions')).text();
    expect(guide).toContain('ICU Nurse');
    expect(guide).toContain('Fullstack Developer');
    expect(guide).toContain('Python Developer');
    expect(guide).toContain('PROFESSION_IDS');
    expect(guide).toContain('All packs are free');
    expect(guide).toContain('href="/builder#professions"');
    expect(guide.match(/class="role-preview"/g)).toHaveLength(56);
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

  it.each([
    ['Fullstack Developer', 'developer'],
    ['Senior C++ Developer', 'developer'],
    ['Python Developer', 'developer'],
    ['IT Tech', 'it-technician'],
    ['Software Engineer / Data Scientist', 'developer-data'],
    ['Web Developer and Designer', 'developer-designer'],
    ['Big Data Engineer', 'data-engineer'],
    ['QA Lead / SDET', 'qa-engineer'],
    ['Cloud Engineer', 'cloud-devops'],
    ['Web Developer and Designer / Chef', null],
    ['CS Major', 'student'],
    ['Student Advisor', null],
    ['Programador Junior', 'developer'],
    ['Manufacturing Test Engineer', null],
  ])('agrees on the title %s in the matcher and hosted SVG', async (job, profession) => {
    const result = await app.request('/professions/match', { method: 'POST', body: job });
    expect(await result.json()).toEqual({ profession });
    const image = await get('/avatar/sample.svg?identity=classic&job=' + encodeURIComponent(job));
    expect(image.status).toBe(200);
    expect(await image.text()).toBe(createAvatar('sample', {
      job: profession ?? 'unknown', professionParts: { classic: true },
    }));
  });

  it('matches demo titles without returning artwork, credentials or user input', async () => {
    const match = (body: string) => app.request('/professions/match', { method: 'POST', body });
    expect(await (await match('Regional Customer Care Officer')).json()).toEqual({ profession: 'customer-support' });
    expect(await (await match('Senior Lecturer')).json()).toEqual({ profession: 'teacher' });
    expect(await (await match('Teacher / Pilot')).json()).toEqual({ profession: null });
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
      version: JSON.parse(readFileSync(new URL('../../core/package.json', import.meta.url), 'utf8')).version,
      compatibility: {
        freeApi: expect.stringContaining('documented endpoints'),
        proFeatures: expect.stringContaining('free'),
      },
    });
  });

  it('preserves gallery settings and safely displays the seed prefix', async () => {
    const html = await (await get('/gallery?prefix=a%22%26b&count=12&size=72&animated=1')).text();
    expect(html).toContain('alt="a&quot;&amp;b-0"');
    expect(html).toContain('href="?count=12&amp;size=72&amp;prefix=a%22%26b">Static');
    expect(html).toContain('href="?count=24&amp;size=192&amp;prefix=a%22%26b&amp;animated=1"');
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

  it('takes Install Navii to Quickstart with a command and guide for every SDK', async () => {
    const home = await (await get('/')).text();
    expect(home).toContain('href="/docs/quickstart">Install Navii</a>');
    const html = await (await get('/docs/quickstart')).text();
    const sdks = docSlugs().filter(slug => slug.startsWith('sdk-'));
    expect(html.match(/<div data-sdk=/g)).toHaveLength(sdks.length);
    expect(html.indexOf('id="sdk-picker"')).toBeLessThan(html.indexOf('id="hosted"'));
    for (const slug of sdks) {
      expect(html).toContain(`<option value="${slug}">`);
      const panel = html.split(`<div data-sdk="${slug}">`)[1]?.split('</a>')[0] ?? '';
      expect(panel).toContain(`href="/docs/${slug}"`);
      const [command] = snippets(panel);
      const name = slug.slice(4);
      expect(command).toBe(name === 'flutter' ? 'flutter pub add usenavii'
        : 'npm i @usenavii/' + name + (name === 'react-native' ? ' react-native-svg@^15.16.1 react-native-reanimated@~4.8.0 react-native-worklets@~0.14.0' : ''));
    }
  });

  it('GET /docs/quickstart renders all static code blocks with Shiki', async () => {
    const res = await get('/docs/quickstart');
    expect(res.status).toBe(200);
    const body = await res.text();
    expect(body).toContain('class="shiki');
    expect(body).not.toContain('<pre class="code"><code>');
  });

  it('pairs every code block with one shared toolbar and Copy action', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 503 }));
    for (const path of ['/', '/builder', ...docSlugs().map(slug => '/docs/' + slug)]) {
      const res = await get(path);
      expect(res.status).toBe(200);
      const body = await res.text();
      expect(body).not.toContain('<pre class="code"><code>');
      const count = body.match(/<pre\b/g)?.length ?? 0;
      if (['/', '/builder', '/docs/quickstart'].includes(path)) expect(count).toBeGreaterThan(0);
      expect(body.match(/<div [^>]*data-code-block>/g) ?? [], path).toHaveLength(count);
      expect(body.match(/<div class="[^"]*code-toolbar"/g) ?? [], path).toHaveLength(count);
      expect(body.match(/<button type="button" class="copy-icon" aria-label="Copy code">/g) ?? [], path).toHaveLength(count);
    }
  });

  it('shows the same native setup in Quickstart, Recipes and the SDK guide', async () => {
    for (const slug of ['quickstart', 'recipes', 'sdk-react-native']) {
      const html = await (await get('/docs/' + slug)).text();
      expect(snippets(html).join('\n')).toContain('npm i @usenavii/react-native react-native-svg@^15.16.1 react-native-reanimated@~4.8.0 react-native-worklets@~0.14.0');
      expect(html).toContain('react-native-worklets/plugin');
      expect(html).toContain('New Architecture');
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
    expect(react).toContain('The SVG adapter is loaded from <code>@mhaadi/svg</code>, which installs automatically.');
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
    for (const change of ['identity=classic', 'body=tall', 'eyes=star', 'mouth=flat', 'accessory=glasses']) {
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
