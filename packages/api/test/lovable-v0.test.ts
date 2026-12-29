import { expect, it } from 'vitest';
import { createApp } from '../src/app.js';

it('connects the Lovable and v0 catalogue card, page, demo and sitemap', async () => {
  const app = createApp();
  const get = async (path: string) => {
    const response = await app.request(path);
    expect(response.status).toBe(200);
    return response.text();
  };
  const catalogue = await get('/integrations');
  const card = catalogue.split('id="lovable-v0" href="/lovable-v0"')[1]?.split('</a>')[0];
  expect(card).toContain('/logos/lovable-v0.svg');
  expect(card?.match(/class="friend /g)).toHaveLength(4);
  expect(await get('/logos/lovable-v0.svg')).toContain('<svg');
  const html = await get('/lovable-v0');
  expect(html).toContain('Navii for <em>Lovable and v0</em>');
  expect(html).toContain('href="/integrations#lovable-v0"');
  expect(html).not.toContain('<summary');
  expect(html).toContain('/playgrounds/lovable-v0.js');
  expect(html).toContain('/playgrounds/lovable-v0.css');
  const picker = await get('/playgrounds/lovable-v0.js');
  expect(picker).toContain('navii-avatar-group.json');
  expect(picker).toContain('https://v0.app/');
  expect(picker).not.toContain('/chat/api/open');
  expect(picker).toContain('https://lovable.dev/#prompt=');
  expect(await get('/playgrounds/lovable-v0.css')).toContain('#playground');
  expect(await get('/sitemap.xml')).toContain('https://navii.dev/lovable-v0');
});
