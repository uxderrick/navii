import { createRoot } from 'react-dom/client';
import { examples, examplePeople, exampleTemplates, fillTemplate, formats } from '../src/landingTemplates.js';
import { ChoiceMenu } from './inApp/ChoiceMenu.js';
import { TeamPage } from './ui/pages/TeamPage.js';
import { renderAvatar } from '@usenavii/core';
import { toolAvatar, toolOptions } from '../src/toolAvatar.js';
import { Preview, previewPeople } from './inApp/Preview.js';
import './inApp/playground.css';
import { mountGenerator } from './inApp/generator.js';
import { mountTools } from './inApp/tools.js';

declare function highlightCode(target: HTMLElement, source: string): void;

const section = document.getElementById('install')!;
const mascot = document.querySelector<HTMLImageElement>('#mascot')!;
const generatorName = document.querySelector<HTMLInputElement>('#avatar-name')!;
mountGenerator(mascot, generatorName);
mountTools(mascot, generatorName);
let avatar = new URL(mascot.src).searchParams;
let templates = exampleTemplates(section.dataset.api!, avatar);
const stage = document.getElementById('app-demo')!;
const preview = createRoot(stage);
const drawer = section.querySelector<HTMLDialogElement>('#app-drawer')!;
const trigger = document.getElementById('app-code')!;
const menu = createRoot(document.getElementById('app-format')!);
const seed = section.querySelector<HTMLInputElement>('#seed-input')!;
const motion = section.querySelector<HTMLButtonElement>('#animated-toggle')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const input = section.querySelector('textarea')!;
const display = section.querySelector<HTMLElement>('#code-display code')!;
const picker = createRoot(document.getElementById('usecases')!);
const choices = Object.fromEntries(examples.map(item => [item.id, item.label]));
const links = section.querySelectorAll<HTMLElement>('[data-pv]');
let example = examples[0]!;
let format: keyof typeof formats = 'html';
let timer: number;

function currentName() {
  return seed.value.trim() || generatorName.defaultValue;
}

function fill(template: string, animate = motion.getAttribute('aria-checked') === 'true') {
  return fillTemplate(template, currentName(), animate);
}

function renderPreview() {
  const urls = templates[example.id]!.urls.map(url => reduced.matches ? fill(url, false) : fill(url));
  preview.render(<Preview key={example.id} example={{ ...example, people: examplePeople(example, avatar) }} urls={urls} seed={currentName()}/>);
}

function updateCode() {
  input.value = fill(templates[example.id]![format]);
  input.scrollTop = 0;
  highlightCode(display, input.value);
}

function chooseFormat(next: keyof typeof formats) {
  format = next;
  menu.render(<ChoiceMenu label="Code format" container={drawer} options={formats} value={format} change={chooseFormat}/>);
  updateCode();
}

function showExample(next: typeof example) {
  example = next;
  picker.render(<ChoiceMenu label="Example" options={choices} value={next.id}
    change={id => showExample(examples.find(item => item.id === id)!)}/>);
  for (const link of links) link.hidden = link.dataset.pv !== next.id;
  stage.dataset.example = next.id;
  updateCode();
  renderPreview();
}

motion.onclick = () => {
  motion.setAttribute('aria-checked', String(motion.getAttribute('aria-checked') !== 'true'));
  updateCode();
  renderPreview();
};
reduced.addEventListener('change', renderPreview);
function schedulePreview() {
  clearTimeout(timer);
  timer = window.setTimeout(renderPreview, 140);
}
seed.oninput = () => { updateCode(); schedulePreview(); };
input.oninput = () => {
  highlightCode(display, input.value);
  const match = input.value.match(/\/avatar\/([^?\s'"<>]+?)\.svg\?/);
  if (!match) return;
  try { seed.value = decodeURIComponent(match[1]!.replaceAll('%2525', '%25')); } catch { return; }
  schedulePreview();
};
input.onscroll = () => {
  display.parentElement!.scrollTop = input.scrollTop;
  display.parentElement!.scrollLeft = input.scrollLeft;
};

const actions = section.querySelector<HTMLElement>('.app-actions')!;
const closeCode = document.getElementById('app-close')!;
function setCodeOpen(open: boolean) {
  actions.inert = stage.inert = open;
  trigger.setAttribute('aria-expanded', String(open));
  // The close button starts offscreen during the slide. Native autofocus scrolls the page.
  drawer.open = open;
  if (open && matchMedia('(max-width:840px)').matches) {
    const sheet = drawer.querySelector<HTMLElement>('.app-sheet')!;
    sheet.scrollTop = 0;
    const { top, bottom } = sheet.getBoundingClientRect();
    if (top < 76 || bottom > innerHeight) window.scrollBy({ top: top - 80, behavior: 'instant' });
  }
  (open ? closeCode : trigger).focus({ preventScroll: true });
}

trigger.onclick = () => setCodeOpen(true);
closeCode.onclick = () => setCodeOpen(false);
drawer.onclick = event => { if (event.target === drawer) setCodeOpen(false); };
drawer.onkeydown = event => {
  if (event.key === 'Escape' && !event.defaultPrevented && !drawer.querySelector('[role="menu"]')) {
    event.preventDefault();
    setCodeOpen(false);
  }
};

const teamPreview = createRoot(document.getElementById('team-preview')!);
const directory = examples.find(item => item.id === 'team')!;
function renderTeam() {
  const name = generatorName.value.trim() || generatorName.defaultValue;
  const urls = templates[directory.id]!.urls.map(url => fillTemplate(url, name, false));
  urls[0] = 'data:image/svg+xml,' + encodeURIComponent(renderAvatar(toolAvatar(name, toolOptions(avatar))));
  const users = previewPeople({
    example: { ...directory, people: examplePeople(directory, avatar) }, urls, seed: name,
  });
  teamPreview.render(<TeamPage users={users}/>);
}

function syncAvatar() {
  avatar = new URL(mascot.src).searchParams;
  templates = exampleTemplates(section.dataset.api!, avatar);
  seed.value = generatorName.value.trim() || generatorName.defaultValue;
  updateCode();
  renderPreview();
  renderTeam();
}
renderTeam();
mascot.addEventListener('avatar-change', syncAvatar);
seed.value = generatorName.value.trim() || generatorName.defaultValue;
chooseFormat(format);
showExample(example);
