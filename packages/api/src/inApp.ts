import { examples } from './landingTemplates.js';

export function inApp(api: string, copyButton: string) {
  return `<section id="install" aria-labelledby="examples" data-api="${api.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}">
    <h2 id="examples">In your app</h2>
    <p class="blurb">See how Navii fits into the interfaces you build.</p>
    <div class="app-actions">
      <div id="usecases">${examples[0]!.label}</div>
      <div class="app-tabs" role="tablist" aria-label="Example view">
        <button id="app-preview" role="tab" aria-selected="true" aria-controls="preview-wrap">Preview</button>
        <button id="app-code" role="tab" aria-selected="false" tabindex="-1" aria-controls="app-editor">Code</button>
      </div>
    </div>
    <div class="app-panels">
      <div id="preview-wrap">
        <div id="app-demo"><noscript>Enable JavaScript to try these examples.</noscript></div>
        ${examples.map(({id, slug, label}) => `<a data-pv="${id}" href="/ui/components/${slug}" ${id === 'picker' ? '' : 'hidden'}>Open ${label} <span aria-hidden="true">↗</span></a>`).join('')}
      </div>
      <div id="app-editor" class="editor-card" data-code-block>
        <div class="code-toolbar">
          <div id="app-format">HTML</div>
          <span>Avatar code</span>
          ${copyButton}
        </div>
        <div class="app-source">
          <pre id="code-display" aria-hidden="true"><code></code></pre>
          <textarea id="code-input" aria-label="Editable avatar example" spellcheck="false" autocapitalize="off" wrap="soft"></textarea>
        </div>
        <div class="app-tools">
          <label for="seed-input">User ID</label>
          <input id="seed-input" class="site-field" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="42" value="42">
          <button type="button" id="animated-toggle" role="switch" aria-checked="false">Animated<span></span></button>
        </div>
      </div>
    </div>
    <aside class="app-callout" aria-labelledby="app-more">
      <div class="app-mascots" aria-hidden="true">${['designer', 'developer', 'artist'].map(job =>
        `<img loading="lazy" alt="" width="80" height="80" src="/avatar/app-${job}?job=${job}&amp;size=160&amp;fit=mascot">`).join('')}</div>
      <div>
        <h3 id="app-more">Building something bigger?</h3>
        <p>40 components and 20 complete pages for people and teams. Free to copy, ready to ship.</p>
      </div>
      <a href="/ui">Explore Navii UI <span aria-hidden="true">→</span></a>
    </aside>
  </section>`;
}
