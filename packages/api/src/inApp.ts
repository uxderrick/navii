import { examples } from './landingTemplates.js';

export function inApp(api: string, copyButton: string) {
  return `<section id="install" aria-labelledby="examples" data-api="${api.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}">
    <h2 id="examples">See your Navii in action.</h2>
    <div id="preview-wrap">
      <picture>
        <source media="(max-width:760px)" srcset="/navii-coast-760.webp">
        <img src="/navii-coast-1440.webp" alt="" loading="lazy" decoding="async">
      </picture>
      <div class="app-actions">
        <div id="usecases">${examples[0]!.label}</div>
        <button id="app-code" type="button" aria-label="Avatar code" aria-haspopup="dialog" aria-controls="app-drawer" aria-expanded="false">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/></svg>
          <span>Avatar code</span>
        </button>
      </div>
      <div id="app-demo"><noscript>Enable JavaScript to try these examples.</noscript></div>
      <dialog id="app-drawer" aria-labelledby="app-title">
        <div class="app-sheet">
          <div class="app-titlebar">
            <h2 id="app-title">Avatar code</h2>
            <button type="button" id="app-close" aria-label="Close code">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
            </button>
          </div>
          ${examples.map(({id, path, label}) => `<a data-pv="${id}" href="/ui/${path}" ${id === 'inbox' ? '' : 'hidden'}>Open ${label} in Navii UI ↗</a>`).join('')}
          <div id="app-editor" class="editor-card" data-code-block>
            <div class="code-toolbar">
              <div id="app-format">HTML</div>
              ${copyButton}
            </div>
            <div class="app-source">
              <pre id="code-display" aria-hidden="true"><code></code></pre>
              <textarea id="code-input" aria-label="Editable avatar example" spellcheck="false" autocapitalize="off" wrap="soft"></textarea>
            </div>
            <div class="app-tools">
              <label for="seed-input">User ID</label>
              <input id="seed-input" class="site-field" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="64">
              <button type="button" id="animated-toggle" role="switch" aria-checked="false">Animated<span></span></button>
            </div>
          </div>
        </div>
      </dialog>
    </div>
    <a class="app-more" href="/ui">Explore Navii UI →</a>
  </section>`;
}
