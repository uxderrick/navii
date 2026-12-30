import { readFileSync } from 'node:fs';
import { singleFile, sourceTabs } from '../demos/ui/singleFile.js';
import { expect, it } from 'vitest';
import { transformSync } from 'esbuild';
import { bindCopyScript, codeStyles, highlightScript } from '../src/codeBlock.js';
import { createApp } from '../src/app.js';
import { examples, itemId, uiSources, searchComponents, snippet } from '../demos/ui/recipes.js';
import { readView, tabs, viewHash } from '../demos/ui/navigation.js';
import { installInstructions } from '../demos/ui/instructions.js';

it('serves the library, its public assets and related design kits', async () => {
  const app = createApp();
  const page = await app.request('/ui');
  expect(page.status).toBe(200);
  const landing = await page.text();
  expect(landing).toContain('href="https://navii.dev/ui"');
  expect(landing).toContain('id="ui-home"');
  const html = await (await app.request('/ui/components/avatar')).text();
  expect(html).toContain(codeStyles);
  expect(html).toContain(bindCopyScript);
  expect(html).toContain(highlightScript);
  expect(html).toContain('navii-team-user-management');
  expect(html).toContain('navii-avatar-components');
  expect(await (await app.request('/resources')).text()).toContain('href="/ui"');
  expect(await (await app.request('/sitemap.xml')).text()).toContain('<loc>https://navii.dev/ui</loc>');
  for (const ext of ['js', 'css']) {
    const path = '/playgrounds/ui.' + ext;
    expect(html).toContain(path);
    const asset = await app.request(path);
    expect(asset.status).toBe(200);
    expect(await asset.text()).toContain('nv-directory');
  }
  expect((await app.request('/playgrounds/ui.tsx')).status).toBe(404);
});

it('finds all 40 components by name, group and variant', () => {
  expect(searchComponents('')).toHaveLength(40);
  for (const group of ['Identity', 'Selection', 'Teams', 'Collaboration', 'Presence']) {
    expect(examples.filter(item => item.group === group)).toHaveLength(8);
  }
  expect(searchComponents('compact COMMENT').map(item => item.name)).toEqual(['Comment', 'Comment Thread']);
  expect(searchComponents('Collaboration').map(item => item.name)).toEqual(['Comment', 'Comment Thread', 'Reactions', 'Notifications', 'Activity Feed', 'Chat Bubble', 'Message Composer', 'Share Dialog']);
  expect(searchComponents('xyz')).toEqual([]);
});

it('generates distinct, valid React examples for every variant', () => {
  const snippets = examples.flatMap(item => item.variants.map(variant => snippet(item.name, variant)));
  expect(new Set(snippets).size).toBe(82);
  for (const code of snippets) {
    expect(transformSync(code, { loader: 'tsx' }).code).toContain('function Example');
  }
});

function sourceFiles() {
  return Object.fromEntries(uiSources.map(path => [
    path.split('/')[1], readFileSync(new URL('../demos/' + path, import.meta.url), 'utf8').replaceAll('../people-picker/', './'),
  ]));
}

it('copies a complete TSX file with the selected variant, data and styles', () => {
  const files = sourceFiles();
  for (const { name, variants, module } of examples) {
    for (const variant of variants) {
      const example = snippet(name, variant);
      const tabs = sourceTabs(example, files);
      expect(tabs['sample.ts']).toContain('alex.design');
      expect(tabs['PeoplePicker.css']).toContain('.pp-field');
      const source = singleFile(example, tabs);
      expect(source).toBe(singleFile(example, files));
      expect(source).not.toMatch(/^import .*['"]\./m);
      expect(source).toContain(example.split('function Example()')[1]);
      expect(source).toContain('export type Person');
      expect(source).toContain('export function filterPeople');
      expect(source).toContain('alex.design');
      if (module) {
        const component = example.match(/import \{ (\w+) \} from/)!;
        expect(tabs[module + '.tsx']).toContain('export function ' + component[1]);
        expect(tabs[module + '.css']).toBeTruthy();
        expect(source).toContain('export function ' + component[1]);
        expect(source).toContain(tabs[module + '.css']!.trim());
        if (['Presence', 'Availability', 'Account'].includes(module)) {
          expect(source).toMatch(/^import .*useEffect.* from 'react';/m);
        }
      }
      expect(source).toContain(example.includes('./PeoplePicker') ? '.pp-field' : '.nv-face');
      expect(transformSync(source, { loader: 'tsx' }).code).toContain('function Example');
    }
  }
});

it('installs the same code as Copy all and hands the selected variant to agents', async () => {
  const app = createApp();
  const files = sourceFiles();
  const ids = new Set<string>();
  for (const { name, variants } of examples) {
    for (const variant of variants) for (const animated of [false, true]) {
      const id = itemId(name, variant, animated);
      ids.add(id);
      const { command, prompt } = installInstructions('https://preview.example', name, variant, animated);
      const path = '/r/ui/' + id + '.json';
      expect(command).toBe('npx shadcn@latest add https://preview.example' + path);
      expect(prompt).toContain(command);
      expect(prompt).toContain(name + ' (' + variant + ')');
      expect(prompt).not.toContain('undefined');
      expect(prompt).toContain(animated ? 'AnimatedAvatars' : 'animation off');
      expect(id.endsWith('-animated')).toBe(animated);
      const example = snippet(name, variant, animated);
      const source = singleFile(example, sourceTabs(example, files));
      expect(source.includes('<AnimatedAvatars>')).toBe(animated);
      expect(source).toContain('prefers-reduced-motion');
      expect(source).toContain('animated={animated}');
      expect(source).toBe(singleFile(example, files));
      const response = await app.request(path);
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        type: 'registry:component', name: id,
        dependencies: ['@usenavii/react@^0.34.1'], registryDependencies: ['avatar'],
        files: [{ path: 'components/' + id + '.tsx', content: source }],
      });
    }
  }
  expect(ids.size).toBe(164);
  for (const file of ['navii-unknown.json', 'navii-avatar-round.tsx', 'constructor']) {
    expect((await app.request('/r/ui/' + file)).status).toBe(404);
  }
});

it('prioritizes exact component names over matching variant labels for Enter', () => {
  for (const { name } of examples) {
    expect(searchComponents(' ' + name.toLowerCase() + ' ')[0]?.name).toBe(name);
  }
});

it('restores every component, variant and tab from shareable URLs', () => {
  const hashes = new Set<string>();
  for (const item of examples) {
    for (const variant of item.variants) {
      for (const tab of tabs) {
        const view = { item, variant, tab };
        const hash = viewHash(view);
        expect(readView(hash)).toEqual(view);
        hashes.add(hash);
      }
    }
  }
  expect(hashes.size).toBe(82 * 4);
  expect(hashes.has('#avatar')).toBe(true);
  expect(hashes.has('#team-card?variant=compact&tab=for-agents')).toBe(true);
  expect(readView('#unknown')).toEqual(readView(''));
  expect(readView('#people-picker?variant=bad&tab=bad')).toEqual(readView('#people-picker'));
});
