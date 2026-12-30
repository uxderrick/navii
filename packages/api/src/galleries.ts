import { BUILT_IN_PACKS, PROFESSION_GROUPS, createAvatar } from '@usenavii/core';
import { pageMeta } from './pageMeta.js';
import { siteNav, siteNavStyles } from './siteNav.js';
import { siteFooter, siteFooterStyles } from './siteFooter.js';
import { siteTheme } from './siteTheme.js';

const api = process.env['NAVII_API_BASE'] ?? 'https://api.navii.dev';
const labels: Record<string, string> = {
  'developer-data': 'Developer + Data', 'developer-designer': 'Developer + Designer',
  'qa-engineer': 'QA Engineer', 'cloud-devops': 'Cloud &amp; DevOps', dj: 'DJ',
};
const roles = Object.entries(PROFESSION_GROUPS).flatMap(([group, ids]) => ids.map(id => ({
  id, group, name: labels[id] ?? id.replaceAll('-', ' ').replace(/^it /, 'IT ').replace(/^./, c => c.toUpperCase()),
})));
const featured = new Set(['professions', 'office-bright', 'accra-gallery']);
const packs = BUILT_IN_PACKS.map(({ id, name }) => ({ id, name, group: '' }))
  .sort((a, b) => Number(featured.has(b.id)) - Number(featured.has(a.id)));
const colors = ['#eee7ff','#ffedcb','#dcf5ea','#ffe4ee','#dfeeff','#f4eddb'];
const linkIcon = '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';

function card({id, name, group}: typeof packs[number], index: number) {
  const route = group ? 'professions' : 'packs';
  const href = '/builder#' + route + '/' + id + '?seed=Aria';
  const examples = group ? ['Aria'] : ['Kofi','Aria','Lou'];
  const art = examples.map(seed => {
    const svg = createAvatar(seed, { size: 320, ...(group ? { job: id, professionParts: { classic: true } } : { packs: [id] }) });
    return `<img alt="" loading="lazy" width="320" height="320" src="data:image/svg+xml,${encodeURIComponent(svg)}">`;
  }).join('');
  return `<article data-id="${id}" data-group="${group}" style="--wash:${colors[index % colors.length]}">
    <a class="picture" href="${href}" aria-label="Customize ${name} in Builder">${art}</a>
    <div class="caption"><h2><a href="${href}">${name} <span aria-hidden="true">↗</span></a></h2>
    <button aria-label="Copy ${name} avatar URL" title="Copy avatar URL">${linkIcon}</button></div>
  </article>`;
}

// The starting artwork is identical on every visit. Only the browser handles custom seeds.
const grids = { packs: packs.map(card).join(''), professions: roles.map(card).join('') };

export function galleryHtml(route: keyof typeof grids) {
  const jobs = route === 'professions';
  const title = jobs ? 'Professions' : 'Packs';
  const copy = jobs ? 'Keep the face. Change the job.' : 'See the same name in every style.';
  const other = jobs ? 'packs' : 'professions';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${pageMeta('/' + route, 'Avatar ' + title, copy + ' Customize a free mascot in the Navii Builder.')}
  <link rel="icon" href="/favicon.svg"><style>${siteTheme}${siteNavStyles}${siteFooterStyles}</style>
  <link rel="stylesheet" href="/playgrounds/galleries.css"></head><body id="top">
  ${siteNav()}<main data-gallery="${route}" data-api="${api}">
    <header><div><h1>${title}<sup>${jobs ? roles.length : packs.length}</sup></h1><p>${copy}</p></div>
    <div class="seed"><input id="seed" aria-label="Name or ID" maxlength="64" placeholder="Name or ID" value="Aria" autocomplete="off"><button id="randomize">Randomize</button></div></header>
    <div class="tools">
      ${jobs ? `<input type="search" placeholder="Search professions" aria-label="Search professions" maxlength="120">
      <select aria-label="Industry"><option value="">All industries</option>${Object.keys(PROFESSION_GROUPS).map(group => `<option>${group}</option>`).join('')}</select>` : ''}
      <div class="related"><a id="other" href="/${other}">${jobs ? 'Browse packs' : 'Browse professions'} →</a>
      <a href="/docs/${route}">Read the docs →</a></div>
    </div>
    <div id="results" role="status" class="visually-hidden"></div>
    <div class="catalog">${grids[route]}</div>
    <div id="empty" hidden>No matching professions. <button>Clear filters</button></div>
    <div id="notice" role="status"></div>
  </main>${siteFooter}<script type="module" src="/playgrounds/galleries.js"></script></body></html>`;
}
