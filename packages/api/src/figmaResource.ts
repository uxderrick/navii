import { site } from './registry.js';
import { pageMeta } from './pageMeta.js';
import { resourceAnalytics } from './resourceAnalytics.js';
import { siteFooter, siteFooterStyles } from './siteFooter.js';
import { navAction } from './uiNav.js';
import { backLinkStyles, siteNav, siteNavStyles } from './siteNav.js';
import { siteTheme } from './siteTheme.js';

type Kit = {
  title: string;
  url: string;
  cover: string;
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
  const crumbs = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Resources', item: site + '/resources' },
      { '@type': 'ListItem', position: 2, name: kit.title, item: site + path },
    ],
  };
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${pageMeta(path, title, kit.example + ' Get the free editable Figma file and see how to use it.', kitCover(kit), kit.title + ' preview')}
<script type="application/ld+json">${JSON.stringify(crumbs).replaceAll('<', '\\u003c')}</script>
<link rel="icon" href="/favicon.svg">
<link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&display=swap" rel="stylesheet">
<style>
${siteTheme}
${siteNavStyles}
${backLinkStyles}
${siteFooterStyles}
* { box-sizing:border-box }
body { margin:0; background:var(--bg); color:var(--ink); font:16px/1.55 Inter,system-ui,sans-serif }
main { max-width:1192px; padding:0 var(--gutter); margin:40px auto 0 }
main a { color:var(--accent); text-underline-offset:4px }
main a:focus-visible { outline:3px solid var(--accent); outline-offset:4px }
.trail { display:flex; gap:10px; flex-wrap:wrap; align-items:center; font-size:14px; color:var(--muted) }
.intro { display:grid; align-items:center; gap:5%; grid-template-columns:39% 56%; margin:26px 0 50px }
.intro img { display:block; width:100%; height:auto; border-radius:20px }
h1,h2,p { margin:0 }
h1 { font-size:var(--page-title); font-weight:600; line-height:1.1; letter-spacing:-.045em; text-wrap:balance }
h2 { font-size:20px; font-weight:500; line-height:1.3; letter-spacing:-.04em }
p { color:var(--muted); text-wrap:pretty }
.intro p { font-size:var(--page-intro); margin:18px 0 24px }
.open { display:inline-flex; align-items:center; gap:10px; padding:8px 20px; min-height:44px; background:var(--ink); color:white; font-size:15px; font-weight:500; border-radius:30px; text-decoration:none }
.open svg { box-sizing:content-box; padding:4px; border-radius:7px; background:white }
.open:hover { background:var(--accent-2) }
.notes { display:grid; grid-template-columns:1.5fr 1fr; gap:8%; border-top:1px solid var(--line); padding-top:32px }
.notes p { margin-top:14px }
.more { display:flex; gap:22px; margin-top:22px; flex-wrap:wrap }
@media(max-width:760px) {
  main { margin-top:14px }
  .intro,.notes { grid-template-columns:1fr; gap:26px }
  .intro { margin:16px 0 30px }
  .intro img { grid-row:1; border-radius:14px }
  .intro p { margin:14px 0 20px; font-size:17px }
  .notes { padding-top:24px }
  .more { gap:14px }
}
</style></head>
<body id="top">${siteNav()}
<main>
<nav class="trail" aria-label="Breadcrumb">${navAction('back','/resources','Resources')} / <span aria-current="page">${name}</span></nav>
<section class="intro">
<div><h1>${name}</h1><p>${kit.example}</p>
<a class="open" href="${kit.url}" data-resource="${kit.cover.slice(0,-4)}">
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
    <path fill="#f24e1e" d="M12 0H8a4 4 0 0 0 0 8h4Z"/>
    <path fill="#ff7262" d="M12 0h4a4 4 0 0 1 0 8h-4Z"/>
    <path fill="#a259ff" d="M12 8H8a4 4 0 0 0 0 8h4Z"/>
    <circle cx="16" cy="12" r="4" fill="#1abcfe"/>
    <path fill="#0acf83" d="M12 16H8a4 4 0 1 0 4 4Z"/>
  </svg>
  Open in Figma <span aria-hidden="true">↗</span></a></div>
<img src="/resources/${kitCover(kit)}" alt="${name} preview" width="1920" height="1080">
</section>
<section class="notes">
<div><h2>${task}</h2><p>${step}</p><p>${check}</p></div>
<div><h2>Free Figma file</h2>${layouts ? `<small>${layouts}</small>` : ''}<p>${type} by <a href="https://www.figma.com/@uxderrick">Derrick Tsorme</a>.
Duplicate it in Figma Community to edit your copy.</p>
<p>Under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, credit the creator, link to the file and license, and note any changes.</p>
${kit.keywords.includes('boardui') ? '<p>UI inspired by <a href="https://www.boardui.com/">BoardUI</a>.</p>' : ''}</div>
</section>
<div class="more"><a href="/resources?type=figma">All Figma resources</a>
${kit.category ? '<a href="/components/people-picker">Try the React people picker</a>' : '<a href="/builder#professions">Build a profession avatar</a>'}
<a href="/tools/mock-users">Generate mock users</a></div>
</main>${siteFooter}
${resourceAnalytics}
</body></html>`;
}
