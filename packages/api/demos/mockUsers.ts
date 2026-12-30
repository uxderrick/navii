import { createRng, type Profession } from '@usenavii/core';
import { professionPicker } from './professionPicker.js';
import { serialize, shuffleSeed, users } from './mockData.js';

const byId = <T extends HTMLElement = HTMLButtonElement>(id: string) => document.getElementById(id) as T;
const count = byId<HTMLInputElement>('count');
const gallery = byId<HTMLElement>('gallery');
let roles: readonly Profession[] | undefined;
const table = byId<HTMLTableElement>('data');
const body = byId<HTMLTableSectionElement>('people');
const code = byId<HTMLPreElement>('code');
const status = byId<HTMLElement>('status');
const selectors = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-format]'));
// Seed the demo's local generator once. Its draws are only for fictional profiles.
const rng = createRng(crypto.getRandomValues(new Uint32Array(4)).join('-'));
const draw = () => rng.int(2 ** 32);
let seed = shuffleSeed(undefined, draw);
let format = 'gallery';
let rows = users(seed, Number(count.value));
professionPicker(jobs => { roles = jobs; refresh(); });

function exportFormat() {
  return format === 'gallery' || format === 'table' ? 'json' : format;
}

function portraits() {
  gallery.replaceChildren();
  for (const person of rows) {
    const profile = document.createElement('a');
    profile.href = person.avatar;
    profile.target = '_blank';
    profile.rel = 'noopener';
    profile.setAttribute('aria-label', person.name + ', ' + person.job + ', open SVG');
    const image = new Image(120, 120);
    image.alt = '';
    image.loading = 'lazy';
    image.src = person.avatar.replace('https://navii.dev', '');
    const name = document.createElement('strong');
    name.textContent = person.name;
    const detail = document.createElement('span');
    detail.textContent = person.job;
    profile.append(image, name, detail);
    gallery.append(profile);
  }
}

function render() {
  const showTable = format === 'table';
  const showGallery = format === 'gallery';
  gallery.hidden = !showGallery;
  table.hidden = !showTable;
  code.hidden = showTable || showGallery;
  status.textContent = '';
  const output = exportFormat();
  byId('copy').textContent = 'Copy ' + (output === 'react' ? 'React' : output.toUpperCase());
  byId('download').textContent = 'Download ' + (output === 'react' ? 'JSX' : output.toUpperCase());
  for (const button of selectors) button.setAttribute('aria-pressed', String(button.dataset.format === format));
  if (showGallery) return portraits();
  if (!showTable) {
    code.textContent = serialize(rows, format);
    code.scrollTop = code.scrollLeft = 0;
    return;
  }
  body.replaceChildren();
  for (const person of rows) {
    const row = body.insertRow();
    const identity = row.insertCell();
    const image = new Image(48, 48);
    image.alt = '';
    image.loading = 'lazy';
    image.src = person.avatar.replace('https://navii.dev', '');
    const name = document.createElement('strong');
    name.textContent = person.name;
    const email = document.createElement('span');
    email.textContent = person.email;
    name.append(email);
    identity.append(image, name);
    row.insertCell().textContent = person.job;
    row.insertCell().textContent = person.email;
    const link = document.createElement('a');
    link.href = person.avatar;
    link.textContent = 'SVG ↗';
    link.setAttribute('aria-label', person.name + ' avatar SVG');
    link.target = '_blank';
    link.rel = 'noopener';
    row.insertCell().append(link);
  }
  byId<HTMLElement>('scroll').scrollTop = 0;
}

function refresh() {
  const valid = count.validity.valid;
  byId('minus').disabled = valid && count.valueAsNumber <= 5;
  byId('plus').disabled = valid && count.valueAsNumber >= 100;
  for (const id of ['copy', 'download', 'shuffle']) byId(id).disabled = !valid;
  byId<HTMLElement>('error').hidden = valid;
  if (!valid) { status.textContent = ''; return; }
  rows = users(seed, count.valueAsNumber, roles);
  render();
}

for (const button of selectors) button.onclick = () => { format = button.dataset.format!; render(); };
count.oninput = refresh;
byId('minus').onclick = () => { count.stepDown(); refresh(); };
byId('plus').onclick = () => { count.stepUp(); refresh(); };
byId('shuffle').onclick = () => { seed = shuffleSeed(seed, draw); refresh(); status.textContent = 'Generated ' + rows.length + ' new users'; };
byId('copy').onclick = async () => {
  const data = serialize(rows, format);
  const output = exportFormat();
  try {
    await navigator.clipboard.writeText(data);
    document.dispatchEvent(new CustomEvent('navii:mock_copy', { detail: output }));
    if (data === serialize(rows, format)) status.textContent = 'Copied ' + rows.length + ' users';
  } catch {
    status.textContent = 'Clipboard unavailable. Use Download.';
  }
};
byId('download').onclick = () => {
  const output = exportFormat();
  const ext = output === 'react' ? 'jsx' : output;
  const type = ext === 'jsx' ? 'text/plain' : ext === 'json' ? 'application/json' : 'text/csv';
  const url = URL.createObjectURL(new Blob([serialize(rows, format)], { type }));
  const link = document.createElement('a');
  link.download = 'users.' + ext;
  link.href = url;
  link.click();
  document.dispatchEvent(new CustomEvent('navii:mock_download', { detail: output }));
  setTimeout(() => URL.revokeObjectURL(url), 30000);
};
refresh();
