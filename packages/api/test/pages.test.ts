import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { transformSync } from 'esbuild';
import { createApp } from '../src/app.js';
import { kits } from '../src/resources.js';
import { screenUrl } from '../src/workspace.js';
import { searchPages, displaySource, pages, pageSources, snippet, uiSources, itemId } from '../demos/ui/recipes.js';
import { readView, viewHash, tabs } from '../demos/ui/navigation.js';
import { singleFile, sourceTabs } from '../demos/ui/singleFile.js';
import { installInstructions } from '../demos/ui/instructions.js';

it('opens all twenty pages and restores the selected handoff tab', () => {
  expect(pages.map(item => item.name)).toEqual([
    'Team Management', 'Profile & Settings', 'Messaging Inbox', 'Workspace Onboarding', 'People Directory',
    'Project Board', 'Task Details', 'Notification Centre', 'Member Profile', 'Organisation Chart',
    'Appointment Calendar', 'Waiting Room', 'Student Gradebook', 'Order Management', 'Transactions',
    'Talent Marketplace', 'Book a Professional', 'Send Money', 'Property Viewing', 'Flight Check-in',
  ]);
  expect(readView('#pages').item).toBe(pages[0]);
  for (const item of pages) for (const tab of tabs) {
    const view = { item, tab, variant: 'Page' };
    expect(viewHash(view)).toMatch(/^#pages\//);
    expect(readView(viewHash(view))).toEqual(view);
  }
});

it('matches kit links and searches pages without shadowing components with the same name', () => {
  expect(searchPages('healthcare').map(page => page.name)).toEqual(['Appointment Calendar', 'Waiting Room']);
  expect(searchPages('  CONSUMER  flight ')[0]?.name).toBe('Flight Check-in');
  expect(searchPages('unknown')).toEqual([]);
  for (const page of pages) expect(kits.some(kit => kit.cover === page.kit + '.png')).toBe(true);
  const chart = readView('#organisation-chart');
  const page = readView('#pages/organisation-chart');
  expect(snippet(chart.item.name, chart.variant)).toContain("from './Profiles'");
  expect(snippet(page.item.name, page.variant)).toContain("from './OrgPage'");
  expect(installInstructions('https://preview.example', chart.item.name, chart.variant).prompt).toContain('Integrate OrganisationChart');
});

it('installs each page with the same Navii components and CSS as Copy all', async () => {
  const app = createApp();
  const files = Object.fromEntries([...uiSources, ...pageSources].map(path => [
    path.split('/').at(-1)!, displaySource(readFileSync(new URL('../demos/' + path, import.meta.url), 'utf8')),
  ]));
  for (const { name, module, behavior } of pages) for (const animated of [false, true]) {
    const example = snippet(name, 'Page', animated);
    const sources = sourceTabs(example, files);
    if (module === 'TeamPage') {
      expect(Object.keys(sources)).toEqual(expect.arrayContaining([
        'TeamRoster.tsx', 'TeamRoster.css', 'TeamInsights.tsx', 'TeamInsights.css',
      ]));
    }
    const result = singleFile(example, sources);
    expect(result).toEqual(singleFile(example, files));
    expect(result).toContain('export function ' + module);
    expect(result).toContain('export function Avatar(');
    expect(result).not.toMatch(/^import .*['"]\./m);
    for (const [file, content] of Object.entries(sources)) {
      if (file.endsWith('.css') && file !== 'PeoplePicker.css') expect(result).toContain(content.trim());
      if (file.endsWith('.tsx') && !['Example.tsx', 'PeoplePicker.tsx'].includes(file)) {
        for (const [signature] of content.matchAll(/export function \w+\(/g)) expect(result).toContain(signature);
      }
    }
    expect(transformSync(result, { loader: 'tsx' }).code).toContain('function Example');
    const { command, prompt } = installInstructions('https://preview.example', name, 'Page', animated);
    const path = '/r/ui/' + itemId(name, 'Page', animated) + '.json';
    expect(command).toContain(path);
    expect(prompt).toContain(behavior);
    expect(prompt).toContain(command);
    expect(await (await app.request(path)).json()).toMatchObject({
      files: [{ content: result }], registryDependencies: ['avatar'], dependencies: ['@usenavii/react@^0.34.1'],
    });
  }
});

it('serves standalone workspace pages without the catalogue or its source bundle', async () => {
  const app = createApp();
  for (const item of pages) {
    const url = screenUrl(item.module, true);
    expect(url).toBe('/ui/' + viewHash({ item, variant: 'Page', tab: 'Preview' }).slice(1) + '?animated=1');
    const response = await app.request(url);
    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toContain('id="workspace"');
    expect(html).toContain('data-module="' + item.module + '"');
    expect(html).not.toContain('id="catalogue"');
    expect(html).not.toContain('/playgrounds/ui.js');
    expect(html).toContain('/playgrounds/workspace.js');
    expect(html).toContain('/playgrounds/workspace.css');
  }
  for (const name of ['workspace.css', 'workspace.js']) {
    expect((await app.request('/playgrounds/' + name)).status).toBe(200);
  }
  expect((await app.request('/ui/pages/unknown')).status).toBe(404);
});
