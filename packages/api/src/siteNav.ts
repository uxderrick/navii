import { uiLogo } from './uiLogo.js';
import { siteTheme } from './siteTheme.js';

export function siteNav(docs = false, { ui = false } = {}): string {
  const explore = `<a href="/packs">Packs</a>
    <a href="/professions">Professions</a>
    <a href="/integrations">Integrations</a>
    <a href="/ui">Navii UI</a>
    <a href="/resources">Resources</a>`;
  const links = (mobile: boolean) => `
    <a href="/docs/quickstart">Docs</a>
    ${mobile ? explore : `<button class="explore-toggle" popovertarget="explore-menu">Explore
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" stroke-width="2"/></svg>
    </button><div id="explore-menu" popover>${explore}</div>`}
    <a href="/partners">Partners</a>
    <a href="/blog">Blog</a>
    <a href="https://github.com/uxderrick/navii">GitHub ↗</a>`;
  return `<nav class="top" aria-label="Main">
    ${ui ? `<a class="brand" href="/ui">${uiLogo}</a>` : `<a class="brand" href="/">
      <img src="/favicon.svg" alt="" width="32" height="32" />
      navii
    </a>`}
    <div class="nav-links">${links(false)}</div>
    <button type="button" class="menu-toggle" popovertarget="nav-menu" aria-label="Menu">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <path d="M3 8h18M3 16h18"/>
      </svg>
    </button>
    <div id="nav-menu" popover>${links(true)}</div>
    ${docs ? '<select id="doc-page" aria-label="Documentation page" class="site-field"></select>' : ''}
  </nav>`;
}

export const siteNavStyles = `
${siteTheme.replaceAll(':root', 'nav.top')}
nav.top, nav.top * { box-sizing: border-box; }
nav.top {
  width: 100%; max-width: 1192px; margin: 0 auto;
  font: 16px/1.6 system-ui, sans-serif; letter-spacing: normal;
  position: sticky; top: 0; z-index: 50; display: flex; align-items: center; gap: 28px;
  padding: 12px 24px; background: var(--bg);
  box-shadow: 0 0 0 100vmax var(--bg); clip-path: inset(0 -100vmax);
}
nav.top a { display: inline-flex; align-items: center; min-height: 44px; text-decoration: none; color: var(--ink); font-size: 14px; font-weight: 500; }
nav.top a:hover { color: var(--accent); }
nav.top .brand { margin-right: auto; gap: 7px; font-size: 23px; font-weight: 750; letter-spacing: -.05em; }
nav.top .brand img { border-radius: 50%; }
.nav-links { display: flex; gap: 26px; }
.menu-toggle, #nav-menu, #explore-menu { display: none; }
nav.top .explore-toggle { anchor-name: --explore; display:inline-flex; align-items:center; gap:5px; background:none; padding:0; border:0; font:500 14px Inter,system-ui,sans-serif; cursor:pointer; color:var(--ink) }
nav.top .explore-toggle:hover { color:var(--accent) }
#nav-menu, #explore-menu { max-height:calc(100dvh - 90px); overflow:auto }
@media (min-width:821px) {
  #explore-menu:popover-open { display:grid; position:fixed; inset:62px auto auto calc(50% - 138px); margin:0; padding:8px; width:190px; background:white; border:1px solid var(--line); border-radius:18px; box-shadow:0 12px 40px #211e2920 }
  @supports (left:anchor(left)) { #explore-menu:popover-open { position-anchor:--explore; left:calc(anchor(left) - 16px); top:anchor(bottom) } }
  #explore-menu a { padding:0 14px; border-radius:12px }
  #explore-menu a:hover { background:var(--bg-2) }
}
@media (max-width: 540px) { nav.top { padding-inline: 16px; } }
@media (min-width: 821px) and (max-width: 900px) { .nav-links { gap: 16px; } }
@media (max-width: 820px) {
  nav.top { gap: 8px; }
  .nav-links { display: none; }
  .menu-toggle { display: grid; place-items: center; padding: 0; width: 44px; height: 44px; border-radius: 50%; border: none; background: var(--bg-2); color: var(--ink); cursor: pointer; }
  #nav-menu:popover-open {
    display: grid; position: fixed; inset: 66px 16px auto auto; margin: 0;
    padding: 8px; min-width: 200px; background: white; border: 1px solid var(--line);
    border-radius: 18px; box-shadow: 0 12px 40px #211e2920;
  }
  #nav-menu a { padding: 0 14px; border-radius: 12px; }
  #nav-menu a:hover { background: var(--bg-2); }
}`;

export const backLinkStyles = `
.trail { margin:clamp(8px,1.5vw,20px) 0 12px }
@media(max-width:680px) { .trail { margin-bottom:8px } }
a.ui-action[data-back] {
  font: 500 15px/1.4 Inter, system-ui, sans-serif;
  display: inline-flex; align-items: center; gap: 7px; min-height: 44px;
  color: var(--ink);
  text-decoration: underline; text-decoration-color: #211e2933; text-underline-offset: 4px;
}
html.harbour-dark a.ui-action[data-back] { text-decoration-color: var(--line-2); }
a.ui-action[data-back]:is(:hover, :focus-visible) { color: var(--accent-2); text-decoration-color: currentColor; }
a.ui-action[data-back]:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`;
