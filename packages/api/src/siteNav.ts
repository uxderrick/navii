import { siteTheme } from './siteTheme.js';

export function siteNav(docs = false): string {
  const links = `
    <a href="/docs/quickstart">Docs</a>
    <a href="/integrations">Integrations</a>
    <a href="/resources">Resources</a>
    <a href="/partners">Partners</a>
    <a href="/blog">Blog</a>
    <a href="https://github.com/uxderrick/navii">GitHub ↗</a>`;
  return `<nav class="top" aria-label="Main">
    <a class="brand" href="/">
      <img src="/favicon.svg" alt="" width="32" height="32" />
      navii
    </a>
    <div class="nav-links">${links}</div>
    <a class="nav-builder" href="/builder">Builder <span aria-hidden="true">→</span></a>
    <button type="button" class="menu-toggle" popovertarget="nav-menu" aria-label="Menu">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <path d="M3 8h18M3 16h18"/>
      </svg>
    </button>
    <div id="nav-menu" popover>${links}</div>
    ${docs ? '<select id="doc-page" aria-label="Documentation page"></select>' : ''}
  </nav>`;
}

export const siteNavStyles = `
${siteTheme.replace(':root', 'nav.top')}
nav.top, nav.top * { box-sizing: border-box; }
nav.top {
  width: 100%; max-width: 1192px; margin: 0 auto;
  font: 16px/1.6 system-ui, sans-serif; letter-spacing: normal;
  position: sticky; top: 0; z-index: 50; display: flex; align-items: center; gap: 28px;
  padding: 12px 24px; background: var(--bg);
  box-shadow: 0 0 0 100vmax var(--bg); clip-path: inset(0 -100vmax);
}
nav.top a { display: inline-flex; align-items: center; min-height: 44px; text-decoration: none; color: var(--ink); font-size: 14px; font-weight: 550; }
nav.top a:hover { color: var(--accent); }
nav.top .brand { margin-right: auto; gap: 7px; font-size: 23px; font-weight: 750; letter-spacing: -.05em; }
nav.top .brand img { border-radius: 50%; }
.nav-links { display: flex; gap: 26px; }
nav.top .nav-builder { background: var(--ink); color: white; border-radius: 30px; gap: 8px; padding: 0 18px; }
nav.top .nav-builder:hover { background: var(--accent); color: white; }
.menu-toggle, #nav-menu { display: none; }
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
