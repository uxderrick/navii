import './galleries.css';
import { createAvatar, selectAvatar } from '@usenavii/core';

const root = document.querySelector('[data-gallery]');
const seed = root.querySelector('#seed');
const cards = [...root.querySelectorAll('article')];
const jobs = root.dataset.gallery === 'professions';
const search = root.querySelector('input[type=search]');
const industry = root.querySelector('select');
const notice = root.querySelector('#notice');
const name = () => seed.value.trim().toWellFormed() || 'Aria';
let previous = 'Aria';
let timer;

function draw() {
  clearTimeout(timer);
  const value = name();
  const params = new URLSearchParams({ seed: value });
  root.querySelector('#other').hash = params;
  if (previous === value) return;
  for (const card of cards) {
    const id = card.dataset.id;
    const options = jobs ? { job: id, professionParts: { classic: true } } : { packs: [id] };
    const image = card.querySelector(jobs ? 'img' : 'img:nth-child(2)');
    image.src = 'data:image/svg+xml,' + encodeURIComponent(createAvatar(value, { ...options, size: 320 }));
    for (const link of card.querySelectorAll('a')) link.hash = root.dataset.gallery + '/' + id + '?' + params;
  }
  previous = value;
}

function filter() {
  const term = search.value.trim().toLowerCase();
  const match = term && selectAvatar('demo', { job: term }).profession;
  let count = 0;
  for (const card of cards) {
    const { id, group } = card.dataset;
    const label = card.querySelector('h2').textContent.toLowerCase();
    card.hidden = Boolean((industry.value && industry.value !== group) ||
      (term && match !== id && !label.includes(term) && !id.includes(term)));
    if (!card.hidden) count++;
  }
  root.querySelector('#results').textContent = count + ' professions';
  root.querySelector('#empty').hidden = count > 0;
}

if (jobs) {
  search.oninput = industry.onchange = filter;
  root.querySelector('#empty button').onclick = () => {
    industry.value = search.value = '';
    filter();
    search.focus();
  };
  filter();
}
seed.oninput = () => {
  clearTimeout(timer);
  timer = setTimeout(draw, 120);
};
seed.onchange = draw;
root.querySelector('#randomize').onclick = () => {
  const names = ['Ama','Remi','Kweku','Zara','Ivy','Maya','Noah','Leo'].filter(n => n !== name());
  seed.value = names[Math.floor(Math.random() * names.length)];
  draw();
};
let dismissal;
root.querySelector('.catalog').onclick = async event => {
  const button = event.target.closest('button');
  if (!button) return;
  draw();
  const id = button.closest('article').dataset.id;
  const params = new URLSearchParams({ size: '320', ...(jobs ? { job: id, identity: 'classic' } : { packs: id }) });
  const url = root.dataset.api + '/avatar/' + encodeURIComponent(name()).replaceAll('%25','%2525') + '.svg?' + params;
  try {
    await navigator.clipboard.writeText(url);
    clearTimeout(dismissal);
    notice.textContent = 'Avatar URL copied';
    dismissal = setTimeout(() => { notice.textContent = ''; }, 1800);
  } catch {
    prompt('Copy avatar URL', url);
  }
};
function init() {
  seed.value = (new URLSearchParams(location.hash.slice(1)).get('seed') || 'Aria').slice(0,64);
  draw();
}
window.addEventListener('hashchange', init);
init();
