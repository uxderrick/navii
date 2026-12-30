import { PROFESSION_GROUPS, PROFESSION_IDS, type Profession } from '@usenavii/core';
import { title } from './mockData.js';

type Choice = { label: string; roles: readonly Profession[] };

export function professionPicker(onChange: (jobs: readonly Profession[]) => void) {
  const input = document.querySelector<HTMLInputElement>('#profession')!;
  const menu = document.getElementById('options')!;
  const panel = document.getElementById('choices')!;
  const empty = document.getElementById('no-match')!;
  const choices: Choice[] = [
    { label: 'All professions', roles: PROFESSION_IDS },
    ...Object.entries(PROFESSION_GROUPS).map(([label, roles]) => ({ label, roles })),
    ...[...PROFESSION_IDS].sort().map(job => ({ label: title(job), roles: [job] })),
  ];
  let selected = choices[0]!;
  let matches = choices;
  let active = 0;

  function highlight(index: number) {
    active = index;
    const option = menu.children[index];
    for (const child of Array.from(menu.children)) child.classList.toggle('active', child === option);
    if (option) {
      input.setAttribute('aria-activedescendant', option.id);
      option.scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  }
  function close() {
    panel.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    input.value = selected.label;
  }
  function choose(item: Choice) {
    selected = item;
    close();
    onChange(item.roles);
  }
  function start() {
    input.value = '';
    open();
  }
  function open(query = '') {
    const term = query.trim().toLowerCase();
    matches = choices.filter(c => c.label.toLowerCase().includes(term));
    menu.replaceChildren();
    for (const [i, item] of matches.entries()) {
      const option = document.createElement('div');
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', String(item === selected));
      option.id = 'choice-' + i;
      option.textContent = item.label;
      if (item.roles.length > 1) {
        const count = document.createElement('small');
        count.textContent = String(item.roles.length);
        option.append(count);
      }
      option.onclick = () => choose(item);
      menu.append(option);
    }
    empty.hidden = matches.length !== 0;
    input.setAttribute('aria-expanded', 'true');
    panel.hidden = false;
    highlight(Math.max(0, matches.indexOf(selected)));
  }

  menu.onmousedown = event => event.preventDefault();
  input.onblur = close;
  input.onclick = () => { if (panel.hidden) start(); };
  input.onfocus = () => input.select();
  input.oninput = () => open(input.value);
  input.onkeydown = event => {
    if (event.isComposing) return;
    if (event.key === 'Escape') { close(); return; }
    if (panel.hidden && event.key.length === 1 && !event.metaKey && !event.ctrlKey) input.select();
    if (event.key === 'Enter') {
      const item = matches[active];
      if (panel.hidden) start();
      else if (item) choose(item);
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    if (panel.hidden) start();
    else if (matches.length) highlight((active + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length);
  };
  close();
}
