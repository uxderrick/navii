import { contributorFaces } from './contributors.js';
import { toolCharacter } from './toolCharacters.js';

const sponsors = [
  { name: 'Sentry', href: 'https://sentry.io/', logo: '/logos/sentry.svg' },
];

const chest = `<svg class="treasure" viewBox="0 0 60 44" shape-rendering="crispEdges" aria-hidden="true">
  <path fill="#513057" opacity=".23" d="M6 39h48v3H6z"/>
  <path fill="#4e2946" d="M10 23h40v16H10zM12 21h36v2H12zM12 15h36v6H12z"/>
  <path fill="#9d4440" d="M12 25h36v12H12z"/>
  <path fill="#e47737" d="M12 26h36v4H12zm0 5h36v3H12z"/>
  <path fill="#ffbd47" d="M13 24h4v13h-4zm30 0h4v13h-4zM11 35h38v2H11z"/>
  <path fill="#fff298" d="M14 25h2v8h-2zm30 0h2v8h-2z"/>
  <g fill="#ffb222" stroke="#8f452b">
    <path d="M14 23v-5h6v-3h6v3h5v-5h7v4h6v3h3v3z"/>
    <path d="M3 35h6v4H3zm47-3h6v7h-6zm-3 4h6v3h-6z"/>
  </g>
  <path fill="#fff6a4" d="M16 19h6v2h-6zm16-5h5v2h-5zm6 4h5v2h-5zM3 35h6v1H3zm47-3h6v1h-6zm-3 4h6v1h-6z"/>
  <g class="chest-lid">
    <path fill="#4e2946" d="M9 26V15h2v-3h3v-2h32v2h3v3h2v11z"/>
    <path fill="#bf5436" d="M11 24v-8h2v-3h3v-1h28v1h3v3h2v8z"/>
    <path fill="#ff9f3d" d="M13 16v-2h34v2zm-2 2h38v2H11z"/>
    <path fill="#ffd056" d="M14 13h4v10h-4zm28 0h4v10h-4zM11 22h38v2H11z"/>
    <path fill="#fff9ac" d="M15 14h2v5h-2zm28 0h2v5h-2zM12 22h12v1H12z"/>
    <path fill="#4e2946" d="M24 20h12v9H24z"/>
    <path fill="#ffca48" d="M26 21h8v6h-8z"/>
    <path fill="#613549" d="M29 22h2v4h-2z"/>
  </g>
  <path fill="#ffb733" d="M6 10h2v6H6zm-2 2h6v2H4zm48-7h2v6h-2zm-2 2h6v2h-6z"/>
</svg>`;

const builders = `${toolCharacter('artist')}
  <svg class="bricks" viewBox="0 0 32 24" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#573047" d="M1 23v-9h4V8h5V2h12v6h6v6h3v9z"/>
    <path fill="#ef8256" d="M11 3h10v5H11zM6 9h9v5H6zm10 0h11v5H16zM2 15h9v6H2zm10 0h9v6h-9zm10 0h8v6h-8z"/>
    <path fill="#ffc37c" d="M11 3h10v1H11zM6 9h9v1H6zm10 0h11v1H16zM2 15h9v1H2zm10 0h9v1h-9zm10 0h8v1h-8z"/>
  </svg>${toolCharacter('developer')}`;

function scene(art: string) {
  return `<div class="community-scene" aria-hidden="true">
    <svg class="bank" viewBox="0 0 180 28" preserveAspectRatio="none" shape-rendering="crispEdges">
      <path fill="currentColor" opacity=".2" d="M0 9h10V6h8V4h10v3h6v4h15v4h12v4h60v-5h12v-3h16V7h14V4h10v4h7v20H0z"/>
      <path fill="currentColor" opacity=".5" d="M0 14h12v3h14v-3h10v4h14v3h77v-3h12v-3h17v2h10v-5h14v16H0z"/>
      <path fill="currentColor" d="M0 23h24v-2h19v2h10v-2h76v2h18v-2h19v2h14v5H0z"/>
      <path fill="#fff6bc" d="M14 19h2v2h-2zm22 4h2v2h-2zm109-4h2v2h-2zm16 4h2v2h-2z"/>
    </svg>${art}
  </div>`;
}

export function community(api: string) {
  return `<section id="sponsors" class="home-block" aria-labelledby="sponsors-title">
    <h2 id="sponsors-title">The people behind Navii</h2>
    <div class="home-pair">
      <article class="supporters">
        <h3>Supported by</h3>
        <div class="logos-row">
          ${sponsors.map(({ name, href, logo }) => `
            <a class="logo" href="${href}" target="_blank" rel="noopener sponsored">
              <img class="lg" src="${logo}" alt="${name}" />
            </a>`).join('')}
        </div>
        <div class="hero-ctas"><a class="primary" href="mailto:partners@navii.dev?subject=Navii%20sponsorship">Become a sponsor</a></div>
        ${scene(chest)}
      </article>
      <article class="makers">
        <h3>Built by people like you.</h3>
        <div class="crew">${contributorFaces(api)}</div>
        <div class="hero-ctas"><a class="primary" href="/docs/contributors">Meet our contributors</a></div>
        ${scene(builders)}
      </article>
    </div>
  </section>`;
}

export const communityStyles = `
  #sponsors { scroll-margin-top:90px }
  .supporters { background:#eeeaff; --ground:#bca6ee }
  .makers { background:#def8ec; --ground:#81cfab }
  #sponsors article { padding-inline:0 }
  #sponsors h3 { padding:0 14px; text-wrap:balance }
  #sponsors .logos-row,.crew { display:flex; align-items:center; justify-content:center; min-height:136px; width:100%; position:relative }
  #sponsors .logos-row { flex-wrap:wrap; gap:16px }
  #sponsors .logo img { width:clamp(148px,16vw,184px); height:auto }
  #sponsors .hero-ctas { margin:0 12px 18px }
  #sponsors .primary { background:#211e29; border-color:transparent; color:white }
  #sponsors .primary:is(:hover,:focus-visible) { background:#5734c7 }
  .crew button { background:none; border:none; cursor:pointer; padding:0; border-radius:50% }
  .crew button + button { margin-left:-14px }
  .crew img { display:block; width:68px; height:68px; border-radius:50%; border:3px solid #def8ec; background:white }
  .crew button span { position:absolute; left:5%; width:90%; bottom:8px; overflow-wrap:anywhere; pointer-events:none; font:500 13px/1.3 Inter,system-ui,sans-serif; color:#254638; visibility:hidden }
  .crew button:focus-visible { outline:2px solid #5734c7 }
  .crew:is(:hover,:focus-within) button + button { margin-left:3px }
  .crew button:focus-visible span,.crew:not(:has(:focus-visible)) button:hover span,.crew:not(:has(button:hover)) button:focus span { visibility:visible }
  .community-scene { width:100%; position:relative; display:flex; align-items:end; justify-content:center; margin-top:auto; height:90px; padding-bottom:10px; color:var(--ground) }
  .community-scene .bank { position:absolute; inset:auto 0 0; width:100%; height:72px }
  .community-scene .tool-character,.community-scene .treasure,.community-scene .bricks { position:relative; inset:auto }
  .community-scene .tool-character { width:68px }
  .community-scene .bricks { width:60px; margin-inline:-5px }
  .community-scene .treasure { width:116px; margin-bottom:-8px }
  @media (prefers-reduced-motion:no-preference) {
    .crew button { transition:margin-left .2s ease }
    .chest-lid { transition:transform .28s ease-out; transform-origin:50% 10px }
    .supporters:is(:hover,:focus-within) .chest-lid { transform:translateY(-6px) scaleY(.62) }
  }
`;
