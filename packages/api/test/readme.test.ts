import { readFileSync } from 'node:fs';
import { createAvatar } from '@usenavii/core';
import { expect, it } from 'vitest';
import { createApp } from '../src/app.js';

it('serves the README job portraits with the same character as the offline SDK', async () => {
  const app = createApp();
  const readme = readFileSync(new URL('../../../README.md', import.meta.url), 'utf8');
  const portraits = [...readme.matchAll(/!\[([^\]]+)\]\((https:\/\/api\.navii\.dev\/avatar\/[^)]+)\)/g)];
  const id = 'usr_7f3a9c2e';
  const classic = createAvatar(id);
  expect(portraits.map(([, label]) => label)).toEqual(['Nurse', 'Chef', 'Developer']);

  for (const [, label, url] of portraits) {
    const job = label!.toLowerCase();
    const response = await app.fetch(new Request(url!));
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('image/svg+xml');
    const svg = await response.text();
    expect(svg).toContain(`data-profession="${job}"`);
    expect(svg).toBe(createAvatar(id, { job, professionParts: { classic: true } }));
    expect(svg.replace(/<g data-profession=[\s\S]*<\/g>/, '')).toBe(classic);
  }
});
