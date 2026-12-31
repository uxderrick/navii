import { copyButton } from './codeBlock.js';
import { teamSky } from './teamSky.js';
import { siteLogo, uiLogo } from './uiLogo.js';
import { toolCharacter } from './toolCharacters.js';
import { toolSnippet } from './toolAvatar.js';

const install = 'npm install @usenavii/core';
const example = toolSnippet('Nora', {});

function snippet(label: string, source: string) {
  return `<div${label === 'JavaScript' ? ' id="tool-js"' : ''} data-code-block>
    <div class="code-toolbar">${label}${copyButton}</div>
    <pre><code>${source}</code></pre>
  </div>`;
}

const profiles = [
  ['ama', 'Ama Mensah', 'Design'],
  ['alex', 'Alex Kim', 'Engineering'],
  ['mina', 'Mina Park', 'Marketing'],
] as const;

export const toolsAndUI = `
  <section class="home-block" id="tools" aria-labelledby="tools-title">
    <h2 id="tools-title">For designers and developers</h2>
    <div class="home-pair">
      <article id="figma">
        <div class="tool-title">
          <h3>In Figma</h3>
          <a class="secondary" href="/figma" target="_blank" rel="noopener">Get the plugin ↗</a>
        </div>
        <div class="figma-canvas">
          <div class="team-frame">
            ${toolCharacter('artist')}
            <strong>Project team</strong>
            <div class="team-layers" id="figma-layers">
              <div class="layer-selection" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
              ${profiles.map(([,name,role], i) => `<div class="layer">
                <span class="layer-photo"><img ${i ? 'hidden' : 'src="/avatar/Nora.svg?size=96&amp;background=none"'} alt=""></span>
                <span><b${i ? '' : ' id="layer-name"'}>${i ? name : 'Nora'}</b><small>${role}</small></span>
              </div>`).join('')}
            </div>
          </div>
          <div class="plugin-demo" role="group" aria-label="Navii plugin demo">
            <div>${siteLogo}<span>3 layers selected</span></div>
            <button id="fill-layers" type="button" aria-controls="figma-layers">
              <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3.5-1.4 5-3.5m4-5C15.5 7 17 6 19 6h2m-3-3 3 3-3 3"/>
              </svg>
              <span>Generate avatars</span>
            </button>
            <span id="layer-status" role="status"></span>
          </div>
        </div>
      </article>
      <article id="developer">
        <div class="tool-title">
          <h3>In your code</h3>
          <a class="secondary" href="/docs/quickstart">Read the docs →</a>
        </div>
        <div class="terminal">
          ${toolCharacter('developer')}
          ${snippet('Terminal', install)}
          ${snippet('JavaScript', example)}
          <div class="tool-result">
            <img id="tool-output" src="/avatar/Nora.svg?size=96&amp;background=none" width="68" height="68" alt="Avatar for Nora">
            <label>Name or user ID<input id="tool-name" maxlength="64" value="Nora" placeholder="Nora" autocomplete="off" spellcheck="false"></label>
          </div>
        </div>
      </article>
    </div>
  </section>
  <section class="home-block" id="home-ui" aria-labelledby="more-title">
    ${teamSky}
    <div class="team-intro">
      ${uiLogo}
      <h2 id="more-title">More than avatars.</h2>
      <p>40 components. 20 ready-to-use pages.<br>Free to use. Yours to customize.</p>
      <div class="hero-ctas"><a class="primary" href="/ui">Explore Navii UI</a></div>
    </div>
    <div class="team-window" inert aria-hidden="true">
      ${toolCharacter('artist')}${toolCharacter('developer')}
      <div id="team-preview"></div>
    </div>
  </section>`;
