import { expect, it } from 'vitest';
import { createApp } from '../src/app.js';

it('connects the Filament catalogue card, page, demo and sitemap', async () => {
  const app = createApp();
  const get = async (path: string) => {
    const response = await app.request(path);
    expect(response.status).toBe(200);
    return response.text();
  };
  const catalogue = await get('/integrations');
  const card = catalogue.split('id="filament" href="/filament"')[1]?.split('</a>')[0];
  expect(card).toContain('/logos/filament.svg');
  expect(card?.match(/class="friend /g)).toHaveLength(4);
  expect(await get('/logos/filament.svg')).toContain('<svg');
  const html = await get('/filament');
  expect(html).toContain('Navii for <em>Filament</em>');
  expect(html).toContain('href="/integrations#filament"');
  expect(html).not.toContain('<summary');
  expect(html).toContain('/playgrounds/filament.js');
  expect(html).toContain('/playgrounds/filament.css');
  expect(await get('/playgrounds/filament.js')).toContain('defaultAvatarProvider');
  expect(await get('/playgrounds/filament.js')).toContain('size=160&fit=mascot');
  expect(await get('/playgrounds/filament.css')).toContain('#playground');
  expect(await get('/sitemap.xml')).toContain('https://navii.dev/filament');
});
