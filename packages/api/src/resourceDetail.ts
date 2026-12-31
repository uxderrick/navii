import { resourceLayout } from './resourceLayout.js';
import { site } from './registry.js';
import { resourceAnalytics } from './resourceAnalytics.js';
import { siteFooter, siteFooterStyles } from './siteFooter.js';
import { siteNav, siteNavStyles } from './siteNav.js';
import { siteTheme } from './siteTheme.js';

export function resourceDetail(path: string, name: string, meta: string, styles: string, body: string) {
  const crumbs = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Resources', item: site + '/resources' },
      { '@type': 'ListItem', position: 2, name, item: site + path },
    ],
  };
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${meta}
<script type="application/ld+json">${JSON.stringify(crumbs).replaceAll('<', '\\u003c')}</script>
<link rel="icon" href="/favicon.svg">
<link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&display=swap" rel="stylesheet">
<style>
${siteTheme}
${siteNavStyles}
${resourceLayout}
${siteFooterStyles}
* { box-sizing:border-box }
body { margin:0; background:var(--bg); color:var(--ink); font:16px/1.55 Inter,system-ui,sans-serif }
main a { color:var(--accent); text-underline-offset:4px }
main a:focus-visible { outline:3px solid var(--accent); outline-offset:4px }
h1,h2,p { margin:0 }
h2 { font-size:20px; font-weight:500; line-height:1.3; letter-spacing:-.04em }
p { color:var(--muted); text-wrap:pretty }
.open { display:inline-flex; align-items:center; gap:10px; padding:8px 20px; min-height:44px; background:var(--ink); color:white; font-size:15px; font-weight:500; border-radius:30px; text-decoration:none }
.open:hover { background:var(--accent-2) }
.kit-body { display:grid; grid-template-columns:1.7fr 1fr; align-items:start; gap:4% }
.kit-body img { display:block; width:100%; height:auto; border-radius:20px }
.notes > div + div { margin-top:24px; border-top:1px solid var(--line); padding-top:24px }
.notes p { margin-top:14px }
@media(max-width:760px) {
  .kit-body { grid-template-columns:1fr; gap:24px }
  .kit-body img { border-radius:14px }
}
${styles}
</style></head>
<body id="top">${siteNav()}
<main class="resource-detail">
${body}
</main>${siteFooter}
${resourceAnalytics}
</body></html>`;
}
