import { expect, it } from 'vitest';
import { createApp } from '../src/app.js';

it('connects the Framer catalogue card, page, demo and sitemap', async () => {
  const app = createApp();
  const get = async (path: string) => {
    const response = await app.request(path);
    expect(response.status).toBe(200);
    return response.text();
  };
  const catalogue = await get('/integrations');
  const card = catalogue.split('id="framer" href="/framer"')[1]?.split('</a>')[0];
  expect(card).toContain('/logos/framer.svg');
  expect(card?.match(/class="friend /g)).toHaveLength(4);
  expect(await get('/logos/framer.svg')).toContain('<svg');
  const html = await get('/framer');
  expect(html).toContain('Navii for <em>Framer</em>');
  expect(html).toContain('href="/integrations#framer"');
  expect(html).not.toContain('<summary');
  expect(html).toContain('/playgrounds/framer.js');
  expect(html).toContain('/playgrounds/framer.css');
  expect(await get('/playgrounds/framer.js')).toContain('addPropertyControls');
  expect(await get('/playgrounds/framer.css')).toContain('#playground');
  expect(await get('/sitemap.xml')).toContain('https://navii.dev/framer');
});
