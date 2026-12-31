import { avatarPlatform } from './avatarPlatform.js';
import { toolCharacter } from './toolCharacters.js';

const books = [
  ['Quickstart', 'quickstart', 'sailor', '#94ccff', '#548be0'],
  ['Customization', 'parts', 'artist', '#ffc3d4', '#eb7695'],
  ['Professions', 'professions', 'nurse', '#96e5ca', '#48b296'],
  ['API reference', 'http-api', 'developer', '#cfb6ff', '#9472e4'],
] as const;

function book([title, slug, character, cover, spine]: typeof books[number]) {
  return `<a class="doc-card" href="/docs/${slug}">
    <span class="book">
      <svg viewBox="0 0 64 78" shape-rendering="crispEdges" aria-hidden="true">
        <path fill="#372641" d="M4 3h58v73H4v-2H2v-2H0V7h2V5h2z"/>
        <path fill="${spine}" d="M4 4h56v70H5v-2H3V5h1z"/>
        <path fill="#372641" d="M5 64h55v9H5v-1H3v-6h2z"/>
        <path fill="#fff3cf" d="M6 65h53v7H6v-1H4v-5h2z"/>
        <path fill="#d7ab91" d="M6 65h53v2H7v2H5v-3h1zM8 70h24v1H8zm33-1h17v1H41z"/>
        <path fill="#b13c57" d="M45 66h7v12h-2v-2h-3v2h-2z"/>
        <path fill="#ff6b6d" d="M46 66h5v10h-1v-2h-3v2h-1z"/>
      </svg>
      <span class="book-cover">
        <svg viewBox="0 0 64 78" shape-rendering="crispEdges" aria-hidden="true">
          <path fill="#372641" d="M4 0h58v2h2v63H5v1H3v2H0V4h2V2h2z"/>
          <path fill="${spine}" d="M5 2h57v61H4v1H2V5h1V3h2z"/>
          <path fill="${cover}" d="M9 2h53v60H9zM4 4h2v57H4z"/>
          <path fill="#fff" opacity=".58" d="M5 2h56v1H5zM3 4h1v56H3zM9 3h1v58H9z"/>
          <path fill="#372641" opacity=".22" d="M7 2h1v61H7zM60 3h2v59H10v-1h50z"/>
          <path fill="#fff4bb" d="M2 10h5v2H2zm0 3h5v1H2zm0 39h5v2H2zm0 3h5v1H2zM17 19h1v5h-1zM15 21h5v1h-5zM52 30h1v5h-1zM50 32h5v1h-5zM48 14h2v2h-2zM19 36h2v2h-2z"/>
          <path fill="${spine}" d="M27 55h7v1h-7zm9-1h2v2h-2zm4 1h6v1h-6z"/>
        </svg>
        ${toolCharacter(character)}
        <span class="book-title">${title}</span>
      </span>
    </span>
  </a>`;
}

export const bookshelf = `<section id="reference" class="home-block">
  <h2>Documentation</h2>
  <div class="bookshelf">
    ${books.map(book).join('')}
    ${avatarPlatform(true)}
    ${avatarPlatform(true)}
  </div>
  <div class="hero-ctas"><a class="primary" href="/docs/overview">Explore documentation</a></div>
</section>`;

export const bookshelfStyles = `
  #reference { container-type:inline-size; scroll-margin-top:90px }
  .bookshelf {
    position:relative; isolation:isolate; display:grid; grid-template-columns:repeat(4,1fr);
    max-width:960px; margin:40px auto 32px; padding:0 4% 24px;
  }
  .bookshelf .dock { position:absolute; width:100%; height:42px; left:0; bottom:0; margin:0 }
  .bookshelf .dock:last-child { display:none }
  #reference .doc-card { display:block; width:84%; justify-self:center; container-type:inline-size; color:#2b2038; background:transparent; text-decoration:none }
  .doc-card:focus-visible { outline:3px solid var(--accent); outline-offset:5px }
  .book,.book-cover { display:block; position:relative }
  .book { perspective:650px; filter:drop-shadow(0 4px 0 #4b244418) }
  .book svg { display:block; width:100% }
  .book-cover { position:absolute; inset:0; transform-origin:12% center }
  .book-cover .tool-character { width:49%; right:20%; bottom:48% }
  .book-title {
    position:absolute; inset:54% 3% auto 13%; font:500 clamp(12px,9.6cqw,18px)/1.15 Inter,system-ui,sans-serif;
    letter-spacing:-.04em; overflow-wrap:anywhere;
  }
  @container (width < 17em) {
    #reference .bookshelf { grid-template-columns:1fr; gap:26px; max-width:320px; padding:0 }
    #reference .bookshelf .dock { display:none }
  }
  @container (width < 7.5em) {
    .book-cover { position:relative; display:block; padding-bottom:26px }
    .book > svg,.book-cover > svg:not(.tool-character) { display:none }
    .book-cover .tool-character { position:static; width:65%; margin:auto }
    .book-title { position:static; display:block; margin-top:6px }
  }
  @media (prefers-reduced-motion:no-preference) {
    .book,.book-cover { transition:transform .22s ease-out }
    .doc-card:is(:hover,:focus-visible) .book { transform:translateY(-7px) }
    .doc-card:is(:hover,:focus-visible) .book-cover { transform:rotateY(-19deg) }
  }
  @media (max-width:800px) {
    .bookshelf { grid-template-columns:repeat(2,1fr); max-width:480px; row-gap:52px; margin:30px auto 22px; padding:0 1% 22px }
    .bookshelf .dock { height:38px }
    .bookshelf .dock:last-child { display:block; bottom:calc(50% + 15px) }
    #reference .doc-card { width:90% }
  }
`;
