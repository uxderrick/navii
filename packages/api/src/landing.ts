import { socialImage } from './socialImage.js';
import { cove, meadow, sunset } from './collectionScenes.js';
import { avatarPlatform } from './avatarPlatform.js';
import { numbersSection, numbersStyles } from './numbers.js';
import { sailboat, sendOffStyles } from './sendOff.js';
import { community, communityStyles } from './community.js';
import { codeStyles, copyButton, copyScript, highlightScript } from './codeBlock.js';
import { siteTheme } from './siteTheme.js';
import { siteFooter, siteFooterStyles } from './siteFooter.js';
import { siteNav, siteNavStyles } from './siteNav.js';
import { BUILT_IN_PACKS, renderAvatarInner, selectAvatar, PROFESSION_GROUPS, PROFESSION_IDS, type Profession } from '@usenavii/core';
import { bookshelf, bookshelfStyles } from './bookshelf.js';
import { toolsAndUI } from './homeTools.js';
import { inApp } from './inApp.js';

const initialName = 'Nora';
const API_BASE = process.env['NAVII_API_BASE'] ?? 'https://api.navii.dev';
const SITE_BASE = process.env['NAVII_SITE_BASE'] ?? 'https://navii.dev';
const OG_IMAGE = socialImage(`${SITE_BASE}/og/home.png`);

const cast = [
  { seed: 'pip', job: 'developer' }, { seed: 'Zee', job: 'photographer' },
  { seed: 'ben', job: 'artist' }, { seed: 'milo', job: 'chef' },
  { seed: 'kai', pack: 'accra-gallery', href: '/accra-packs' },
  { seed: 'rio', pack: 'lagos-danfo', href: '/lagos-packs' },
  { seed: 'iris', pack: 'nairobi-matatu', href: '/nairobi-packs' },
  { seed: 'Jo', job: 'doctor' },
] as const;

const tiles = cast.map(member => {
  const { seed } = member;
  const look = 'job' in member ? member.job : member.pack;
  const href = 'job' in member ? `/builder#professions/${look}` : member.href;
  const spec = selectAvatar(seed, 'job' in member
    ? { job: member.job, professionParts: { classic: true } }
    : { packs: [member.pack] });
  delete spec.bgColor;
  spec.background = 'none';
  return `<a class="tile" href="${href}" data-seed="${seed}" data-style="${look}" aria-label="Try ${look.replaceAll('-', ' ')}">
    <svg aria-hidden="true" viewBox="-8 -8 116 116">${renderAvatarInner(spec)}</svg></a>`;
}).join('');

const packSamples = ['halloween', 'pastel', 'accra-gallery', 'neon', 'earth'];
const jobSamples: [Profession, string][] = [
  ['doctor', 'Jo'], ['developer', 'Pip'], ['chef', 'Milo'],
  ['pilot', 'Bea'], ['artist', 'Ben'], ['photographer', 'Odi'],
];

function gallerySample(route: 'packs' | 'professions', id: string, seed: string) {
  const pack = route === 'packs';
  const label = pack ? BUILT_IN_PACKS.find(p => p.id === id)?.name : id[0]!.toUpperCase() + id.slice(1);
  const params = pack ? 'packs=' + id : 'job=' + id + '&amp;identity=classic&amp;fit=mascot&amp;background=none';
  return `<a ${pack ? `data-pack="${id}" ` : `data-job="${id}" data-sample="${seed}" `}href="/builder#${route}/${id}?seed=${seed}" aria-label="Customize ${label} in Builder">
    ${pack ? '<span class="pack-tile">' : ''}
    <img src="/avatar/${seed}.svg?${params}&amp;size=320" width="320" height="320" loading="lazy" alt="">
    <span>${label}</span>
    ${pack ? '</span>' : ''}
  </a>`;
}

const actions = (label: string) => `<div class="hero-ctas">
  <a class="primary" href="/builder" data-builder>${label}</a>
  <a class="secondary" href="/docs/quickstart">Install Navii</a>
</div>`;
const styleOption = (id: string) => `<option value="${id}">${id === 'dj' ? 'DJ' : id[0]!.toUpperCase() + id.slice(1).replaceAll('-', ' ')}</option>`;
export function landingHtml(numbers?: unknown): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Navii | Avatar Generator and SVG Avatar API for Apps</title>
<meta name="description" content="Generate consistent mascot avatars from a user ID. Use the SVG and PNG avatar API, build a custom character, or download free Figma avatar kits." />
<meta name="theme-color" content="#fffefb" />
<meta name="color-scheme" content="light" />
<meta name="author" content="uxderrick" />
<meta name="keywords" content="avatar, avatars, mascot, deterministic avatar, identicon, placeholder avatar, user avatar, svg avatar, png avatar, dicebear alternative, generated avatar" />
<meta name="robots" content="index, follow, max-image-preview:large" />

<link rel="canonical" href="${SITE_BASE}/" />

<!-- icons (relative so they work on both landing + api origins, and in local dev) -->
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="alternate icon" href="/favicon.ico" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<link rel="mask-icon" href="/favicon.svg" color="#c084fc" />

<!-- preconnect to API origin (icons + cast images) -->
<link rel="preconnect" href="${API_BASE}" crossorigin />
<link rel="dns-prefetch" href="${API_BASE}" />

<!-- Inter from Google Fonts (variable, optical sizing) -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&display=swap" rel="stylesheet" />

<!-- Open Graph -->
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Navii" />
<meta property="og:title" content="Navii | Avatar Generator and SVG Avatar API for Apps" />
<meta property="og:description" content="Drop-in deterministic mascot avatars. Same seed in, same face out, every time." />
<meta property="og:url" content="${SITE_BASE}/" />
<meta property="og:image" content="${OG_IMAGE}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="Five Navii mascots below the line 'A face for every user.'" />
<meta property="og:locale" content="en_US" />

<!-- Twitter -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Navii | Avatar Generator and SVG Avatar API for Apps" />
<meta name="twitter:description" content="Drop-in deterministic mascot avatars. Same seed in, same face out, every time." />
<meta name="twitter:image" content="${OG_IMAGE}" />
<meta name="twitter:image:alt" content="Five Navii mascots below the line 'A face for every user.'" />

<!-- Structured data: software application -->
<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Navii',
  description: 'Deterministic mascot avatar service. Seed in, SVG/PNG out, every time.',
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Any',
  url: SITE_BASE,
  image: OG_IMAGE,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  author: { '@type': 'Person', name: 'uxderrick', url: 'https://github.com/uxderrick' },
  license: 'https://opensource.org/licenses/MIT',
})}</script>

<link rel="stylesheet" href="/playgrounds/inApp.css">
<style>
  ${siteTheme}
${codeStyles}
  *, *::before, *::after { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  html, body { margin: 0; background: var(--bg); color: var(--ink); }
  section { scroll-margin-top: 80px; }
  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
  }
  body {
    font: 16px/1.6 'Inter', 'Inter Display', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    font-feature-settings: 'cv11', 'ss01', 'ss03';
    font-optical-sizing: auto;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }
  a { color: var(--ink); text-decoration: none; }
  a:hover { color: var(--accent); }
  code, pre, .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 13.5px; }
  .container { max-width: 1192px; margin: 0 auto; padding: 0 24px; }
  hr.rule { border: 0; border-top: 1px solid var(--line); margin: 88px 0; }

  /* ── nav ── */
  ${siteNavStyles}
${siteFooterStyles}

  .hero { text-align:center }
  .scene {
    position:relative; isolation:isolate; overflow:clip; margin-inline:calc(50% - 50vw);
    min-height:min(50vw,920px); padding:clamp(48px,5vw,112px) 16px min(20vw,380px);
  }
  .bay {
    position:absolute; z-index:-2; inset:auto 0 0; width:100%; height:min(50vw,920px);
    mask-image:linear-gradient(transparent,#000 12%); pointer-events:none;
  }
  h1 { margin:0; font-size:clamp(48px,5.25vw,84px); line-height:1.06; letter-spacing:-.042em; font-weight:600; overflow-wrap:anywhere }
  h1 em { display:block; font-style:normal; color:var(--accent) }
  .lede { color: var(--muted); font-size: clamp(15px, 1.45vw, 18px); line-height: 1.5; max-width: 44ch; margin: 20px 0; }
  .lede { margin: 18px auto 22px; text-wrap: balance; }
  #cast { position:absolute; inset:auto 0 0; height:min(50vw,920px); z-index:-1; pointer-events:none }
  .tile {
    position:absolute; bottom:1%; left:var(--x); translate:-50% 0; width:clamp(56px,9.5vw,168px);
    pointer-events:auto; border-radius:50%;
  }
  .tile svg { display:block; width:100%; pointer-events:none; filter:drop-shadow(0 3px 0 #321d4030) }
  .tile:nth-child(1) { --x:29% }
  .tile:nth-child(2) { --x:69% }
  .tile:nth-child(3) { --x:39%; bottom:-1% }
  .tile:nth-child(4) { --x:60%; bottom:-1% }
  .tile:nth-child(5) { --x:8%; bottom:-1% }
  .tile:nth-child(6) { --x:18% }
  .tile:nth-child(7) { --x:81%; bottom:-1% }
  .tile:nth-child(8) { --x:92% }
  @media (prefers-reduced-motion:no-preference) {
    .tile svg { animation:drift 4s ease-in-out infinite alternate; transition:scale .25s }
    .scene:focus-within .tile :is(svg,.eyes) { animation-play-state:paused }
    .tile:nth-child(even) svg { animation-delay:-3s; animation-duration:5s }
    .tile:is(:hover,:focus-visible) svg { animation-play-state:paused; scale:1.06 }
    .tile .eyes { transform-box:fill-box; transform-origin:center; animation:blink 6s infinite; translate:var(--dx,0px) var(--dy,0px) }
    .tile:nth-child(2n) .eyes { animation-delay:-2s }
    .tile:nth-child(3n) .eyes { animation-delay:-4s }
    @keyframes drift { to { translate:0 -4%; rotate:4deg } }
    @keyframes blink { 0%, 94%, 98%, 100% { scale:1 } 96% { scale:1 .08 } }
  }
  @media (min-width:761px) and (max-width:1050px) {
    .scene { padding-bottom:28vw }
    .bay, #cast { height:58vw }
  }
  @media (max-width:760px) {
    .scene { padding:38px 16px max(43vw, 190px) }
    h1 { font-size:clamp(38px,10.8vw,56px) }
    .scene .lede { margin:16px auto; max-width:28ch }
    .bay, #cast { height:66vw }
    .bay { mask-image:linear-gradient(transparent,#000 24%) }
    .tile:nth-child(n+5) { display:none }
    .tile { width:19%; bottom:-1% }
    .tile:nth-child(1) { --x:13% }
    .tile:nth-child(2) { --x:86% }
    .tile:nth-child(3) { --x:33%; bottom:-2% }
    .tile:nth-child(4) { --x:66%; bottom:-2% }
  }
  :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .hero-ctas { display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; margin-top: 22px; }
  .hero-ctas a {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 8px 20px; min-height: 44px; justify-content: center;
    border-radius: 999px;
    font-size: 15px;
    font-weight: 500;
    transition: border-color .15s, color .15s, background .15s;
  }
  .hero-ctas a.primary {
    background: var(--ink);
    color: white;
    border: 1px solid var(--ink);
  }
  .hero-ctas a.primary:hover { background: var(--accent-2); border-color: var(--accent-2); color: white; }
  .hero-ctas a.secondary {
    background: white;
    color: var(--ink);
    border: 1px solid color-mix(in srgb, currentColor 10%, transparent);
  }

  .hero-ctas a.secondary:hover { color: var(--accent); border-color: var(--accent); }
  .hero-ctas a svg { width: 14px; height: 14px; }

  section h2 { overflow-wrap:anywhere; font-size: clamp(24px,2.5vw,32px); line-height: 1.1; letter-spacing: -.045em; font-weight: 600; margin: 0; }
  #examples { scroll-margin-top: 80px; }
  ${numbersStyles}
  ${sendOffStyles}
  @media (max-width: 540px) {
    .scene { padding-bottom:56vw }
    .container { padding: 0 16px; }
    .hero-ctas { gap: 8px; }
    .hero-ctas a { font-size: 14px; padding-inline: 14px; }
  }
  #trusted { text-align:center; margin:clamp(56px,7vw,104px) auto; scroll-margin-top:90px }
  .brand-grid {
    --columns:7; display:flex; flex-wrap:wrap; justify-content:center; align-items:center;
    max-width:1024px; margin:clamp(20px,3vw,36px) auto 0; row-gap:clamp(10px,2vw,24px);
  }
  .logo { display:inline-flex; align-items:center; min-height:48px }
  .logo:focus-visible { outline:3px solid var(--accent); outline-offset:2px }
  .brand-grid .logo {
    width:calc(100% / var(--columns)); justify-content:center; min-width:0; min-height:60px;
    border-radius:14px; color:var(--muted); font:var(--card-label); overflow-wrap:anywhere;
    filter:grayscale(1) contrast(.72); opacity:.78;
  }
  .brand-grid .logo[aria-label="Zelos"] { color:#693cde }
  .brand-grid .logo[aria-label="Elorm UI"] { color:#2764d5 }
  .brand-grid :is(img,svg) { display:block; width:auto; height:clamp(20px,2.5vw,26px); max-width:80%; object-fit:contain }
  .brand-grid .lg { height:clamp(30px,4vw,40px) }
  .brand-grid .logo[data-light] { filter:grayscale(1) brightness(.46) }
  .brand-grid [data-light] img { padding:6px 9px; box-sizing:content-box; border-radius:10px; max-width:74% }
  html.harbour-dark .brand-grid .logo { filter:grayscale(1) contrast(.6) brightness(2) }
  @media (hover:hover) {
    #trusted .logo:hover { filter:none; opacity:1 }
    .brand-grid [data-light]:hover img { background:#211e29 }
  }
  #trusted .logo:is(:focus-visible,[data-pressed]) { filter:none; opacity:1 }
  .brand-grid [data-light]:is(:focus-visible,[data-pressed]) img { background:#211e29 }
  @media (hover:hover) and (prefers-reduced-motion:no-preference) {
    .brand-grid .logo { transition:filter .18s ease, opacity .18s ease }
    .brand-grid [data-light] img { transition:background-color .18s ease }
  }
  @media (max-width:900px) { .brand-grid { --columns:5 } }
  @media (max-width:600px) {
    .brand-grid { --columns:3 }
    .brand-grid .logo { min-height:52px; font-size:13px }
  }
  ${communityStyles}
  ${bookshelfStyles}

  /* ── api reference (legacy, unused; retained for safety) ── */
  .ref-endpoint {
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--bg-2);
    padding: 28px;
    margin-bottom: 20px;
  }
  .ref-endpoint h3 {
    margin: 0 0 6px;
    display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap;
    font-size: 18px;
    font-weight: 600;
    letter-spacing: -0.005em;
  }
  .ref-endpoint h3 .verb {
    color: var(--accent);
    font: 11.5px ui-monospace, monospace;
    background: rgba(192, 132, 252, 0.12);
    border: 1px solid rgba(192, 132, 252, 0.3);
    padding: 2px 8px;
    border-radius: 5px;
    letter-spacing: 0.05em;
  }
  .ref-endpoint h3 .path {
    font: 16px ui-monospace, monospace;
    color: var(--ink);
  }
  .ref-endpoint > p.desc {
    margin: 0 0 18px;
    color: var(--muted);
    font-size: 14.5px;
  }

  .params-list { margin: 0 0 18px; }
  .params-list h4 {
    margin: 14px 0 8px;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted-2);
  }
  .params-list dl {
    display: grid;
    grid-template-columns: max-content max-content 1fr;
    gap: 0;
    margin: 0;
    border-top: 1px solid var(--line);
  }
  .params-list dt, .params-list dd {
    padding: 8px 12px 8px 0;
    border-bottom: 1px solid var(--line);
    font-size: 13px;
  }
  .params-list dt { font-family: ui-monospace, monospace; color: var(--ink); font-weight: 500; }
  .params-list dd.type { font-family: ui-monospace, monospace; color: var(--accent); font-size: 12px; }
  .params-list dd.desc { color: var(--muted); }

  .examples h4 {
    margin: 18px 0 10px;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted-2);
  }
  .examples .ex {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 14px;
    align-items: center;
    padding: 10px 0;
    border-top: 1px solid var(--line);
  }
  .examples .ex:first-of-type { border-top: 1px solid var(--line); }
  .examples .ex .label {
    color: var(--muted);
    font-size: 12px;
    grid-column: 1 / -1;
    margin: 0 0 -2px;
  }
  .examples .ex code {
    color: var(--ink);
    word-break: break-all;
    line-height: 1.55;
    grid-column: 1;
  }
  .examples .ex .preview {
    width: 56px; height: 56px;
    border-radius: 12px;
    background: var(--bg-3);
    border: 1px solid var(--line);
    grid-column: 2;
    overflow: hidden;
    display: grid; place-items: center;
  }
  .examples .ex .preview img { width: 100%; height: 100%; display: block; }

</style>

<!-- analytics (umami, self-hosted) -->
<script defer src="https://analytics.uxderrick.com/script.js" data-website-id="9adc73e7-ce4c-454c-bd2c-663eca5c9abe"></script>
</head>
<body id="top">
${siteNav()}
<div class="container">
  <header class="hero">
    <div class="scene">
      <picture>
        <source media="(max-width:760px)" srcset="/navii-bay-760.webp">
        <img class="bay" src="/navii-bay-1440.webp" width="1440" height="720" fetchpriority="high" alt="">
      </picture>
      <div>
        <h1>A face for <em>every user.</em></h1>
        <p class="lede">Free, playful avatars for your apps and designs.</p>
        ${actions('Try the Builder')}
      </div>
      <section id="cast" aria-label="Choose a mascot">${tiles}</section>
    </div>
    <div class="generator" id="generator">
      <h2>Meet your Navii</h2>
      <div class="avatar-cove">
        ${cove}
        <div class="podium">
          <img id="mascot" alt="Your avatar" src="${API_BASE}/avatar/${initialName}.svg?size=320">
          ${avatarPlatform()}
        </div>
      </div>
      <div class="setup">
        <div class="fields">
          <label for="avatar-name">Name or user ID</label>
          <div class="name-field site-field">
            <input id="avatar-name" placeholder="Name or ID" value="${initialName}" maxlength="64" autocomplete="off">
            <button id="shuffle" type="button" aria-label="Randomize name" title="Randomize name">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3.5-1.4 5-3.5m4-5C15.5 7 17 6 19 6h2m-3-3 3 3-3 3"/>
              </svg>
            </button>
          </div>
          <div class="style-field">
            <div class="style-heading">
              <label for="avatar-style">Style</label>
              <span id="active-style" aria-live="polite"></span>
              <div id="style-menu"></div>
            </div>
            <select id="avatar-style" class="site-field" aria-label="Profession or pack">
                <option value="">Classic</option>
                ${Object.entries(PROFESSION_GROUPS).map(([name, jobs]) =>
                  `<optgroup label="${name}">${jobs.map(styleOption).join('')}</optgroup>`).join('')}
                <optgroup label="Packs">${BUILT_IN_PACKS.map(({id}) => styleOption(id)).join('')}</optgroup>
            </select>
            <div class="looks" role="group" aria-label="Quick styles">
              ${[['', '#ede7ff'], ['chef', '#ffebc6'], ['developer', '#d7edff'], ['artist', '#e0f3c3'], ['photographer', '#ffe2ec']].map(([look,tint]) =>
                `<button type="button" data-look="${look}" style="--tint:${tint}" title="${look || 'Classic'}" aria-label="${look || 'Classic'}"><img alt=""></button>`).join('')}
            </div>
          </div>
          <div class="controls">
            <button id="copy-avatar" type="button" aria-label="Copy avatar URL" title="Copy avatar URL">
              <span id="copy-status" role="status"></span>
              <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path class="link" d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                <path class="check" d="m5 12 4 4L19 6"/>
              </svg>Copy URL
            </button>
            <a href="/builder" data-builder>Customize <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </div>
    </div>
  </header>
  ${inApp(API_BASE, copyButton)}

  <section id="collection" class="home-block" aria-labelledby="collection-title">
    <h2 id="collection-title">Explore the collection</h2>
    <div class="home-pair">
      <article id="pack-gallery">
        ${sunset}
        <div class="collection-title">
          <h3>Avatar packs</h3>
          <a data-gallery href="/packs">All ${BUILT_IN_PACKS.length} packs →</a>
        </div>
        <div class="pack-art">
          ${packSamples.map(id => gallerySample('packs', id, initialName)).join('')}
        </div>
      </article>
      <article id="job-gallery">
        ${meadow}
        <div class="collection-title">
          <h3>Professions</h3>
          <a data-gallery href="/professions">All ${PROFESSION_IDS.length} professions →</a>
        </div>
        <div class="job-art">
          ${[0, 3].map(start => `<div class="job-row">
            ${avatarPlatform(true)}
            ${jobSamples.slice(start, start + 3).map(([job, seed]) => gallerySample('professions', job, seed)).join('')}
          </div>`).join('')}
        </div>
      </article>
    </div>
  </section>

  ${toolsAndUI}
  ${bookshelf}
  <section id="trusted" aria-labelledby="trusted-title">
    <h2 id="trusted-title">Built with Navii</h2>
    <div class="brand-grid">
      <a class="logo" href="https://visitzelos.com/" target="_blank" rel="noopener" aria-label="Zelos">
        <svg viewBox="0 0 128.7 43.7" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="currentColor" d="M0,39.93v-.87l16.24-22.79H1.48v-4.96h23.56v.9l-16.22,22.76h15.42v4.96H0Z"/><path fill="currentColor" d="M51.67,26.91h2.76c.21-3.43-.19-6.39-1.21-8.88-1.02-2.49-2.55-4.41-4.6-5.76-2.05-1.35-4.53-2.03-7.45-2.03s-5.24.63-7.34,1.88c-2.1,1.25-3.74,3.03-4.92,5.33-1.18,2.3-1.76,5.01-1.76,8.14,0,2.95.6,5.54,1.79,7.78,1.19,2.24,2.86,3.97,5.01,5.22,2.15,1.25,4.64,1.87,7.49,1.87s5.29-.7,7.55-2.11c2.26-1.4,3.95-3.39,5.06-5.95l-5.43-1.72c-.71,1.47-1.69,2.59-2.95,3.38-1.26.79-2.76,1.18-4.49,1.18-2.63,0-4.65-.86-6.04-2.58-1.15-1.42-1.82-3.34-2.02-5.74h18.56ZM35.14,17.77c1.4-1.75,3.48-2.62,6.25-2.62,2.51,0,4.38.79,5.6,2.38.92,1.2,1.51,2.88,1.76,5.06h-15.51c.29-1.99.92-3.6,1.9-4.82Z"/><path fill="currentColor" d="M60.89,39.66V.71h5.54v38.95h-5.54Z"/><path fill="currentColor" d="M117.1,40.19c-3.48,0-6.32-.77-8.51-2.31-2.19-1.54-3.53-3.7-4.03-6.49l5.67-.88c.35,1.48,1.17,2.65,2.45,3.51,1.28.86,2.87,1.28,4.78,1.28,1.73,0,3.09-.35,4.07-1.06.98-.71,1.47-1.68,1.47-2.91,0-.72-.17-1.31-.52-1.76-.34-.45-1.06-.88-2.16-1.28-1.1-.41-2.76-.91-5.01-1.51-2.46-.64-4.4-1.32-5.84-2.05-1.44-.73-2.46-1.59-3.07-2.57-.61-.98-.91-2.17-.91-3.56,0-1.73.46-3.24,1.38-4.53.92-1.29,2.21-2.29,3.88-2.99s3.63-1.06,5.87-1.06,4.14.34,5.86,1.03c1.71.69,3.1,1.67,4.16,2.93,1.06,1.26,1.7,2.74,1.91,4.44l-5.67,1.03c-.19-1.38-.84-2.46-1.93-3.26-1.1-.79-2.52-1.23-4.27-1.3-1.68-.07-3.04.21-4.08.83-1.04.63-1.56,1.49-1.56,2.58,0,.64.2,1.18.6,1.62.4.44,1.17.87,2.32,1.27,1.15.41,2.84.89,5.09,1.46,2.4.62,4.31,1.3,5.72,2.05,1.41.75,2.42,1.64,3.03,2.68.61,1.03.91,2.28.91,3.75,0,2.83-1.03,5.04-3.09,6.65-2.06,1.61-4.9,2.41-8.52,2.41Z"/><path fill="currentColor" d="M102.27,30.69v-.07s-6.48-19.38-6.48-19.38l-.03-.07c-.44-1-1.44-2.14-3.6-1.85h0c-.36.05-1.71.31-8.15,1.6-1.16.23-2.01.4-2.09.42l-.24.04c-1.16.18-2.92.46-3.89.78-1.32.43-1.78,1.56-2.16,2.47-1.09,2.64-2.04,5.43-2.96,8.12-.78,2.28-1.59,4.65-2.47,6.89l-.04.1v.1c-.09.75-.1,1.87.8,2.85l13.16,10.23.09.06c.59.34,1.14.47,1.64.47.78,0,1.45-.31,1.99-.63,2.35-1.39,4.66-3.06,6.9-4.68,2.07-1.5,4.21-3.05,6.36-4.35l.14-.11c.83-.83,1.16-1.8,1-2.98ZM74.14,30.12c.08-.59,1.39-2.04,2.25-3,.75-.84,1.46-1.63,1.84-2.25,0,0,0,0,0,0,.07-.01.11,0,.14,0l4.56,13.38s-.09-.06-.14-.09c-1.42-.93-2.84-2.13-4.22-3.3-1.29-1.09-2.63-2.23-4-3.16-.17-.15-.57-.55-.43-1.57ZM86.13,38.59l-4.62-13.96s.05-.04.07-.05c.03.01.09.03.13.05.04.02.09.04.13.05l15.58,7.2c.12.08.17.19.19.27.03.11.02.23-.02.34l-9.51,6.6c-.36.24-.77.31-1.13.2-.34-.1-.63-.35-.81-.71ZM98.28,28.81c-.16.11-.37.1-.59-.02-2.47-1.24-5.06-2.37-7.56-3.46-2.45-1.07-4.99-2.18-7.39-3.38-.08-.04-.17-.08-.26-.12-.19-.09-.54-.26-.62-.34.79-.64,4.56-3.33,7.36-5.32,2.02-1.44,3.33-2.37,4.18-2.99l5.08,15.23c0,.23-.12.34-.2.39ZM80.08,19.13c-.08.03-.14-.05-.15-.05h0c-.16-.37-.58-2.7-.61-3.2-.05-.64.09-.88.77-1.27l9.09-1.89-9.1,6.4ZM77.01,19.18l.03.17c.14.7.28,1.37.28,2l-1.91,2.38,1.59-4.54Z"/></svg>
      </a>
      <a class="logo" href="https://play.salifuandmaster.com/" target="_blank" rel="noopener" aria-label="Unwrapped">
        <img src="https://play.salifuandmaster.com/ui/brand/unwrapped-logo.png" alt="Unwrapped" />
      </a>
      <a class="logo" href="https://sortagame.netlify.app/" target="_blank" rel="noopener" aria-label="Sorta">
        <img class="lg" src="/logos/sorta.png" alt="Sorta" />
      </a>
      <a class="logo" href="https://piply.ai/" target="_blank" rel="noopener" aria-label="Piply">
        <img class="lg" src="/logos/piply.png" alt="Piply" />
      </a>
      <a class="logo" href="https://stacx-creator.netlify.app/" target="_blank" rel="noopener" aria-label="Stacx">
        <img class="lg" src="/logos/stacx.png" alt="Stacx" />
      </a>
      <a class="logo" href="https://geniusbudget.app/" target="_blank" rel="noopener" aria-label="Genius Budget">
        <img class="lg" src="/logos/genius.png" alt="Genius Budget" />
      </a>
      <a class="logo" href="https://clerra.app/" aria-label="Clerra" data-light>
        <img src="/logos/clerra.svg" alt="Clerra" />
      </a>
      <a class="logo" href="https://fleetlinq.online/" target="_blank" rel="noopener" aria-label="Fleetlinq">
        <img class="lg" src="/logos/fleetlinq.png" alt="Fleetlinq" />
      </a>
      <a class="logo" href="https://soma-me-zeta.vercel.app/" aria-label="Brand" data-light>
        <img class="lg" src="/logos/van.svg" alt="Brand" />
      </a>
      <a class="logo" href="https://jedevent.com/" aria-label="JED Events" data-light>
        <img class="lg" src="/logos/jed.webp" alt="JED Events" />
      </a>
      <a class="logo" href="https://gollyexpress.com/" target="_blank" rel="noopener" aria-label="Golly Express" data-light>
        <img class="lg" src="/logos/golly.png" alt="Golly Express" />
      </a>
      <a class="logo" href="https://ui.elorm.xyz/" target="_blank" rel="noopener" aria-label="Elorm UI">
        <svg class="lg" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 22L22 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      </a>
      <a class="logo" href="https://theskill.club/" target="_blank" rel="noopener" aria-label="The Skill Club" data-light>
        <img class="lg" src="/logos/theskillclub.svg" alt="The Skill Club" />
      </a>
      <a class="logo" href="https://www.getforyu.com/" target="_blank" rel="noopener" aria-label="ForYu">
        <img class="lg" src="/logos/foryu.png" alt="ForYu" />
      </a>
    </div>
  </section>

  ${community(API_BASE)}
  ${numbersSection(numbers)}
  <section class="home-finish">
    ${sailboat}
    <h2>Ready to set sail?</h2>
    ${actions('Build your Navii')}
  </section>
</div>

${siteFooter}

<script>
${copyScript}
(function () {
  const API_BASE = ${JSON.stringify(API_BASE)};

  const mascot = document.getElementById('mascot');
  const avatarName = document.getElementById('avatar-name');
  const style = document.getElementById('avatar-style');
  const notice = document.getElementById('copy-status');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const jobs = ${JSON.stringify(PROFESSION_IDS)};
  let timer;
  let editedName = false;
  // The avatar route decodes path parameters twice. Builder hashes decode once.
  function avatarPathSeed(value) {
    return encodeURIComponent(value).replaceAll('%25', '%2525');
  }
  function showAvatar() {
    clearTimeout(timer);
    notice.textContent = '';
    const seed = avatarName.value.trim() || avatarName.defaultValue;
    const isJob = jobs.includes(style.value);
    function avatarUrl(look, thumbnail = false) {
      const params = new URLSearchParams({size: thumbnail ? '112' : '320'});
      if (jobs.includes(look)) {
        params.set('job', look);
        params.set('identity', 'classic');
        params.set('fit', 'mascot');
      } else if (look) params.set('packs', look);
      if (!thumbnail && !motion.matches) params.set('animated', '1');
      return API_BASE + '/avatar/' + avatarPathSeed(seed) + '.svg?' + params;
    }
    for (const button of previews) {
      const img = button.querySelector('img');
      const look = button.dataset.look;
      button.setAttribute('aria-pressed', String(look === style.value));
      const url = avatarUrl(look, true);
      if (img.getAttribute('src') !== url) img.src = url;
    }
    const src = avatarUrl(style.value);
    mascot.alt = style.selectedOptions[0].text + ' avatar for ' + seed;
    if (src !== mascot.getAttribute('src')) {
      mascot.src = src;
      mascot.dispatchEvent(new Event('avatar-change'));
    }
    const settings = new URLSearchParams({ seed, identity: 'classic' });
    if (!motion.matches) settings.set('animated', '1');
    document.querySelectorAll('[data-gallery]').forEach(a => a.hash = new URLSearchParams({seed}));
    for (const link of document.querySelectorAll('#job-gallery [data-job]')) {
      const job = link.dataset.job;
      const name = !editedName && seed === avatarName.defaultValue ? link.dataset.sample : seed;
      const img = link.querySelector('img');
      const url = '/avatar/' + avatarPathSeed(name) + '.svg?job=' + job + '&identity=classic&fit=mascot&background=none&size=320';
      if (img.getAttribute('src') !== url) img.src = url;
      link.hash = 'professions/' + job + '?' + new URLSearchParams({seed:name});
    }
    for (const link of document.querySelectorAll('#pack-gallery [data-pack]')) {
      const pack = link.dataset.pack;
      const img = link.querySelector('img');
      const url = '/avatar/' + avatarPathSeed(seed) + '.svg?packs=' + pack + '&size=320';
      if (img.getAttribute('src') !== url) img.src = url;
      link.hash = 'packs/' + pack + '?' + new URLSearchParams({seed});
    }
    const route = isJob ? 'professions/' + style.value : style.value ? 'packs/' + style.value : 'parts';
    document.querySelectorAll('[data-builder]').forEach(link => {
      link.href = '/builder#' + route + '?' + settings;
    });
  }
  avatarName.addEventListener('input', () => {
    editedName = true;
    clearTimeout(timer);
    notice.textContent = '';
    timer = setTimeout(showAvatar, 180);
  });
  avatarName.addEventListener('change', showAvatar);
  style.addEventListener('change', showAvatar);
  motion.addEventListener('change', showAvatar);
  const previews = document.querySelectorAll('.looks button');
  for (const button of previews) {
    button.onclick = () => {
      style.value = button.dataset.look;
      showAvatar();
    };
  }
  const names = 'Aya Ben Kofi Nia Max Ami Sol Jo Lily Eli Bea Uma Fox Nova Sage Kai Leo Odi Tava Iris Pip Pax Cass Yumi Eden Jin Luna Hex Milo Aria Roo Zane Rio Fae Wren Rune'.split(' ');
  document.getElementById('shuffle').onclick = () => {
    const current = avatarName.value.trim() || avatarName.defaultValue;
    const choices = names.filter(name => name !== current);
    avatarName.value = choices[Math.floor(Math.random() * choices.length)];
    showAvatar();
  };
  document.getElementById('copy-avatar').onclick = async () => {
    showAvatar();
    try {
      await navigator.clipboard.writeText(mascot.src);
      notice.textContent = 'Avatar URL copied';
      timer = setTimeout(() => notice.textContent = '', 1800);
    } catch { prompt('Copy avatar URL', mascot.src); }
  };
  const scene = document.querySelector('.scene');
  scene.addEventListener('pointermove', event => {
    if (motion.matches || event.pointerType !== 'mouse') return;
    const rect = scene.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    scene.style.setProperty('--dx', (x * 3 - 1.5) + 'px');
    scene.style.setProperty('--dy', (y * 2 - 1) + 'px');
  });
  scene.addEventListener('pointerleave', () => {
    scene.style.removeProperty('--dx');
    scene.style.removeProperty('--dy');
  });
  document.querySelectorAll('.tile').forEach(el => {
    el.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      style.value = el.dataset.style;
      avatarName.value = el.dataset.seed;
      showAvatar();
      if (e.detail === 0) avatarName.focus({preventScroll:true});
      const generator = document.querySelector('.generator');
      const bounds = generator.getBoundingClientRect();
      if (bounds.bottom > innerHeight || bounds.top < 76) generator.scrollIntoView({block:'center'});
    });
  });
  showAvatar();

  document.querySelectorAll('.brand-grid .logo').forEach(link => {
    link.addEventListener('pointerdown', event => {
      if (event.pointerType === 'touch') link.setAttribute('data-pressed', '');
    });
    const release = () => link.removeAttribute('data-pressed');
    link.addEventListener('pointerup', release);
    link.addEventListener('pointercancel', release);
  });

  document.querySelectorAll('.logo[aria-label="Unwrapped"] img').forEach(img => {
    img.onerror = () => img.replaceWith(img.alt);
    if (img.complete && !img.naturalWidth) img.onerror();
  });

  function openLegacyDemo() {
    if (location.hash === '#professions') location.replace('/builder#professions');
  }
  openLegacyDemo();
  window.addEventListener('hashchange', openLegacyDemo);

})();
${highlightScript}
document.querySelectorAll('.terminal code').forEach(code => highlightCode(code, code.textContent));
</script>
<script defer src="/playgrounds/inApp.js"></script>
</body>
</html>`;
}
