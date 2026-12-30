import { describe, expect, it } from 'vitest';
import { PROFESSION_IDS, createAvatar } from '@usenavii/core';
import { createApp } from '../src/app.js';
import { avatar, face } from '../demos/studioAvatar.js';

import { copyValue } from '../demos/studioCopy.js';

const app = createApp();
const state = { ...face('Ama'), size: 320, background: 'none', animated: true };

describe('Studio', () => {
  it('copies hosted embeds and preserves animation only for formats that support it', () => {
    const base = 'https://api.navii.dev';
    for (const job of ['', 'developer']) {
      const model = { ...state, job };
      const { path, svg } = avatar(model);
      const copy = (format: string) => copyValue(format, model, base);
      expect(copy('url')).toBe(base + path);
      expect(copy('html')).toBe('<img src="' + base + path.replaceAll('&', '&amp;') + '" alt="Avatar" />');
      expect(copy('svg')).toBe(svg);
      const still = avatar({ ...model, animated: false }).svg;
      expect(copy('figma')).toBe(still);
      expect(copy('png')).toBe(still);
      expect(model.animated).toBe(true);
    }
  });

  it('reserves all five panels before hydration and keeps style choices outside Details', async () => {
    const html = await (await app.request('/builder')).text();
    const editor = html.slice(html.indexOf('id="customize"'), html.indexOf('</section></main>'));
    expect(editor).toMatch(/<h1>Build your Navii<\/h1>\s*<div class="tabs">/);
    for (const page of ['Look', 'Face', 'Style', 'Adjust', 'Details']) {
      expect(editor).toContain(`data-page="${page}"`);
      expect(editor).toContain(`id="${page}"`);
    }
    const style = editor.slice(editor.indexOf('id="Style"'), editor.indexOf('id="Adjust"'));
    for (const name of ['topper', 'antenna', 'outfit']) expect(style).toContain(`data-${name}=`);
  });

  it('exports each fine adjustment at both ends of its range', async () => {
    for (const [key, ends] of Object.entries({
      hueShift: [-30, 30],
      bodyScale: [0.92, 1.08],
      eyeGapShift: [-2, 2],
      mouthCurveScale: [0.85, 1.15],
      antennaTilt: [-8, 8],
    })) {
      for (const value of ends) {
        const preview = avatar({ ...state, job: '', antenna: 'classic', [key]: value });
        expect(preview.path).toContain(key + '=' + value);
        expect(await (await app.request(preview.path)).text()).toEqual(preview.svg);
      }
    }
  });

  it('uses the classic identity for all professions and matches every exported URL', async () => {
    for (const job of PROFESSION_IDS) {
      const preview = avatar({ ...state, job });
      expect(preview.svg).toEqual(
        createAvatar(state.seed, {
          size: state.size,
          animated: true,
          job,
          background: 'none',
          professionParts: { classic: true },
        }),
      );
      expect(await (await app.request(preview.path)).text()).toEqual(preview.svg);
    }
  });

  it('matches the landing page when opened from a seeded profession link', () => {
    for (const seed of ['Derrick', 'Aria', 'Ama']) {
      const preview = avatar({ ...face(seed), job: 'chef', background: 'auto', size: 320 });
      expect(preview.svg).toEqual(
        createAvatar(seed, { job: 'chef', size: 320, professionParts: { classic: true } }),
      );
    }
  });

  it('keeps edited parts and restores outfit controls when the profession is removed', async () => {
    const changes = {
      ...state,
      ...face('A%20 / 猫'),
      body: 'pear',
      mouth: 'wave',
      eyes: 'wink',
      paletteId: 'mint',
      accessory: 'glasses',
      topper: 'cap',
      outfit: 'bowtie',
      hueShift: 12,
    };
    for (const job of ['pilot', 'teacher', '']) {
      const preview = avatar({ ...changes, job });
      expect(preview.path.includes('outfit=bowtie')).toBe(!job);
      expect(preview.path).toContain('eyes=wink');
      expect(preview.path).toContain('palette=mint');
      expect(await (await app.request(preview.path)).text()).toEqual(preview.svg);
    }
  });
});
