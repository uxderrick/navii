import { resourceHeader } from './resourceLayout.js';
import { resourceDetail } from './resourceDetail.js';
import { pageMeta } from './pageMeta.js';

type Kit = {
  title: string;
  url: string;
  cover: string;
  preview: { layout: 'dashboard' } | { layout: 'component' | 'devices'; background: string };
  example: string;
  category?: 'templates' | 'components';
  guide: readonly [string, string, string];
  keywords: string;
};

export function kitCover(kit: Kit) {
  return kit.category ? kit.cover : kit.cover + '?v=2';
}

export function kitLayouts(kit: Kit) {
  return kit.category ? '' : 'Light and dark desktop layouts · 3 mobile screens';
}

export function kitPath(kit: Kit) {
  return '/resources/figma/' + kit.cover.replace(/\.png$/, '');
}

export function figmaResource(kit: Kit) {
  const path = kitPath(kit);
  const layouts = kitLayouts(kit);
  const [task, step, check] = kit.guide;
  const name = kit.title.replaceAll('&', '&amp;');
  const type = kit.category === 'templates' ? 'UI template' : kit.category ? 'Component library' : 'Avatar kit';
  const title = kit.title + (kit.category === 'templates' ? ' Template' : '') + ' for Figma';
  const meta = pageMeta(path, title, kit.example + ' Get the free editable Figma file and see how to use it.', kitCover(kit), kit.title + ' preview');
  return resourceDetail(path, kit.title, meta, `
.open svg { box-sizing:content-box; padding:4px; border-radius:7px; background:white }
/* Frame the artwork within each 1920 × 1080 cover, omitting its printed title. */
.kit-body img { object-fit:cover; object-position:right center }
.kit-body.dashboard img { aspect-ratio:1920/784; object-position:center bottom }
.kit-body.component img { box-sizing:content-box; width:62%; padding-inline:19%; aspect-ratio:864/1080 }
.kit-body.devices img { box-sizing:content-box; width:94%; padding-left:6%; aspect-ratio:1036/1080 }
@media(min-width:761px) {
  .kit-body.devices { grid-template-columns:1.2fr 1fr }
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
<div class="kit-body ${kit.preview.layout}">
<img src="/resources/${kitCover(kit)}" alt="${name} preview" width="1920" height="1080"
  ${kit.preview.layout === 'dashboard' ? '' : `style="background-color:${kit.preview.background}"`}>
<section class="notes">
<div><h2>${task}</h2><p>${step}</p><p>${check}</p></div>
<div><h2>Free Figma file</h2>${layouts ? `<small>${layouts}</small>` : ''}<p>${type} by <a href="https://www.figma.com/@uxderrick">Derrick Tsorme</a>.
Duplicate it in Figma Community to edit your copy.</p>
<p>Under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, credit the creator, link to the file and license, and note any changes.</p>
${kit.keywords.includes('boardui') ? '<p>UI inspired by <a href="https://www.boardui.com/">BoardUI</a>.</p>' : ''}</div>
</section>
</div>
<div class="more"><a href="/resources?type=figma">All Figma resources</a>
${kit.category ? '<a href="/components/people-picker">Try the React people picker</a>' : '<a href="/builder#professions">Build a profession avatar</a>'}
<a href="/tools/mock-users">Generate mock users</a></div>
`);
}
