import { createRoot } from 'react-dom/client';
import { renderAvatarInner } from '@usenavii/core';
import { ChoiceMenu } from './ChoiceMenu.js';
import { toolAvatar, toolOptions } from '../../src/toolAvatar.js';
import './generator.css';

export function mountGenerator(mascot: HTMLImageElement, name: HTMLInputElement) {
  const select = document.querySelector<HTMLSelectElement>('#avatar-style')!;
  const active = document.getElementById('active-style')!;
  const menu = createRoot(document.getElementById('style-menu')!);
  const options = Object.fromEntries(Array.from(select.options, item => [item.value, item.text]));
  const groups = Object.fromEntries(Array.from(select.querySelectorAll('optgroup'), group =>
    [group.querySelector('option')!.value, group.label]));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const figure = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  figure.classList.add('figure');
  figure.setAttribute('role', 'img');
  figure.setAttribute('viewBox', '0 0 100 100');
  mascot.after(figure);
  const passenger = document.getElementById('passenger')!;

  function choose(value: string) {
    select.value = value;
    select.dispatchEvent(new Event('change'));
  }

  function update() {
    const style = select.selectedOptions[0]!.text;
    if (active.textContent !== style) active.textContent = style;
    menu.render(<ChoiceMenu label="All styles" triggerText="All styles" options={options} groups={groups} value={select.value} change={choose}/>);
    const look = toolOptions(new URL(mascot.src).searchParams);
    const spec = toolAvatar(name.value.trim() || name.defaultValue, look);
    const art = renderAvatarInner(spec);
    // Each inline copy needs its own gradient and clip-path IDs.
    for (const [target, prefix] of [[figure, 'preview'], [passenger, 'boat']] as const) {
      target.classList.toggle('plate', Boolean(spec.bgColor) || spec.renderMode === 'workspace-glyph');
      target.innerHTML = art.replaceAll('id="navii-', 'id="' + prefix + '-navii-')
        .replaceAll('url(#navii-', 'url(#' + prefix + '-navii-');
    }
    figure.setAttribute('aria-label', mascot.alt);
    if (!motion.matches && mascot.hidden) {
      figure.animate([{ transform:'scale(.94)' }, { transform:'scale(1.04)' }, { transform:'none' }], { duration:300 });
    }
    mascot.hidden = true;
    select.hidden = true;
  }

  update();
  select.labels?.[0]?.addEventListener('click', event => {
    event.preventDefault();
    document.querySelector<HTMLButtonElement>('#style-menu button')?.focus();
  });
  mascot.addEventListener('avatar-change', update);
  const area = document.querySelector<HTMLElement>('.generator')!;
  area.addEventListener('pointermove', event => {
    if (motion.matches || event.pointerType !== 'mouse') return;
    const rect = figure.getBoundingClientRect();
    const dx = event.clientX - rect.left - rect.width / 2;
    const dy = event.clientY - rect.top - rect.height / 2;
    const length = Math.max(110, Math.hypot(dx, dy));
    figure.style.setProperty('--eye-x', 1.4 * dx / length + 'px');
    figure.style.setProperty('--eye-y', dy / length + 'px');
  });
  area.addEventListener('pointerleave', () => {
    figure.style.removeProperty('--eye-x');
    figure.style.removeProperty('--eye-y');
  });
}
