import { createAvatar } from '@usenavii/core';
import { expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { registry, registryFiles } from '../src/registry.js';
import { snippets } from './snippets.js';

const app = createApp();

it('serves the flat registry with source only in installable items', async () => {
  const index = await app.request('/r/registry.json');
  expect(await index.json()).toEqual(registry);
  const legacyIndex = await app.request('/r/navii-registry.json?limit=100&offset=0');
  expect(legacyIndex.status).toBe(200);
  expect(await legacyIndex.json()).toEqual(registry);
  expect(registry.items.map(i => i.name)).toEqual(['avatar', 'avatar-group', 'team-directory']);
  for (const item of registry.items) {
    expect(item.files[0]).not.toHaveProperty('content');
    const filename = item.name + '.json';
    const response = await app.request('/r/' + filename);
    expect(response.status).toBe(200);
    const file = registryFiles.get(filename)!;
    expect(await response.json()).toEqual(file);
    const legacy = await app.request('/r/navii-' + filename);
    expect(legacy.status).toBe(200);
    expect(await legacy.json()).toEqual({ ...file, name: 'navii-' + item.name });
    expect(file.files[0]?.content).toContain('export function Navii');
    for (const dependency of item.registryDependencies) {
      if (dependency !== 'avatar') expect((await app.request(new URL(dependency).pathname)).status).toBe(200);
    }
  }
  expect((await app.request('/r/constructor')).status).toBe(404);
});

it('links the working install commands, docs, partner contact and sitemap', async () => {
  const directory = await (await app.request('/integrations')).text();
  const page = await (await app.request('/shadcn')).text();
  const makerkit = await (await app.request('/makerkit')).text();
  expect(makerkit).toContain('No official affiliation');
  expect(makerkit).toContain('office-bright');
  const cast = makerkit.match(/<div class="cast"[^>]*>(.*?)<\/div>/)?.[1];
  for (const seed of ['ama', 'teacher']) {
    expect(cast).toContain(encodeURIComponent(createAvatar(seed, { size: 240, packs: ['office-bright'] })));
  }
  for (const job of ['chef', 'developer']) {
    expect(cast).toContain(encodeURIComponent(createAvatar(job, { size: 240, job })));
  }
  expect(makerkit).toContain('href="/docs/sdk-react"');
  expect(makerkit.match(/data-code-block>/g)).toHaveLength(2);
  expect(directory).toContain('href="/figma"');
  const nextjs = await (await app.request('/nextjs')).text();
  const supabase = await (await app.request('/supabase')).text();
  for (const html of [nextjs, supabase]) {
    expect(html.match(/data-code-block>/g)).toHaveLength(2);
    expect(html).toContain('office-bright');
    expect(html).toContain('No official affiliation');
    expect(html).toContain('href="/docs/sdk-react"');
  }
  expect(nextjs).toContain('nextjs/saas-starter');
  expect(supabase).toContain('supabase/supabase/tree/master/examples/user-management');
  const betterAuth = await (await app.request('/better-auth')).text();
  const nuxt = await (await app.request('/nuxt-ui')).text();
  expect(betterAuth).toContain('UserAvatar');
  expect(betterAuth).toContain('href="/docs/sdk-react"');
  expect(nuxt).toContain('UAvatar');
  expect(nuxt).toContain('@usenavii/vue');
  expect(nuxt).toContain('href="/docs/sdk-vue"');
  const profiles = await Promise.all(['laravel', 'clerk', 'appwrite'].map(async slug => {
    const response = await app.request('/' + slug);
    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toContain('No official affiliation');
    expect(html).toContain('@usenavii/react');
    expect(html.match(/data-code-block>/g)).toHaveLength(slug === 'laravel' ? 7 : 2);
    return [slug, html] as const;
  }));
  const examples = profiles.map(([, html]) => snippets(html).join('\n'));
  for (const example of examples) expect(example).toContain('npm install @usenavii/react');
  expect(examples[0]).toContain('String(user.id)');
  expect(examples[1]).toContain('user.hasImage ? user.imageUrl');
  expect(examples[2]).toContain('storage.getFileView');
  expect(examples[2]).toContain('user.$id');
  for (const [slug, html] of [['shadcn', page], ['makerkit', makerkit], ['nextjs', nextjs], ['supabase', supabase],
    ['better-auth', betterAuth], ['nuxt-ui', nuxt], ...profiles] as const) {
    const card = directory.split(`id="${slug}" href="/${slug}">`)[1]?.split('</a>')[0];
    const logo = `/logos/${slug}.${['makerkit', 'shadcn'].includes(slug) ? 'png' : 'svg'}`;
    expect(card).toContain(`src="${logo}"`);
    expect(card?.match(/class="friend /g)).toHaveLength(4);
    expect((await app.request(logo)).status).toBe(200);
    expect(html).toContain('rel="canonical" href="' + registry.homepage + '/' + slug + '"');
    expect(html).toContain('href="/partners"');
    expect(html).toContain('id="playground"');
    for (const ext of ['js', 'css']) {
      const asset = '/playgrounds/' + slug + '.' + ext;
      expect(html).toContain(asset);
      const response = await app.request(asset);
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain(ext === 'js' ? 'javascript' : 'css');
      expect(await response.text()).toContain('playground');
    }
  }
  expect((await app.request('/playgrounds/server.js')).status).toBe(404);
  const partner = await (await app.request('/partners')).text();
  const sitemap = await (await app.request('/sitemap.xml')).text();
  expect(partner.match(/href="mailto:partners@navii\.dev\?subject=Navii%20partnership/g)).toHaveLength(2);
  expect(partner).toContain('>Get in touch</a>');
  const integrations = await (await app.request('/integrations')).text();
  expect(integrations).toContain('href="/figma">Get the Figma plugin</a>');
  expect(partner).toContain('>partners@navii.dev ↗</a>');
  expect(page).not.toContain('<summary');
  expect(page).toContain('<h2>Install with @navii</h2>');
  expect(page.match(/<h3>Usage example<\/h3>/g)).toHaveLength(3);
  expect(page).toContain('href="/r/registry.json"');
  expect(page.match(/data-code-block>/g)).toHaveLength(8);
  const plain = snippets(page).join('\n');
  expect(plain.match(/size=\{64\} animated/g)).toHaveLength(3);
  expect(page).toContain('<code>member.avatar</code>');
  expect(plain).toContain('npx shadcn@latest add @navii/avatar');
  expect(plain).toContain(registry.homepage + '/r/{name}.json');
  for (const item of registry.items) {
    expect(plain).toContain('npx shadcn@latest add ' + registry.homepage + '/r/navii-' + item.name + '.json');
  }
  for (const path of ['/integrations','/partners','/shadcn','/makerkit','/nextjs','/supabase','/better-auth','/nuxt-ui','/laravel','/clerk','/appwrite']) {
    expect(sitemap).toContain('https://navii.dev' + path);
    expect(page + directory).toContain('href="' + path + '"');
  }
});

it.each([
  ['react', 'member-avatar.tsx', 'edit.tsx', '<MemberAvatar member={member} />'],
  ['vue', 'MemberAvatar.vue', 'Edit.vue', '<MemberAvatar :member="member" />'],
  ['svelte', 'MemberAvatar.svelte', 'Edit.svelte', '<MemberAvatar member={member} />'],
  ['unknown', 'member-avatar.tsx', 'edit.tsx', '<MemberAvatar member={member} />'],
])('serves a copyable Laravel Teams recipe for %s', async (kit, file, page, row) => {
  const html = await (await app.request('/laravel?kit=' + kit)).text();
  const selected = kit === 'unknown' ? 'react' : kit;
  expect(html).toContain(`href="/laravel?kit=${selected}#install" aria-current="page"`);
  expect(html).toContain(`<h3>Update ${page}</h3>`);
  expect(html).toContain('Restore initials');
  const blocks = snippets(html).map(block => block.trim());
  expect(blocks[0]).toBe('npm install --save-exact @usenavii/core@0.34.1');
  expect(blocks[1]).toContain("await import('@usenavii/core')");
  expect(blocks[2]).toContain('memberImage');
  expect(blocks[3]).toContain(selected === 'react' ? '{ MemberAvatar } from \'./member-avatar\'' : `MemberAvatar from './${file}'`);
  expect(blocks[4]).toBe(row);
});
