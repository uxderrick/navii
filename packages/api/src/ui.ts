import { backNav } from './uiNav.js';
import { bindCopyScript, codeStyles, copyScript, highlightScript } from './codeBlock.js';
import { pageMeta } from './pageMeta.js';
import { kits } from './resources.js';
import { siteFooter, siteFooterStyles } from './siteFooter.js';
import { backLinkStyles, siteNav, siteNavStyles } from './siteNav.js';
import { siteTheme } from './siteTheme.js';
import { uiLanding } from './uiLanding.js';
import { uiGuide } from './uiGuide.js';
import { entries, guides, paths, redirects, uiTitle } from './uiIndex.js';
import { docKey, snippet, type library } from './uiRecipes.js';
import { escapeHtml, reference, referenceTitle } from './uiReference.js';
import { metrics } from './resourceAnalytics.js';

function catalogue(item: typeof library[number]) {
  const links = Object.fromEntries(kits.map(kit => [kit.cover, kit.url]));
  return `<main id="library">
  <header>
    ${backNav('/ui', 'Navii UI')}
    <h1>Components <span>&amp; pages</span></h1>
    <p>React components and page templates for people and teams.</p>
  </header>
  <div id="catalogue" data-kits="${escapeHtml(JSON.stringify(links))}">
    <article class="ui-fallback"><h2>${escapeHtml(item.name)}</h2><p>${escapeHtml(item.description)}</p>
    <noscript>Enable JavaScript to try the preview.</noscript>
    <h3>Code</h3><pre><code>${escapeHtml(snippet(item.name,item.variants[0]!))}</code></pre>
    <h3>${referenceTitle(docKey(item))}</h3>${reference(docKey(item))}
    <nav>${Array.from(entries, ([url, other]) => `<a href="${url}">${escapeHtml(other.name)}</a>`).join(' · ')}</nav></article>
  </div>
</main>`;
}

const legacy = `<script>
if (location.hash) {
  const [name, query] = location.hash.slice(1).split('?');
  const routes = ${JSON.stringify(redirects)};
  if (Object.hasOwn(routes, name)) location.replace(routes[name] + (query ? '?' + query : ''));
}
</script>`;

export function uiHtml(path = '/ui') {
  const item = entries.get(path);
  const summary = item?.description ?? guides[path as keyof typeof guides][1];
  const home = path === '/ui';
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,interactive-widget=resizes-content">
${home ? legacy : ''}
${item ? '<style>@media (scripting: enabled){.ui-fallback{animation:waitForLibrary 3s step-end}@keyframes waitForLibrary{from{visibility:hidden;max-height:640px;overflow:hidden}}}</style>' : ''}
${pageMeta(path, uiTitle(path), summary, undefined, uiTitle(path), '/ui/og/' + path.slice(1).replaceAll('/', '-') + '.png')}
<link rel="icon" href="/favicon.svg">
<link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&display=swap" rel="stylesheet">
<style>${siteTheme}${siteNavStyles}${siteFooterStyles}${home ? '' : codeStyles + backLinkStyles}</style>
<link rel="stylesheet" href="/playgrounds/${home ? 'uiHome' : 'ui'}.css">
</head><body>${siteNav(false, { ui: true })}
${item ? catalogue(item) : home ? uiLanding() : uiGuide(path)}
${siteFooter}
${metrics(paths)}
${item ? `<script>${bindCopyScript}${highlightScript}</script><script src="/playgrounds/ui.js"></script>` : home ? '<script src="/playgrounds/uiHome.js"></script>' : `<script>${copyScript}</script>`}
</body></html>`;
}
