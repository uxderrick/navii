import './filament.css';

// Only the fixed template is inserted as HTML. User edits are plain text.
document.getElementById('playground').innerHTML = `
<section id="nv-fil" aria-labelledby="nv-title">

<h2 id="nv-title">Fallback avatars for Filament 5</h2>
<p class="sub">Keep profile photos. Give everyone else a mascot that stays the same when their name changes.</p>
<div class="fil-bar">
  <h3>Team members</h3>
  <div class="fil-choices" role="group" aria-label="Fallback provider">
    <button type="button" data-provider="initials" aria-pressed="false">Initials</button>
    <button type="button" data-provider="navii" aria-pressed="true">Navii</button>
  </div>
</div>
<div class="demo">
  <div class="team" role="group" aria-label="Inspect a member"></div>
  <div class="detail">
    <div class="face" aria-hidden="true"></div>
    <h3 aria-live="polite"></h3>
    <label><input type="checkbox"> Use saved image</label>
    <code aria-live="polite"></code>
  </div>
</div>
<div class="fil-bar">
  <h3>Set up Filament</h3>
  <div role="group" class="fil-choices" aria-label="PHP examples">
    <button type="button" data-step="0" aria-pressed="true">Provider</button>
    <button type="button" data-step="1" aria-pressed="false">Panel</button>
    <button type="button" data-step="2" aria-pressed="false">Table</button>
  </div>
</div>
<p class="note">Use a stable, public UUID in <code>avatar_uuid</code> on each user or tenant. Records without a valid UUID share one mascot. The UUID appears in the public image URL.</p>
<div class="snippet">
  <div class="fil-bar file"><code></code><button class="copy" type="button">Copy PHP</button></div>
  <pre tabindex="0" aria-label="PHP source"><code></code></pre>
</div>
<p class="note" role="status"></p>
<template>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" aria-hidden="true">
<path fill="#ffbd97" d="M0 0h160v160H0z"/><circle fill="#fff1b1" cx="103" cy="54" r="29"/>
<path fill="#c76c66" d="M0 94l55-54 62 60 43-33v93H0z"/><path fill="#674675" d="M0 79q80 58 160-10v91H0z"/>
<path fill="#30274f" d="M0 95q100 0 160 54v11H0z"/>
</svg>
</template>

</section>
`;

const root = document.getElementById('nv-fil');
const one = (s) => root.querySelector(s);
const members = [
  ['Mina Lee', 'Administrator', '59aeff64', false],
  ['Milo Lane', 'Editor', 'f4d32709', false],
  ['Nia Park', 'Designer', '38da58bf', true],
  ['Eli Soto', 'Editor', '26430e71', false],
  ['Zoe Bell', 'Viewer', '78eb30d3', false],
].map(([name, role, id, saved]) => ({ name, role, saved, id: id + '-1776-41dc-bdec-03d351c2ae81' }));
let active = 0,
  provider = 'navii';
const saved = one('input');
const make = (tag, value) => {
  const el = document.createElement(tag);
  el.textContent = value;
  return el;
};
const rows = members.map(({ name, role }, i) => {
  const b = make('button', ''),
    face = make('span', ''),
    label = make('strong', name),
    source = make('span', '');
  b.type = 'button';
  b.className = 'person';
  face.className = 'face';
  face.setAttribute('aria-hidden', 'true');
  label.append(make('small', role));
  source.className = 'source';
  b.append(face, label, source);
  one('.team').append(b);
  b.onclick = () => {
    active = i;
    render();
  };
  return { b, face, source };
});
function paint(face, m) {
  face.removeAttribute('title');
  face.classList.remove('initials');
  if (m.saved) {
    face.replaceChildren(one('template').content.cloneNode(true));
    return;
  }
  const letters = m.name
    .split(' ')
    .map((n) => n[0])
    .join('');
  if (provider === 'initials') {
    face.classList.add('initials');
    face.textContent = letters;
    return;
  }
  const img = new Image();
  img.alt = '';
  img.onerror = () => {
    if (face.contains(img)) {
      face.textContent = letters;
      face.title = 'Avatar unavailable';
    }
  };
  img.src = '/avatar/' + m.id + '?size=160&fit=mascot';
  face.replaceChildren(img);
}
function render() {
  root
    .querySelectorAll('[data-provider]')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.provider === provider));
  rows.forEach(({ b, face, source }, i) => {
    b.setAttribute('aria-pressed', i === active);
    paint(face, members[i]);
    source.textContent = members[i].saved ? 'Saved' : provider === 'navii' ? 'Navii' : 'Initials';
  });
  const m = members[active];
  paint(one('.detail .face'), m);
  one('.detail h3').textContent = m.name;
  saved.checked = m.saved;
  one('.detail code').textContent = m.saved
    ? 'avatar_url · saved image'
    : provider === 'navii'
      ? '/avatar/' + m.id + '?size=160&fit=mascot'
      : 'UI Avatars · initials preview';
}
root.querySelectorAll('[data-provider]').forEach(
  (b) =>
    (b.onclick = () => {
      provider = b.dataset.provider;
      render();
    }),
);
saved.onchange = () => {
  members[active].saved = saved.checked;
  render();
};
render();
const snippets = [
  [
    'app/Filament/NaviiAvatarProvider.php',
    String.raw`<?php

namespace App\Filament;

use Filament\AvatarProviders\Contracts\AvatarProvider;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

final class NaviiAvatarProvider implements AvatarProvider
{
    public function get(Model $record): string
    {
        $uuid = (string) ($record->avatar_uuid ?? '');
        $seed = Str::isUuid($uuid) ? $uuid : 'guest';

        return "https://api.navii.dev/avatar/{$seed}?size=160&fit=mascot";
    }
}`,
    'Create this file in your Laravel app. Allow images from api.navii.dev in your image policy.',
  ],
  [
    'AdminPanelProvider.php',
    String.raw`->defaultAvatarProvider(\App\Filament\NaviiAvatarProvider::class)`,
    'Add this call before the final semicolon in your panel chain. Filament checks HasAvatar or avatar_url first. A broken image URL still counts as a URL.',
  ],
  [
    'UserResource · table columns',
    String.raw`\Filament\Tables\Columns\ImageColumn::make('avatar')
    ->state(fn (\App\Models\User $record): string =>
        \Filament\Facades\Filament::getUserAvatarUrl($record)
    )
    ->circular()
    ->imageSize(48),`,
    'Optional. Add this column to your users table to use the same fallback as the panel. Adjust the User namespace if needed.',
  ],
];
const code = one('pre code'),
  copy = one('.copy'),
  note = one('[role=status]');
let step = 0;
function show(i) {
  step = i;
  root
    .querySelectorAll('[data-step]')
    .forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.step) === i));
  const [file, src, tip] = snippets[i];
  one('.file code').textContent = file;
  note.textContent = tip;
  code.replaceChildren();
  src
    .split(/(\b(?:namespace|use|final|class|implements|public|function|return|string|fn|static)\b|\$\w+)/g)
    .forEach((part, n) => code.append(n % 2 ? make('mark', part) : part));
  one('pre').scrollLeft = 0;
}
root.querySelectorAll('[data-step]').forEach((b) => (b.onclick = () => show(Number(b.dataset.step))));
copy.onclick = async () => {
  const i = step;
  try {
    await navigator.clipboard.writeText(snippets[i][1]);
    if (step === i) note.textContent = 'PHP copied. ' + snippets[i][2];
  } catch {
    if (step !== i) return;
    const range = document.createRange();
    range.selectNodeContents(code);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    note.textContent = 'Clipboard unavailable. Copy the selected PHP manually. ' + snippets[i][2];
  }
};
show(0);
