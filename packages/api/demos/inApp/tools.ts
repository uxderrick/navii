import { renderAvatar } from '@usenavii/core';
import { toolAvatar, toolOptions, toolSnippet } from '../../src/toolAvatar.js';
import './tools.css';

declare function highlightCode(target: HTMLElement, source: string): void;

export function mountTools(mascot: HTMLImageElement, generator: HTMLInputElement) {
  const field = document.querySelector<HTMLInputElement>('#tool-name')!;
  const output = document.querySelector<HTMLElement>('#tool-js code')!;
  const layers = document.querySelectorAll<HTMLImageElement>('#figma .layer img');
  const generate = document.querySelector<HTMLButtonElement>('#fill-layers')!;
  const status = document.getElementById('layer-status')!;
  const preview = document.querySelector<HTMLImageElement>('#tool-output')!;
  const name = document.getElementById('layer-name')!;
  let batch = 0;

  function draw() {
    const seed = field.value.trim() || generator.defaultValue;
    const options = toolOptions(new URL(mascot.src).searchParams);
    const portrait = (id: string) => 'data:image/svg+xml,' + encodeURIComponent(renderAvatar(toolAvatar(id, options)));
    name.textContent = seed;
    preview.alt = 'Avatar for ' + seed;
    preview.src = portrait(seed);
    layers[0]!.src = preview.src;
    if (batch) {
      layers.forEach((layer, index) => {
        if (!index) return;
        layer.src = portrait(seed + ':' + batch + ':' + index);
        layer.hidden = false;
      });
    }
    highlightCode(output, toolSnippet(seed, options));
  }

  generate.onclick = () => {
    batch++;
    draw();
    generate.querySelector('span')!.textContent = 'Generate again';
    status.textContent = 'Three layers filled. Set ' + batch + '.';
  };
  field.oninput = draw;
  function sync() {
    field.value = generator.value.trim() || generator.defaultValue;
    draw();
  }
  mascot.addEventListener('avatar-change', sync);
  sync();
}
