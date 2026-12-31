import './studio.css';
import { snippet, mountCopy } from './studioCopy.js';
import { mountAdjustments } from './studioAdjust.js';
import { face, avatar } from './studioAvatar.js';
import { BUILT_IN_PACKS, selectAvatar, PROFESSION_IDS } from '@usenavii/core';
const svg = (s = state) => avatar(s).svg;
const $ = (s) => document.querySelector('.studio ' + s),
  q = (s, v) => ($(s).innerHTML = v);
const icons = {
  down: 'M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  undo: 'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',
  redo: 'M15 5l6 6-6 6m6-6H10a6 6 0 0 0-6 6v2',
  reset: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  chevron: 'm6 9 6 6 6-6',
  close: 'M5 5l14 14M5 19 19 5',
  no: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M6 6l12 12',
};
const ic = (k) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="' +
  icons[k] +
  '"/></svg>';
const enc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
const preset = {
  background: 'none',
  topper: 'none',
  outfit: 'none',
  antenna: 'none',
  size: 512,
  animated: false,
  seed: 'Derrick',
  job: 'chef',
  paletteId: 'violet',
  body: 'orb',
  eyes: 'wink',
  mouth: 'smile',
  accessory: 'none',
  bg: '#ffefc9',
};
let state = { ...preset },
  hist = [],
  future = [],
  page = 'Look',
  activeTab = 'url';
const jobs = ['', 'developer', 'chef', 'doctor', 'pilot'];
const colors = {
  coral: '#ff6664',
  peach: '#ff9740',
  butter: '#ffce44',
  mint: '#4fd9a6',
  cyan: '#49cce5',
  sky: '#5f9afd',
  violet: '#bc88fa',
  rose: '#fa80ac',
  slate: '#8492ad',
  lime: '#afd72d',
  forest: '#20af64',
  plum: '#9a5ae9',
  teal: '#0cb9ac',
  fuchsia: '#df4ac5',
  lavender: '#8861fd',
  indigo: '#6366f1',
  charcoal: '#374151',
  terracotta: '#c2410c',
  aqua: '#0891b2',
  amber: '#f59e0b',
  navy: '#1e3a8a',
  sand: '#eab308',
};
const bodies = ['orb', 'tall', 'pear', 'pebble', 'dumpling', 'wisp', 'squat', 'taro'],
  eyes = ['round', 'wink', 'star', 'heart', 'sleepy', 'wide', 'squint', 'oval', 'dot', 'cross'],
  mouths = ['smile', 'grin', 'open', 'flat', 'smirk', 'awe', 'tongue', 'tooth', 'wave', 'dot'],
  extras = ['none', 'glasses', 'blush', 'freckles', 'sparkle', 'eyepatch', 'mole'];
const cap = (a) => (a ? a[0].toUpperCase() + a.slice(1).replaceAll('-', ' ') : 'None');
function change(diff) {
  hist.push(state);
  if (hist.length > 100) hist.shift();
  future = [];
  state = { ...state, ...diff };
  render();
}
const button = (field, x, detail, labels = false) => {
  const selected = state[field] === x && !(state.job && Object.hasOwn(wardrobe, field));
  const item =
    '<button aria-pressed="' +
    selected +
    '" aria-label="' +
    cap(x) +
    '" title="' +
    cap(x) +
    '" class="thumb ' +
    (selected ? 'selected' : '') +
    (x && x !== 'none' ? '' : ' no') +
    '" data-field="' +
    field +
    '" data-value="' +
    x +
    '">' +
    (x && x !== 'none'
      ? '<img alt="" src="' + enc(svg({ ...state, [field]: x, ...detail })) + '">'
      : ic('no')) +
    '</button>';
  return labels ? '<div class="entry">' + item + '<label>' + cap(x) + '</label></div>' : item;
};
const group = (label, extra, items) =>
  '<div class="group"><div class="row"><h2>' + label + '</h2>' + extra + '</div>' + items + '</div>';
const browse = (name, t) => '<button data-open="' + name + '">' + t + ic('arrow') + '</button>';
const thumbs = (field, list, detail = {}, labels = false) =>
  '<div class="thumbs ' +
  (labels ? '' : 'shapes') +
  '">' +
  list.map((x) => button(field, x, detail, labels)).join('') +
  '</div>';
const swatches = (bg = false, n = 9) =>
  '<div class="swatches">' +
  Object.entries(
    bg
      ? {
          Cream: '#ffefc9',
          Pink: '#ffe0e5',
          Mint: '#cdf7e7',
          Blue: '#d7eaff',
          Lilac: '#eee4ff',
          Peach: '#ffdfc5',
          Lime: '#eaf7bb',
          Gray: '#ededef',
          White: '#ffffff',
        }
      : colors,
  )
    .filter(
      ([key], i) =>
        i < n - 1 ||
        key === state.paletteId ||
        (i === n - 1 && (bg || Object.keys(colors).indexOf(state.paletteId) < n)),
    )
    .map(
      ([key, value]) =>
        '<button aria-pressed="' +
        (state[bg ? 'bg' : 'paletteId'] === (bg ? value : key)) +
        '" class="swatch ' +
        (state[bg ? 'bg' : 'paletteId'] === (bg ? value : key) ? 'selected' : '') +
        '" style="--fill:' +
        value +
        '" title="' +
        cap(key) +
        '" aria-label="' +
        cap(key) +
        '" data-field="' +
        (bg ? 'bg' : 'paletteId') +
        '" data-value="' +
        (bg ? value : key) +
        '"></button>',
    )
    .join('') +
  '</div>';
const sparkle =
  '<svg class="star" viewBox="0 0 40 40"><path fill="currentColor" d="M20 0Q22 18 40 20Q22 22 20 40Q18 22 0 20Q18 18 20 0"/></svg>';
function render() {
  const model = avatar(state);
  const current = document.activeElement.dataset;
  const restore = ['page', 'open', 'act', 'mood', 'field'].find((k) => current[k]);
  const selector = restore
    ? '[data-' +
      restore +
      '="' +
      current[restore] +
      '"]' +
      (restore === 'field' ? '[data-value="' + current.value + '"]' : '')
    : null;
  q(
    '#history',
    ['undo', 'redo']
      .map(
        (x, i) =>
          '<button title="' +
          cap(x) +
          '" aria-label="' +
          cap(x) +
          '" data-act="' +
          x +
          '" ' +
          ((i ? future : hist).length ? '' : 'disabled') +
          '>' +
          ic(x) +
          '</button>',
      )
      .join(''),
  );
  q(
    '.actions',
    '<a class="ink" download="navii.svg" href="' +
      enc(model.svg) +
      '">' +
      ic('down') +
      ' Download SVG</a><button class="soft copy-toggle" popovertarget="copy-options" data-act="copy">' +
      'Copy ' + ic('chevron') +
      '</button>',
  );
  $('.tabs').hidden = Boolean(state.pack);
  $('#choices').hidden = Boolean(state.pack);
  $('#pack-options').hidden = !state.pack;
  if (state.pack) {
    q('#Details', '');
    const packs = BUILT_IN_PACKS.map(({id, name}) =>
      `<option value="${id}" ${id === state.pack ? 'selected' : ''}>${name}</option>`).join('');
    q('#pack-options', `<label>Pack<select class="site-field">${packs}</select></label>` +
      group('Expression', '', '<div class="pack-moods">' +
        options('packMood', ['auto', 'happy', 'wink', 'neutral', 'sleepy', 'serious']) + '</div>') +
      outputControls() + '<a href="/packs">Browse packs →</a>');
    $('#pack-options a').hash = new URLSearchParams({ seed: state.seed });
    $('#pack-options select').onchange = e => {
      change({ pack: e.target.value });
      $('#pack-options select').focus({ preventScroll: true });
    };
  } else {
    q('#pack-options', '');
    renderParts();
  }
  if ($('#seed').value !== state.seed) $('#seed').value = state.seed;
  $('#scene').style.setProperty('--plate', state.bg);
  if (!$('#hero'))
    q(
      '#scene',
      sparkle +
        sparkle.replace('star', 'star s2') +
        sparkle.replace('star', 'star s3') +
        '<img id="hero" alt="">',
    );
  const preview = $('#hero');
  preview.alt = (state.pack ? cap(state.pack) : state.job ? cap(state.job) : 'Custom') + ' avatar';
  code(activeTab, model);
  const src = enc(model.svg);
  if (preview.getAttribute('src') !== src) preview.src = src;
  if (selector) $(selector)?.focus({ preventScroll: true });
}
function useName(seed) {
  change(face(seed));
}
$('.reset').insertAdjacentHTML('afterbegin', ic('reset'));

// Custom clothing and professional gear use different renderers.
function renderParts() {
  const focus = (arr, x, n) => (arr.slice(0, n).includes(x) ? arr.slice(0, n) : [...arr.slice(0, n - 1), x]);
  const chosen = (field, values, count) => thumbs(field, focus(values, state[field], count), { job: '' });
  q(
    '#Look',
    group(
      'Profession',
      browse('job', 'All ' + PROFESSION_IDS.length),
      thumbs('job', focus(jobs, state.job, 5), {}, true),
    ) +
      group('Body shape', browse('body', 'All 8'), chosen('body', bodies, 6)) +
      group('Color', browse('paletteId', 'All colors'), swatches()),
  );
  q(
    '#Face',
    group('Eyes', browse('eyes', 'All eyes'), chosen('eyes', eyes, 6)) +
      group('Mouth', browse('mouth', 'All mouths'), chosen('mouth', mouths, 6)) +
      group(
        'Expression',
        '',
        ['happy', 'serious', 'sleepy', 'wink', 'neutral']
          .map((m) => '<button class="soft mood" data-mood="' + m + '">' + cap(m) + '</button>')
          .join(''),
      ),
  );
  q(
    '#Details',
    group('Accessories', browse('accessory', 'All accessories'), chosen('accessory', extras, 6)) +
      group('Preview background', '', swatches(true)) +
      outputControls(),
  );
  q('#Style', stylePanel());
  showPage(page);
  syncAdjustments(state, colors[state.paletteId]);
}

const wardrobe = { topper: 'Headwear', antenna: 'Antenna', outfit: 'Outfit' };
function styleChoices(field, limit) {
  const items = $('#Style').dataset[field].split(',');
  const list = limit ? items.slice(0, 6) : items;
  if (limit && !list.includes(state[field])) list[5] = state[field];
  const detail = { job: '' };
  if (field === 'topper') detail.antenna = 'none';
  if (field === 'antenna') detail.topper = 'none';
  return thumbs(field, list, detail, !limit);
}
function stylePanel() {
  const rows = Object.entries(wardrobe).map(([field, label]) => {
    const count = $('#Style').dataset[field].split(',').length;
    return group(label, count > 6 ? browse(field, 'All ' + count) : '', styleChoices(field, true));
  });
  return rows.join('');
}
// Keep the same grid track, focus target and animated preview across tabs.
function showPage(name) {
  page = name;
  for (const tab of $('.tabs').querySelectorAll('[data-page]')) {
    const active = tab.dataset.page === name;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-pressed', String(active));
    $('#' + tab.dataset.page).inert = !active;
  }
}
const sizes = [32, 48, 64, 96, 128, 192, 256, 320, 480, 512, 1024];
function options(field, values) {
  return values
    .map(
      (value) =>
        `<button data-field="${field}" data-value="${value}" aria-pressed="${state[field] === value}">${field === 'size' ? value : cap(value)}</button>`,
    )
    .join('');
}
function outputControls() {
  const common = [64, 128, 256, 512];
  if (!common.includes(state.size)) common.splice(0, 1, state.size);

  return group(
    'Export',
    `<label class="motion">Animation<button id="f-animated" role="switch" aria-label="Animation" aria-checked="${state.animated}" data-act="animate"></button></label>`,
    `
    <div class="setting"><span>Background</span>
      <div class="segments" role="group" aria-label="Export background">${options('background', ['auto', 'none', 'solid', 'ring'])}</div>
    </div>
    <div class="setting"><span>Size (px)</span>
      <div class="segments" role="group" aria-label="Size in pixels">${options(
        'size',
        common.sort((a, b) => a - b),
      )}
        <button data-open="size" aria-label="All sizes">•••</button>
      </div>
    </div>`,
  );
}
const syncAdjustments = mountAdjustments($('#Adjust'), {
  change,
  preview(diff) {
    const model = avatar({ ...state, ...diff });
    $('#hero').src = enc(model.svg);
    code(activeTab, model);
  },
  chooseAntenna() {
    showPage('Style');
    $('#Style [data-field=antenna][data-value=classic]').focus();
  },
});
const dialog = $('dialog');
q('#close', ic('close'));
$('#close').onclick = () => dialog.close();
function search() {
  const term = $('.search').value.trim().toLowerCase();
  const match = term && selectAvatar('demo', { job: term }).profession;
  const category = $('#category').value;
  const matches = [...$('#catalog').options].filter(
    (o) =>
      (!category || category === o.dataset.group) &&
      (o.value === match || o.text.toLowerCase().includes(term) || cap(o.value).toLowerCase().includes(term)),
  );
  q(
    '#body',
    matches.length
      ? thumbs(
          'job',
          matches.map((o) => o.value),
          {},
          true,
        )
      : '<p role="status">No matches. Try another job title.</p>',
  );
}
$('.search').oninput = search;
$('#category').onchange = search;
function code(tab, model = avatar(state)) {
  activeTab = tab;
  const { job, packs } = model.options;
  const pack = BUILT_IN_PACKS.find(item => item.id === packs?.[0]);
  const role = job && $('#catalog option[value="' + job + '"]').textContent;
  const docs = $('#usage-docs');
  $('#usage-title').textContent = pack ? `Use the ${pack.name} pack` : role ? `Use the ${role} avatar` : 'Use your avatar';
  docs.href = pack ? '/docs/packs' : role ? '/docs/professions' : '/docs/recipes#brand-mascot';
  docs.textContent = pack ? 'Packs guide →' : role ? 'Professions guide →' : 'Custom avatar guide →';
  $('#usage-hint').textContent = {
    url: model.spec ? 'Use this image URL to display the exact design without a seed.'
      : 'Use a stable user ID as the seed to keep the same avatar for each person.',
    html: 'Paste this image tag into your page and set the alt text to suit its context.',
    react: `Install ${model.spec ? '@usenavii/core' : '@usenavii/react'} and save this component as Avatar.jsx.`,
    ts: 'Install @usenavii/core to generate the SVG locally.',
  }[tab];
  for (const b of document.querySelectorAll('#implementation [data-tab]'))
    b.setAttribute('aria-pressed', String(b.dataset.tab === tab));
  const source = snippet(tab, model, document.querySelector('.studio').dataset.api);
  const output = $('#out-body');
  if (output.textContent !== source) {
    const copy = $('#implementation .copy-icon');
    copy.className = 'copy-icon';
    copy.querySelector('[role=status]').textContent = 'Copy';
    highlightCode(output, source);
  }
}
function modal(name) {
  $('#title').textContent = {
    size: 'Size in pixels',
    ...wardrobe,
    job: 'Choose a profession',
    body: 'Body shape',
    paletteId: 'Color',
    eyes: 'Eyes',
    mouth: 'Mouth',
    accessory: 'Accessories',
    manual: 'Copy',
  }[name];
  $('#jobs').hidden = name !== 'job';
  q('#body', '');
  if (name === 'job') {
    $('.search').value = '';
    $('#category').value = '';
    search();
  } else if (name === 'paletteId') q('#body', swatches(false, 22));
  else if (name === 'size') q('#body', '<div class="size-grid">' + options('size', sizes) + '</div>');
  else if (Object.hasOwn(wardrobe, name)) q('#body', styleChoices(name, false));
  else if (name === 'manual') {
    q('#body', '<pre tabindex="0"></pre>');
  } else
    q(
      '#body',
      thumbs(name, { body: bodies, eyes, mouth: mouths, accessory: extras }[name], { job: '' }, true),
    );
  dialog.showModal();
  dialog.scrollTop = 0;
  if (name === 'job') $('.search').focus();
}
document.querySelector('.studio').addEventListener('click', async (e) => {
  const el = e.target.closest('button');
  if (!el) return;
  const { field, value, act, open, page: tab, tab: snippet, mood } = el.dataset;
  if (field) {
    if (dialog.open) dialog.close();
    const updates = { [field]: field === 'size' ? Number(value) : value };
    if (Object.hasOwn(wardrobe, field)) updates.job = '';
    if (field === 'topper' && value !== 'none') updates.antenna = 'none';
    if (field === 'antenna' && value !== 'none') updates.topper = 'none';
    change(updates);
  }
  if (open) modal(open);
  if (tab) showPage(tab);
  if (act === 'animate') change({ animated: !state.animated });
  if (snippet) code(snippet);
  if (mood) {
    const { eyes, mouth } = face(state.seed, { mood });
    change({ eyes, mouth });
  }
  if (act === 'reset') {
    hist.push(state);
    future = [];
    state = { ...preset };
    page = 'Look';
    render();
  }
  if (act === 'undo' && hist.length) {
    future.push(state);
    state = hist.pop();
    render();
  }
  if (act === 'redo' && future.length) {
    hist.push(state);
    state = future.pop();
    render();
  }
});
mountCopy($('.actions'), () => state, (label, value) => {
  if (dialog.open) return;
  modal('manual');
  $('#title').textContent = label;
  $('#body pre').textContent = value;
  const range = document.createRange();
  range.selectNodeContents($('#body pre'));
  window.getSelection().removeAllRanges();
  window.getSelection().addRange(range);
});
function start() {
  dialog.close();
  const [route, query] = location.hash.split('?');
  const [mode, job] = route.split('/');
  const params = new URLSearchParams(query || location.search);
  const seed = (params.get('seed') || 'demo').slice(0, 64).toWellFormed();
  state = { ...preset };
  if (mode === '#packs' && BUILT_IN_PACKS.some(pack => pack.id === job)) {
    Object.assign(state, { pack: job, packMood: 'auto', job: '', seed, background: 'auto', size: 320 });
  }
  if (mode === '#parts') state.job = '';
  if (mode === '#professions' && PROFESSION_IDS.includes(job)) state.job = job;
  if (params.has('seed') || mode === '#professions') {
    Object.assign(state, face(seed), {
      background: 'auto',
      animated: params.get('animated') === '1',
      size: 320,
    });
    for (const [key, values] of Object.entries({
      body: bodies,
      eyes,
      mouth: mouths,
      accessory: extras,
      palette: Object.keys(colors),
      background: ['none', 'solid', 'ring'],
    })) {
      const value = params.get(key);
      if (values.includes(value)) state[key === 'palette' ? 'paletteId' : key] = value;
    }
  }
  hist = [];
  future = [];
  page = 'Look';
  render();
  if (mode === '#professions' && !job) modal('job');
}
window.addEventListener('hashchange', start);
start();
// Keep keyboard order aligned with the single-column layout.
const singleColumn = matchMedia('(max-width: 740px)');
function placeNameField() {
  const field = $('.name');
  const focused = document.activeElement;
  if (singleColumn.matches) $('.tabs').after(field);
  else $('#bar').prepend(field);
  if (field.contains(focused)) focused.focus({ preventScroll: true });
}
singleColumn.addEventListener('change', placeNameField);
placeNameField();

$('#seed').oninput = (e) => useName(e.target.value.toWellFormed());
$('#btn-random').onclick = () => {
  let options = ['Kofi', 'Nora', 'Kwame', 'Ama', 'Ivy', 'Fleur', 'Zoe', 'Alex', 'Aria', 'Leo', 'Remi'].filter(
    (x) => x !== state.seed,
  );
  useName(options[Math.floor(Math.random() * options.length)]);
};
