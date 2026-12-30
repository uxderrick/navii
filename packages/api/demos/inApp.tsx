import { createRoot } from 'react-dom/client';
import { examples, exampleTemplates, fillTemplate, formats } from '../src/landingTemplates.js';
import { ChoiceMenu } from './inApp/ChoiceMenu.js';
import { Preview } from './inApp/Preview.js';
import './inApp/playground.css';

declare function highlightCode(target: HTMLElement, source: string): void;

const section = document.getElementById('install')!;
const templates = exampleTemplates(section.dataset.api!);
const preview = createRoot(document.getElementById('app-demo')!);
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

function fill(template: string, animate = motion.getAttribute('aria-checked') === 'true') {
  return fillTemplate(template, seed.value.trim() || seed.defaultValue, animate);
}

function renderPreview() {
  const urls = templates[example.id]!.urls.map(url => reduced.matches ? fill(url, false) : fill(url));
  preview.render(<Preview key={example.id} example={example} urls={urls}/>);
}

function updateCode() {
  input.value = fill(templates[example.id]![format]);
  input.scrollTop = 0;
  highlightCode(display, input.value);
}

function chooseFormat(next: keyof typeof formats) {
  format = next;
  menu.render(<ChoiceMenu label="Code format" options={formats} value={format} change={chooseFormat}/>);
  updateCode();
}

function showExample(next: typeof example) {
  example = next;
  picker.render(<ChoiceMenu label="Example" options={choices} value={next.id}
    change={id => showExample(examples.find(item => item.id === id)!)}/>);
  for (const link of links) link.hidden = link.dataset.pv !== next.id;
  section.style.setProperty('--app-tint', next.tint);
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
  try { seed.value = decodeURIComponent(match[1]!); } catch { return; }
  schedulePreview();
};
input.onscroll = () => {
  display.parentElement!.scrollTop = input.scrollTop;
  display.parentElement!.scrollLeft = input.scrollLeft;
};

const narrow = matchMedia('(max-width:840px)');
const tabs = section.querySelectorAll<HTMLButtonElement>('[role=tab]');
function showTab(active: number) {
  tabs.forEach((tab, i) => {
    const panel = document.getElementById(tab.getAttribute('aria-controls')!)!;
    tab.setAttribute('aria-selected', String(i === active));
    tab.tabIndex = i === active ? 0 : -1;
    panel.hidden = narrow.matches && i !== active;
    if (narrow.matches) {
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
    } else {
      panel.removeAttribute('role');
      panel.removeAttribute('aria-labelledby');
    }
  });
}
tabs.forEach((tab, i) => {
  tab.onclick = () => showTab(i);
  tab.onkeydown = event => {
    const next = ({ArrowLeft:1-i, ArrowRight:1-i, Home:0, End:1} as Record<string, number>)[event.key];
    if (next === undefined) return;
    event.preventDefault();
    showTab(next);
    tabs[next]!.focus();
  };
});
narrow.addEventListener('change', () => showTab(0));
showTab(0);
chooseFormat(format);
showExample(example);
