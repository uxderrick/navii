import { resourceHeader } from './resourceLayout.js';
import { resourceDetail } from './resourceDetail.js';
import { pageMeta } from './pageMeta.js';

type Kit = {
  title: string;
  url: string;
  cover: string;
  desktopHeight?: number;
  example: string;
  category?: 'templates' | 'components';
  guide: readonly [string, string, string];
  keywords: string;
};

export function kitCover(kit: Kit) {
  return kit.cover + '?v=3';
}

export function kitPreview(kit: Kit, size: 'desktop' | 'mobile') {
  return kit.cover.replace(/\.png$/, '-' + size + '.png');
}

export const kitLayouts = 'Desktop and mobile layouts · Interactive prototype';

export function kitPath(kit: Kit) {
  return '/resources/figma/' + kit.cover.replace(/\.png$/, '');
}

export function figmaResource(kit: Kit) {
  const path = kitPath(kit);
  const library = kit.cover === 'navii-ui.png';
  const [task, step, check] = kit.guide;
  const name = kit.title.replaceAll('&', '&amp;');
  const type = kit.category === 'templates' ? 'UI template' : kit.category ? 'Component library' : 'Avatar kit';
  const title = kit.title + (kit.category === 'templates' ? ' Template' : '') + ' for Figma';
  const meta = pageMeta(path, title, kit.example + ' Get the free editable Figma file and see how to use it.', { file: kitCover(kit), width: 1440, height: 810 }, kit.title + ' preview');
  return resourceDetail(path, kit.title, meta, `
.open svg { box-sizing:content-box; padding:4px; border-radius:7px; background:white }
.kit-body picture { display:block; border-radius:20px; overflow:hidden; border:1px solid var(--line) }
.kit-body picture img { border-radius:0 }
@media(max-width:540px) {
  .kit-body picture { max-width:390px; width:100%; margin:auto; border-radius:14px; mask-image:linear-gradient(black 86%,transparent) }
  .kit-body picture img { aspect-ratio:4/5; object-fit:cover; object-position:top }
}
.more { display:flex; gap:22px; margin-top:22px; flex-wrap:wrap }
@media(max-width:760px) {
  .more { gap:14px }
}
`, `
${resourceHeader(name, kit.example, `<a class="open" href="${kit.url}" data-resource="${kit.cover.slice(0,-4)}">
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
    <path fill="#f24e1e" d="M12 0H8a4 4 0 0 0 0 8h4Z"/>
    <path fill="#ff7262" d="M12 0h4a4 4 0 0 1 0 8h-4Z"/>
    <path fill="#a259ff" d="M12 8H8a4 4 0 0 0 0 8h4Z"/>
    <circle cx="16" cy="12" r="4" fill="#1abcfe"/>
    <path fill="#0acf83" d="M12 16H8a4 4 0 1 0 4 4Z"/>
  </svg>
  Open in Figma</a>`)}
<div class="kit-body">
<picture>
  <source media="(max-width:540px)" srcset="/resources/${kitPreview(kit, 'mobile')}">
  <img src="/resources/${kitPreview(kit, 'desktop')}" alt="${name} layout preview" width="1360" height="${kit.desktopHeight ?? 960}">
</picture>
<section class="notes">
<div><h2>${task}</h2><p>${step}</p><p>${check}</p></div>
<div><h2>Free Figma file</h2><small>${kitLayouts}</small><p>${type} by <a href="https://www.figma.com/@uxderrick">Derrick Tsorme</a>.
Duplicate it in Figma Community to edit your copy.</p>
<p>Under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, credit the creator, link to the file and license, and note any changes.</p>
${kit.keywords.includes('boardui') ? '<p>UI inspired by <a href="https://www.boardui.com/">BoardUI</a>.</p>' : ''}</div>
</section>
</div>
<div class="more"><a href="/resources?type=figma">All Figma resources</a>
${library ? '<a href="/ui">Explore Navii UI</a>' : kit.category ? '<a href="/components/people-picker">Try the React people picker</a>' : '<a href="/builder#professions">Build a profession avatar</a>'}
<a href="/tools/mock-users">Generate mock users</a></div>
`);
}
