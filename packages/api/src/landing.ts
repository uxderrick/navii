import { numbersSection, numbersStyles } from './numbers.js';
import { contributorFaces } from './contributors.js';
import { codeStyles, copyButton, copyScript, highlightScript } from './codeBlock.js';
import { siteTheme } from './siteTheme.js';
import { siteFooter, siteFooterStyles } from './siteFooter.js';
import { siteNav, siteNavStyles } from './siteNav.js';
import { BUILT_IN_PACKS, renderAvatarInner, selectAvatar, PROFESSION_GROUPS, PROFESSION_IDS, type Profession } from '@usenavii/core';
import { examples, exampleTemplates } from './landingTemplates.js';

// Back row first. Positions are percentages of the whole illustration.
const cast = [
  // seed, horizontal center, distance from original baseline, width, tilt
  ['aya', 5, 14, 14, -10], ['ben', 13, 15, 14, 7], ['kofi', 21, 14, 15, -6],
  ['nia', 29, 16, 13, 8], ['max', 37, 14, 14, -8], ['ami', 46, 15, 14, 5],
  ['sol', 54, 15, 15, -5], ['jo', 62, 14, 14, 9], ['lily', 70, 16, 13, -8],
  ['eli', 79, 14, 15, 7], ['bea', 87, 15, 14, -5], ['uma', 96, 14, 14, 9],
  ['fox', 2, 5, 14, -12], ['nova', 10, 7, 14, -8], ['sage', 18, 5, 13, 7],
  ['kai', 26, 6, 11, -6], ['leo', 34, 5, 14, -10], ['odi', 43, 4, 13, 8],
  ['tava', 51, 5, 13, -4], ['iris', 59, 6, 11, 6], ['pip', 67, 6, 14, 10],
  ['pax', 76, 4, 15, -7], ['cass', 85, 6, 10, 8], ['yumi', 95, 6, 15, 12],
  ['eden', 1, -4, 15, -9], ['jin', 9, -3, 14, 6], ['luna', 17, -5, 16, -8],
  ['hex', 26, -4, 14, 7], ['milo', 35, -4, 15, -6], ['aria', 44, -5, 16, 4],
  ['roo', 53, -4, 15, -3], ['zane', 62, -5, 16, 8], ['rio', 71, -3, 12, -7],
  ['fae', 79, -5, 16, -6], ['wren', 88, -3, 14, 5], ['rune', 97, -4, 16, 8],
] as const;

const API_BASE = process.env['NAVII_API_BASE'] ?? 'https://api.navii.dev';
const SITE_BASE = process.env['NAVII_SITE_BASE'] ?? 'https://navii.dev';
const OG_IMAGE = `${SITE_BASE}/og/home.png`;

const sponsors = [
  { name: 'Sentry', href: 'https://sentry.io/', logo: '/logos/sentry.svg' },
];

const featuredJobs: Record<string, Profession> = {
  ben: 'artist', nia: 'designer', ami: 'musician', jo: 'doctor', bea: 'mechanic',
  milo: 'chef', sage: 'nurse', pip: 'developer', jin: 'construction-worker',
  roo: 'customer-support', odi: 'photographer',
};
const featuredPacks: Record<string, [string, string]> = {
  kai: ['accra-gallery', '/accra-packs'],
  rio: ['lagos-danfo', '/lagos-packs'],
  iris: ['nairobi-matatu', '/nairobi-packs'],
  cass: ['command-center', '/command-center-packs'],
};

const tiles = cast.map(([seed, x, y, width, angle]) => {
  const job = featuredJobs[seed];
  const pack = featuredPacks[seed];
  const label = (job ?? pack?.[0] ?? seed).replaceAll('-', ' ');
  const href = job ? `/builder#professions/${job}` : pack?.[1] ?? `${API_BASE}/avatar/${seed}?size=192&animated=1`;
  const spec = selectAvatar(seed, job ? { job } : pack ? { packs: [pack[0]] } : {});
  // Let neighboring silhouettes overlap without their usual background plates.
  delete spec.bgColor;
  spec.background = 'none';
  // Leave space around the standard avatar viewport for hats and antennae.
  const art = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 116 116">${renderAvatarInner(spec)}</svg>`;
  const src = 'data:image/svg+xml,' + encodeURIComponent(art);
  return `<a class="tile" href="${href}" data-seed="${seed}" data-style="${job ?? pack?.[0] ?? ''}"
    style="left:${x}%;--center:${y + width / 2}cqw;--size:${width}cqw;--lean:${angle}deg" title="${label}">
    <img src="${src}" alt="${label}" width="240" height="240"></a>`;
}).join('');

const packSamples = ['accra-gallery', 'pastel', 'neon'];
const jobSamples: [Profession, string][] = [
  ['doctor', 'Jo'], ['developer', 'Pip'], ['chef', 'Milo'],
  ['pilot', 'Bea'], ['artist', 'Ben'], ['photographer', 'Odi'],
];

function gallerySample(route: 'packs' | 'professions', id: string, seed: string) {
  const pack = route === 'packs';
  const label = pack ? BUILT_IN_PACKS.find(p => p.id === id)?.name : id[0]!.toUpperCase() + id.slice(1);
  const params = pack ? 'packs=' + id : 'job=' + id + '&amp;identity=classic';
  return `<a href="/builder#${route}/${id}?seed=${seed}" aria-label="Customize ${label} in Builder">
    <img src="/avatar/${seed}.svg?${params}&amp;size=320" width="320" height="320" loading="lazy" alt="">
    <span>${label}</span>
  </a>`;
}

const pluginLink = '<a class="secondary" href="/figma" target="_blank" rel="noopener">Get Figma Plugin ↗</a>';
const actions = `<div class="hero-ctas">
  <a class="primary" href="/docs/quickstart">Install Navii →</a>
  <a class="secondary" href="/builder" data-builder>Try the Builder →</a>
  ${pluginLink}
</div>`;
const styleOption = (id: string) => `<option value="${id}">${id === 'dj' ? 'DJ' : id[0]!.toUpperCase() + id.slice(1).replaceAll('-', ' ')}</option>`;
const templates = exampleTemplates(API_BASE);
const templatesJson = JSON.stringify(templates).replaceAll('<', '\\u003c');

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

  .feature { display: grid; grid-template-columns: 1fr 1.15fr; align-items: center; gap: 6%; }
  .hero { text-align: center; padding-top: clamp(48px, 6vw, 96px); }
  h1 { position: relative; width: fit-content; margin: auto; font-size: clamp(54px, 7vw, 100px); line-height: 1.04; letter-spacing: -.058em; font-weight: 650; }
  h1 em { margin-left: .06em; font-style: normal; color: var(--accent); white-space: nowrap; position: relative; }
  h1 svg { position: absolute; width: 93%; left: 3%; top: 94%; height: .19em; overflow: visible; }
  .hero .spark { position: absolute; width: .54em; height: .54em; top: -.14em; left: -7%; }
  .hero .spark:last-child { width: .42em; top: .56em; left: 103%; transform: rotate(18deg); }
  .lede, .feature p, .blurb { color: var(--muted); font-size: clamp(16px,1.42vw,20px); line-height: 1.5; max-width: 44ch; margin: 20px 0; }
  .lede { margin: 32px auto 26px; text-wrap: balance; }
  .feature .hero-ctas { justify-content: flex-start; }
  .cast-section {
    margin: 14px calc(50% - 50vw) 0; overflow-x: auto; scrollbar-width: none;
    background: linear-gradient(transparent 20%, #fff1d7 65%, transparent);
  }
  .cast-grid { position: relative; min-width: 1020px; aspect-ratio: 100 / 42; container-type: inline-size; }
  /* Keep the original baseline above the bottom, including room for tilt and motion. */
  .tile {
    position: absolute; bottom: calc(8.5cqw + var(--center)); translate: -50% 50%;
    width: 8%; aspect-ratio: 1;
  }
  .tile img {
    position: absolute; left: 50%; top: 50%; pointer-events: none;
    width: calc(var(--size) * 1.16); height: auto; /* Match the padded 116-unit SVG viewport. */
    transform: translate(-50%, -50%) rotate(var(--lean)); transition: transform .22s;
  }
  .tile:is(:hover,:focus-visible) { z-index: 3; }
  .tile:is(:hover,:focus-visible) img { transform: translate(-50%, -50%); filter: drop-shadow(0 5px 3px #422a5526); }
  .tile:focus-visible { outline-offset: 4px; border-radius: 50%; }
  @media (prefers-reduced-motion: no-preference) {
    .tile:nth-child(4n+1) img { animation: peek 5s ease-in-out infinite alternate; }
    .tile:nth-child(3n) img { animation: peek 4s -2s ease-in-out infinite alternate-reverse; }
    @keyframes peek { to { translate: 0 3%; } }
  }
  .generator { --control-height: 72px; margin: 52px auto; width: min(100%, 520px); }
  .fan { display: flex; align-items: flex-end; justify-content: center; margin: auto auto 22px; width: 96%; }
  .fan > * {
    position: relative; width: 18%; aspect-ratio: 1; padding: 0; background: #ece6ff;
    border: clamp(4px, .55vw, 8px) solid white;
    border-radius: 28%; overflow: hidden; transform: rotate(-13deg);
  }
  .fan button { cursor: pointer; flex: none; }
  .fan button:hover { filter: brightness(1.06); }
  .fan > :nth-child(2), .fan > :nth-child(4) { width: 25%; z-index: 1; background: #ffedca; transform: rotate(-7deg) translateY(-6%); }
  .fan > :nth-child(4) { background: #ffe4ea; transform: rotate(7deg) translateY(-6%); }
  .fan > :last-child { background: #e3edff; transform: rotate(13deg); }
  .fan .current { width: 36%; flex: none; z-index: 2; background: #d5f8ee; transform: rotate(-2deg); }
  .fan > * + * { margin-left: -6%; }
  .fan img { display: block; width: 100%; height: 100%; object-fit: contain; }
  .name-field {
    display: flex; height: var(--control-height); padding: 6px; border: 2px solid var(--ink);
    border-radius: 48px; background: white;
  }
  .name-field:focus-within { border-color: var(--accent); }
  #avatar-name:focus { outline: none; }
  #avatar-name, #avatar-style { font: inherit; font-size: 24px; font-weight: 650; }
  #avatar-name { background: transparent; flex: 1; min-width: 0; padding: 0 18px; border: none; color: inherit; }
  .generator button { font: inherit; font-weight: 600; cursor: pointer; }
  #shuffle { padding: 0 30px; border-radius: 32px; font-size: 18px; }
  .gallery-art {
    display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); align-items: center;
    width: 100%; max-width: 580px; justify-self: center; container-type: inline-size;
  }
  .gallery-art a {
    display: grid; justify-items: center; font-size: clamp(12px, 3.2cqw, 16px);
    font-weight: 600; letter-spacing: -.025em; border-radius: 16px;
  }
  .gallery-art a:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
  .gallery-art img { display: block; width: 100%; height: auto; border-radius: 20%; }
  .pack-art { padding: 6% 3%; gap: 2%; }
  .pack-art a { padding: 5% 5% 9%; gap: 10px; background: #fff; border: 1px solid var(--line); border-radius: 4cqw; }
  .pack-art a:first-child { transform: rotate(-9deg); background: #fff0cc; }
  .pack-art a:nth-child(2) { transform: translateY(-9%); z-index: 1; background: #efe9ff; }
  .pack-art a:last-child { transform: rotate(9deg); background: #def6ef; }
  .job-art { background: #e5f7f1; border-radius: 32px; padding: 4% 3%; row-gap: 16px; }
  .job-art img { width: 80%; }
  @media (min-width: 1001px) {
    #job-gallery { grid-template-columns: 1.15fr 1fr; }
    .job-art { grid-row: 1; grid-column: 1; }
  }
  @media (prefers-reduced-motion: no-preference) {
    .gallery-art img { transition: transform .2s ease; }
    .gallery-art a:is(:hover,:focus-visible) img { transform: translateY(-4px) rotate(-4deg); }
  }
  .controls { display: flex; gap: 10px; justify-content: center; align-items: center; margin-top: 24px; }
  .controls > * { height: var(--control-height); border-radius: 48px; display: inline-flex; align-items: center; justify-content: center; }
  #copy-avatar { background: var(--bg-3); color: var(--ink); border: none; padding: 0; flex: 0 0 var(--control-height); }
  #copy-status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  #copy-status:empty + svg .check, #copy-status:not(:empty) + svg .link { display: none; }
  #copy-avatar .check { stroke: var(--good); }
  #copy-avatar:hover, .scenes button:hover { color: var(--accent); background: #ede6ff; }
  .style-field { position: relative; flex: 1; min-width: 0; }
  .style-field select { cursor: pointer; appearance: none; text-overflow: ellipsis; width: 100%; height: 100%; border-radius: inherit; border: 2px solid var(--ink); background: white; padding: 0 46px 0 24px; color: inherit; }
  .style-field svg { position: absolute; right: 22px; width: 18px; fill: none; stroke: currentColor; stroke-width: 2; pointer-events: none; }
  @media (max-width: 540px) {
    .generator { margin: 36px auto; }
    .fan { width: 77%; margin-bottom: 16px; }
    #avatar-name, #avatar-style { font-size: 20px; }
    #avatar-name { padding-inline: 14px; }
    #shuffle { padding-inline: 18px; font-size: 16px; }
    .controls { margin-top: 18px; gap: 6px; }
    .style-field select { min-width: 0; padding-inline: 20px 42px; }
    .style-field svg { right: 18px; }
  }
  :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .hero-ctas { display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; margin-top: 22px; }
  .hero-ctas a {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 10px 19px; min-height: 46px; justify-content: center;
    border-radius: 999px;
    font-size: 14px;
    font-weight: 600;
    transition: border-color .15s, color .15s, background .15s;
  }
  .hero-ctas a.primary, #shuffle {
    background: var(--accent);
    color: white;
    border: 1px solid var(--accent);
  }
  .hero-ctas a.primary:hover, #shuffle:hover { background: var(--accent-2); border-color: var(--accent-2); color: white; }
  .hero-ctas a.secondary {
    background: white;
    color: var(--ink);
    border: 1px solid var(--line-2);
  }

  .hero-ctas a.secondary:hover { color: var(--accent); border-color: var(--accent); }
  .hero-ctas a svg { width: 14px; height: 14px; }

  /* ── playground (full-width 2-col) ── */
  .playground {
    margin: 0 0 28px;
    display: grid;
    grid-template-columns: 1fr 1.25fr;
    gap: 24px;
    align-items: stretch;
  }
  @media (max-width: 840px) { .playground { grid-template-columns: 1fr; gap: 16px; } }

  .code-toolbar .framework-select {
    padding: 0 12px;
    color: var(--ink);
    font-size: 16px;
  }
  .seed-bar input, .seed-bar .toggle { min-height: 44px; }
  .seed-bar { display: flex; align-items: center; gap: 12px; padding: 10px 14px; background: var(--bg-2); border-bottom: 1px solid var(--line); }
  .seed-bar label { color: var(--muted-2); font: 11.5px ui-monospace, SFMono-Regular, Menlo, monospace; text-transform: uppercase; letter-spacing: 0.04em; white-space: nowrap; }
  .seed-field { position: relative; flex: 1; min-width: 0; display: flex; align-items: center; }
  .seed-bar input { flex: 1; min-width: 0; background: transparent; border: 0; outline: none; color: var(--accent); font: 13.5px ui-monospace, SFMono-Regular, Menlo, monospace; padding: 4px 0; }
  .seed-bar input::placeholder { color: #52525b; }
  #seed-measure {
    position: absolute;
    visibility: hidden;
    white-space: pre;
    pointer-events: none;
    font: 13.5px ui-monospace, SFMono-Regular, Menlo, monospace;
    padding: 4px 0;
  }
  .seed-caret {
    position: absolute;
    top: 50%;
    left: 0;
    width: 2px;
    height: 16px;
    background: var(--accent);
    transform: translate(0, -50%);
    pointer-events: none;
    animation: seed-blink 1s steps(1) infinite;
    box-shadow: 0 0 6px rgba(192, 132, 252, 0.45);
    border-radius: 1px;
  }
  .seed-field.focused .seed-caret { display: none; }
  @keyframes seed-blink {
    0%, 49%   { opacity: 1; }
    50%, 100% { opacity: 0; }
  }
  .seed-bar .toggle {
    background: transparent;
    border: 1px solid var(--line-2);
    color: var(--muted);
    border-radius: 999px;
    padding: 3px 10px 3px 8px;
    cursor: pointer;
    font: 11px ui-monospace, SFMono-Regular, Menlo, monospace;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
    transition: color .15s, border-color .15s, background .15s;
  }
  .seed-bar .toggle::before {
    content: '';
    width: 6px; height: 6px; border-radius: 50%;
    background: var(--line-2);
    transition: background .15s, box-shadow .15s;
  }
  .seed-bar .toggle:hover { color: var(--ink); border-color: var(--muted-2); }
  .seed-bar .toggle.on { color: var(--accent); border-color: var(--accent); background: rgba(192,132,252,0.08); }
  .seed-bar .toggle.on::before { background: var(--accent); box-shadow: 0 0 6px var(--accent); }

  .editor-body { height: 360px; }
  .code-area { position: relative; height: 100%; }
  .code-area pre { pointer-events: none; height: 100%; overflow: hidden; }
  .code-area textarea {
    position: absolute;
    inset: 0;
    width: 100%; height: 100%;
    background: transparent;
    border: 0;
    resize: none;
    color: transparent;
    caret-color: var(--ink);
    -webkit-text-fill-color: transparent;
  }
  .code-area textarea::selection { background: rgba(192, 132, 252, 0.28); -webkit-text-fill-color: transparent; }

  /* preview column */
  .preview-card {
    background: linear-gradient(135deg, #eeeaff, var(--bg));
    border: 1px solid var(--line);
    border-radius: var(--radius);
    padding: 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    position: relative;
    min-height: 320px;
  }
  section h2 { font-size: clamp(26px,3vw,38px); line-height: 1.1; letter-spacing: -.045em; font-weight: 600; margin: 0; }
  .blurb a { color: var(--accent); }
  .blurb { max-width: none; margin: 14px 0 22px; }
  #examples { scroll-margin-top: 80px; }
  ${numbersStyles}
  .stage {
    background: #e2f6ed;
    padding: 8%; border-radius: 32px;
  }
  #figma .stage { background: #efe9ff; }
  .plugin, .sample { box-shadow: 0 12px 26px #43286c15; }
  .sample { width: 100%; max-width: 360px; border: 1px solid var(--line); border-radius: 18px; padding: 22px; background: white; }
  .sample strong { display: block; margin: 0 0 12px; }
  .person { display: flex; align-items: center; gap: 14px; padding: 10px 0; border-top: 1px solid var(--line); font-size: 15px; }
  .sample img { border-radius: 50%; }
  .person small { display: block; color: var(--muted); font-size: 13px; }
  .scenes { margin-bottom: 24px; display: flex; flex-wrap: wrap; gap: 6px; }
  .scenes button { min-height: 44px; cursor: pointer; border: 1px solid var(--line-2); border-radius: 32px; padding: 10px 14px; background: transparent; font: inherit; font-size: 14px; color: var(--ink); }
  .scenes button[aria-pressed=true] { border-color: var(--accent); color: white; background: var(--accent); }
  .sample.profile, .sample.group { text-align: center; }
  .sample.profile .person { flex-direction: column; font-size: 20px; border: none; }
  .sample.profile strong { display: none; }
  .sample.profile img { width: 112px; height: 112px; }
  .sample.group img { width: min(27%, 64px); height: auto; }
  .sample.group img + img { margin-left: -14px; }
  .sample.chat .person { padding: 8px 0; border: 0; align-items: flex-start; }
  .sample.chat small { padding: 6px 10px; border-radius: 4px 14px 14px; background: #eee9ff; color: var(--ink); }
  .sample.jobs .person::after { content: 'New'; color: var(--good); font-size: 12px; margin-left: auto; }
  .plugin { display: block; width: 100%; border-radius: 10px; }
  .contributors-link { display: flex; align-items: center; justify-content: center; gap: 16px; margin: 44px auto; width: fit-content; color: var(--ink); font-weight: 600; }
  .contributors-link span { display: flex; }
  .contributors-link img { border-radius: 50%; border: 2px solid var(--bg); }
  .contributors-link img + img { margin-left: -10px; }
  #reference > a { color: var(--accent); font-size: 14px; }
  .playground > * { min-width: 0; max-width: 100%; overflow-wrap: anywhere; }
  @media (max-width: 1000px) {
    .feature { grid-template-columns: 1fr; text-align: center; gap: 36px; }
    .hero { padding-top: 54px; }
    .feature .hero-ctas { justify-content: center; }
    .feature p { margin: 18px auto; }
    .stage { width: 100%; max-width: 500px; margin: auto; text-align: left; }
    hr.rule { margin: 56px 0; }
  }
  @media (max-width: 600px) {
    h1 { width: 100%; max-width: 8ch; text-wrap: balance; }
    .hero .spark { left: 0; width: .4em; }
    .hero .spark:last-child { left: auto; right: 0; top: .5em; }
  }
  @media (max-width: 540px) {
    .container { padding: 0 16px; }
    h1 { font-size: clamp(46px,14.4vw,72px); }
    .hero { padding-top: 42px; }
    .lede { margin: 24px auto 18px; }
    .cast-section { margin-top: 26px; }
    .hero-ctas { gap: 8px; }
    .hero-ctas a { font-size: 13px; padding-inline: 10px; }
    .hero .primary { width: 100%; }
    .hero .secondary { flex: 1; white-space: nowrap; padding-inline: 6px; font-size: clamp(12px, 3.6vw, 13px); }

    .scenes button { flex: 1 0 25%; font-size: 13px; padding-inline: 6px; white-space: nowrap; }

    .stage { padding: 14px; }
    .sample { padding: 14px; }

  }
  @media (prefers-reduced-motion: reduce) {
    .tile img { transition: none; }
    .tile:is(:hover,:focus-visible) img { transform: translate(-50%, -50%) rotate(var(--lean)); }
  }
  #trusted { margin-top: clamp(56px, 7vw, 88px); }
  #sponsors { margin-block: 48px clamp(56px, 7vw, 88px); }
  #sponsors .logos-row { flex-wrap: wrap; justify-content: center; }
  .sketch-heading {
    position: relative; text-align: center; margin-bottom: 32px;
    font-size: clamp(22px, 2vw, 28px);
  }
  .sketch-heading h2 { font-size: inherit; }
  .sketch-heading svg {
    position: absolute; top: -.8em; left: 50%; transform: translateX(-50%);
    width: min(13em, 100%); pointer-events: none;
    fill: none; stroke: var(--accent); stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round;
  }
  .logos-rows {
    display: flex; overflow-x: auto; scrollbar-width: none;
    mask-image: linear-gradient(90deg, transparent, black 10%, black 90%, transparent);
  }
  .logos-row {
    display: flex; align-items: center; justify-content: space-around; flex: none; min-width: 100%;
    gap: clamp(32px, 4vw, 56px); padding: 8px clamp(16px, 2vw, 28px);
  }
  .logos-rows:focus-within { mask-image: none; }
  .logos-row[aria-hidden] { display: none; }
  @media (prefers-reduced-motion: no-preference) {
    .logos-rows:has(.logos-row[aria-hidden]):not(:has(:focus-visible)) { overflow: clip; }
    .logos-rows:not(:has(:focus-visible)) .logos-row[aria-hidden] { display: flex; }
    .logos-rows:has(.logos-row[aria-hidden]):not(:has(:focus-visible)) .logos-row { animation: drift 46s linear infinite; }
    .logos-rows:is(:hover, :active) .logos-row { animation-play-state: paused !important; }
    @keyframes drift { to { transform: translateX(-100%); } }
  }
  .logo { display: inline-flex; align-items: center; min-height: 48px; }
  .logo:focus-visible { outline: 3px solid var(--accent); outline-offset: 4px; }
  .logo[aria-label="Zelos"] { color: #693cde; }
  .logo[aria-label="Elorm UI"] { color: #2764d5; }
  .logo:is([aria-label="Brand"], [aria-label="Golly Express"], [aria-label="Clerra"], [aria-label="JED Events"], [aria-label="The Skill Club"]) {
    background: var(--ink); padding: 6px 12px; border-radius: 12px;
  }
  .logo svg { height: 22px; width: auto; display: block; fill: currentColor; }
  .logo svg.lg { height: 36px; }
  .logo img { height: 28px; width: auto; display: block; object-fit: contain; }
  .logo img.lg { height: 36px; }

  @media (max-width: 540px) {
    .preview-card { min-height: 196px; padding: 14px; }
    .editor-body { height: 300px; }
    .logo img.lg { height: 34px; max-width: 106px; }
  }

  /* ── docs cards (landing pointer) ── */
  .docs-cards {
    display: grid;
    grid-template-columns: repeat(4, 1fr); margin: 28px 0 18px;
    gap: 14px;
  }
  @media (max-width: 880px) { .docs-cards { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 540px) {
    .docs-cards { grid-template-columns: 1fr; }
    .docs-cards .doc-card { padding: 14px; }
    .docs-cards .doc-card img { float: left; margin: 0 12px 0 0; }
  }
  .doc-card img { display: block; margin-bottom: 12px; }
  .doc-card {
    background: white;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    padding: 20px 22px;
    transition: border-color 0.18s ease, transform 0.18s ease;
    display: block;
    color: var(--ink);
  }
  .doc-card:hover { border-color: var(--accent); transform: translateY(-2px); color: var(--ink); }
  .doc-card h3 { margin: 0 0 6px; font-size: 16px; font-weight: 600; color: var(--ink); letter-spacing: -0.005em; }
  .doc-card p { margin: 0; color: var(--muted); font-size: 14px; line-height: 1.5; }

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
    <h1>
      <svg class="spark" aria-hidden="true" viewBox="0 0 48 48"><path d="M24 0Q26 21 48 24Q26 26 24 48Q21 26 0 24Q21 21 24 0" fill="#ffae20"/></svg>
      A face for <em>every user.<svg aria-hidden="true" viewBox="0 0 320 16" preserveAspectRatio="none"><path d="M3 13Q140 -4 316 10Q149 6 72 14" fill="#ffc944" stroke="#ffc944" stroke-width="3" stroke-linejoin="round"/></svg></em>
      <svg class="spark" aria-hidden="true" viewBox="0 0 48 48"><path d="M24 0Q26 21 48 24Q26 26 24 48Q21 26 0 24Q21 21 24 0" fill="#ff8064"/></svg>
    </h1>
    <p class="lede">Free mascot avatars for your app or design. Generate one from any name or string.</p>
    ${actions}
    <section id="cast" class="cast-section" aria-label="Choose a mascot">
      <div class="cast-grid">${tiles}</div>
    </section>
    <div class="generator">
      <div class="fan">
        <button type="button" data-look="accra-gallery" aria-label="Accra gallery"><img alt=""></button>
        <button type="button" data-look="chef" aria-label="Chef"><img alt=""></button>
        <div class="current"><img id="mascot" alt="Your avatar" src="${API_BASE}/avatar/Aria.svg?size=320"></div>
        <button type="button" data-look="developer" aria-label="Developer"><img alt=""></button>
        <button type="button" data-look="nairobi-matatu" aria-label="Nairobi matatu"><img alt=""></button>
      </div>
      <div class="name-field">
        <input id="avatar-name" aria-label="Name or user ID" placeholder="Name or ID" value="Aria" maxlength="64" autocomplete="off">
        <button id="shuffle" type="button">Randomize</button>
      </div>
      <div class="controls">
        <div class="style-field">
          <select id="avatar-style" aria-label="Profession or pack">
            <option value="">Classic</option>
            ${Object.entries(PROFESSION_GROUPS).map(([name, jobs]) =>
              `<optgroup label="${name}">${jobs.map(styleOption).join('')}</optgroup>`).join('')}
            <optgroup label="Packs">${BUILT_IN_PACKS.map(({id}) => styleOption(id)).join('')}</optgroup>
          </select>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>
        </div>
        <button id="copy-avatar" type="button" aria-label="Copy avatar URL" title="Copy avatar URL">
          <span id="copy-status" role="status"></span>
          <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path class="link" d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
            <path class="check" d="m5 12 4 4L19 6"/>
          </svg>
        </button>
      </div>
    </div>
  </header>
  <section id="trusted" aria-labelledby="trusted-title">
    <div class="sketch-heading">
      <h2 id="trusted-title">Built with Navii</h2>
      <svg aria-hidden="true" viewBox="0 0 300 90">
        <path d="M91 53 Q159 43 225 50 Q199 49 161 56"/>
        <path stroke="#ed9223" d="M48 11 Q50 28 63 28 Q50 31 47 45 Q46 31 33 29 Q46 27 48 11Z M25 10l-1 9m-4-5 9 1"/>
        <path d="M252 21l7-12m2 20 15-6m-14 15 10 3"/>
      </svg>
    </div>
    <div class="logos-rows">
      <div class="logos-row">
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
        <a class="logo" href="https://clerra.app/" aria-label="Clerra">
          <img src="/logos/clerra.svg" alt="Clerra" />
        </a>
        <a class="logo" href="https://fleetlinq.online/" target="_blank" rel="noopener" aria-label="Fleetlinq">
          <img class="lg" src="/logos/fleetlinq.png" alt="Fleetlinq" />
        </a>
        <a class="logo" href="https://soma-me-zeta.vercel.app/" aria-label="Brand">
          <img class="lg" src="/logos/van.svg" alt="Brand" />
        </a>
        <a class="logo" href="https://jedevent.com/" aria-label="JED Events">
          <img class="lg" src="/logos/jed.webp" alt="JED Events" />
        </a>
        <a class="logo" href="https://gollyexpress.com/" target="_blank" rel="noopener" aria-label="Golly Express">
          <img class="lg" src="/logos/golly.png" alt="Golly Express" />
        </a>
        <a class="logo" href="https://ui.elorm.xyz/" target="_blank" rel="noopener" aria-label="Elorm UI">
          <svg class="lg" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 22L22 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        </a>
        <a class="logo" href="https://theskill.club/" target="_blank" rel="noopener" aria-label="The Skill Club">
          <img class="lg" src="/logos/theskillclub.svg" alt="The Skill Club" />
        </a>
        <a class="logo" href="https://www.getforyu.com/" target="_blank" rel="noopener" aria-label="ForYu">
          <img class="lg" src="/logos/foryu.png" alt="ForYu" />
        </a>
      </div>
    </div>
  </section>

  <section id="sponsors" aria-labelledby="sponsors-title">
    <div class="sketch-heading">
      <h2 id="sponsors-title">Supported by</h2>
      <svg aria-hidden="true" viewBox="0 0 300 90">
        <path d="M92 53 Q142 46 208 51 M111 57 Q144 52 178 54"/>
        <path stroke="#e55677" d="M67 43C56 36 36 17 49 13Q58 10 63 24C65 9 80 9 79 21Q78 30 67 43Z" transform="translate(-12 0) rotate(-13 62 28)"/>
        <path d="M236 23C275 15 286 49 264 49C246 49 266 18 273 45Q278 69 225 81M240 68l-17 14 22 2"/>
      </svg>
    </div>
    <div class="logos-row">
      ${sponsors.map(({ name, href, logo }) => `
        <a class="logo" href="${href}" target="_blank" rel="noopener sponsored">
          <img class="lg" src="${logo}" alt="${name}" />
        </a>`).join('')}
    </div>
  </section>

  <section id="install">
    <h2 id="examples">In your app</h2>
    <p class="blurb">Use an image URL or <a href="/docs/quickstart">install the SDK →</a></p>
    <div class="scenes" id="usecases" role="group" aria-label="App example">
      ${examples.map(({ id, label }) =>
        `<button type="button" data-usecase="${id}" aria-pressed="${id === 'team'}">${label}</button>`).join('')}
    </div>

  <div class="playground">
    <div class="preview-card" id="preview-wrap" aria-live="polite">
      ${examples.map(({ id, title, people }) => `
      <div class="sample ${id}" data-pv="${id}" ${id === 'team' ? '' : 'hidden'}>
        <strong>${title}</strong>
        ${people.map(({ name, detail }, i) => {
          const src = templates[id]!.urls[i]!.replace('__SEED__', '42').replace('__ANIM__', '').replaceAll('&', '&amp;');
          if (id === 'group') return `<img loading="lazy" src="${src}" alt="${name}" width="64" height="64">`;
          return `<div class="person">
            <img loading="lazy" src="${src}" alt="" width="52" height="52">
            <div>${name}<small>${detail}</small></div>
          </div>`;
        }).join('')}
      </div>`).join('')}
    </div>
    <div class="editor-card" data-code-block>
      <div class="code-toolbar">
        <select id="framework-select" class="framework-select" aria-label="framework">
          <option value="html">HTML</option>
          <option value="react">React</option>
          <option value="next">Next.js</option>
          <option value="vue">Vue</option>
          <option value="svelte">Svelte</option>
          <option value="curl">curl</option>
          <option value="fetch">fetch</option>
          <option value="url">URL</option>
        </select>
        ${copyButton}
      </div>
      <div class="seed-bar">
        <label for="seed-input">user id</label>
        <div class="seed-field">
          <input id="seed-input" type="text" value="42" autocomplete="off" spellcheck="false" placeholder="user.id, email, uuid…" />
          <span id="seed-measure" aria-hidden="true"></span>
          <span id="seed-caret" class="seed-caret" aria-hidden="true"></span>
        </div>
        <button id="animated-toggle" class="toggle" type="button" aria-pressed="false" title="toggle animated preview">animated</button>
      </div>
      <div class="editor-body">
        <div class="code-area">
          <pre id="code-display" aria-hidden="true"><code></code></pre>
          <textarea id="code-input" aria-label="Editable example" spellcheck="false" autocomplete="off" autocapitalize="off" wrap="soft"></textarea>
        </div>
      </div>
    </div>
  </div>
  </section>

  <hr class="rule" />

  <section class="feature" id="pack-gallery" aria-labelledby="pack-title">
    <div>
      <h2 id="pack-title">Avatar packs</h2>
      <p>Give your whole team a shared look, from the colors of Accra to the glow of Neon.</p>
      <div class="hero-ctas"><a class="secondary" data-gallery href="/packs">Explore all ${BUILT_IN_PACKS.length} packs →</a></div>
    </div>
    <div class="gallery-art pack-art">
      ${packSamples.map(id => gallerySample('packs', id, 'Aria')).join('')}
    </div>
  </section>
  <hr class="rule" />

  <section class="feature" id="job-gallery" aria-labelledby="job-title">
    <div>
      <h2 id="job-title">Professions</h2>
      <p>From a chef’s hat to a pilot’s cap, give each person the gear that fits their job.</p>
      <div class="hero-ctas"><a class="secondary" data-gallery href="/professions">Explore all ${PROFESSION_IDS.length} professions →</a></div>
    </div>
    <div class="gallery-art job-art">
      ${jobSamples.map(([job, seed]) => gallerySample('professions', job, seed)).join('')}
    </div>
  </section>
  <hr class="rule" />

  <section class="feature" id="figma">
    <div>
      <h2>In Figma</h2>
      <p>Pick a pack, match your brand colors and fill a whole selection of layers at once.</p>
      <div class="hero-ctas">${pluginLink}</div>
    </div>
    <div class="stage"><img class="plugin" loading="lazy" src="/logos/navii-figma-v5.png" alt="Navii plugin with the Professions pack enabled in Figma"></div>
  </section>
  <hr class="rule" />
  ${numbersSection(numbers)}
  <section id="reference">
    <h2>Documentation</h2>
    <div class="docs-cards">
      <a class="doc-card" href="/docs/quickstart"><img src="${API_BASE}/avatar/artist.svg?job=artist&amp;size=120" width="48" height="48" loading="lazy" alt=""><h3>Quickstart ↗</h3><p>Render your first avatar.</p></a>
      <a class="doc-card" href="/docs/parts"><img src="${API_BASE}/avatar/designer.svg?job=designer&amp;size=120" width="48" height="48" loading="lazy" alt=""><h3>Customization ↗</h3><p>Explore shapes and colors.</p></a>
      <a class="doc-card" href="/docs/professions"><img src="${API_BASE}/avatar/nurse.svg?job=nurse&amp;size=120" width="48" height="48" loading="lazy" alt=""><h3>Professions ↗</h3><p>Match avatars to job titles.</p></a>
      <a class="doc-card" href="/docs/http-api"><img src="${API_BASE}/avatar/developer.svg?job=developer&amp;size=120" width="48" height="48" loading="lazy" alt=""><h3>API reference ↗</h3><p>Build an avatar URL.</p></a>
    </div>
    <a href="/docs/overview">View all documentation →</a> · <a href="/docs/guides">Avatar guides →</a>
  </section>
  <a class="contributors-link" href="/docs/contributors">
    <span>${contributorFaces(API_BASE)}</span> Meet our contributors →
  </a>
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
  function showAvatar() {
    clearTimeout(timer);
    notice.textContent = '';
    const seed = avatarName.value.trim() || 'aria';
    const isJob = jobs.includes(style.value);
    function avatarUrl(look) {
      const params = new URLSearchParams({size: '320'});
      if (jobs.includes(look)) {
        params.set('job', look);
        params.set('identity', 'classic');
      } else if (look) params.set('packs', look);
      if (!motion.matches) params.set('animated', '1');
      return API_BASE + '/avatar/' + encodeURIComponent(seed) + '.svg?' + params;
    }
    for (const button of previews) {
      const img = button.querySelector('img');
      const look = button.dataset.look === style.value ? '' : button.dataset.look;
      button.setAttribute('aria-label', (look || 'Classic').replaceAll('-', ' '));
      const url = avatarUrl(look);
      if (img.getAttribute('src') !== url) img.src = url;
    }
    const src = avatarUrl(style.value);
    if (src !== mascot.getAttribute('src')) {
      mascot.src = src;
      if (!motion.matches) mascot.animate([
        { transform: 'scale(.88) rotate(-7deg)' },
        { transform: 'scale(1.06) rotate(3deg)' },
        { transform: 'none' }
      ], { duration: 340, easing: 'ease-out' });
    }
    mascot.alt = (style.value || 'Classic').replaceAll('-', ' ') + ' avatar for ' + seed;
    const settings = new URLSearchParams({ seed, identity: 'classic' });
    if (!motion.matches) settings.set('animated', '1');
    document.querySelectorAll('[data-gallery]').forEach(a => a.hash = new URLSearchParams({seed}));
    document.querySelectorAll('[data-builder]').forEach(link => {
      link.href = isJob ? '/builder#professions/' + style.value + '?' + settings : style.value ? '/builder#packs/' + style.value + '?' + settings : '/builder';
    });
  }
  avatarName.addEventListener('input', () => {
    clearTimeout(timer);
    notice.textContent = '';
    timer = setTimeout(showAvatar, 180);
  });
  avatarName.addEventListener('change', showAvatar);
  style.addEventListener('change', showAvatar);
  motion.addEventListener('change', showAvatar);
  const previews = document.querySelectorAll('.fan button');
  for (const button of previews) {
    button.onclick = () => {
      style.value = button.dataset.look === style.value ? '' : button.dataset.look;
      showAvatar();
    };
  }
  const names = ${JSON.stringify(cast.map(([name]) => name[0]!.toUpperCase() + name.slice(1)))};
  document.getElementById('shuffle').onclick = () => {
    const current = avatarName.value.trim() || 'aria';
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
  const crowd = document.getElementById('cast');
  if (crowd.clientWidth < crowd.firstElementChild.clientWidth) {
    crowd.scrollLeft = (crowd.scrollWidth - crowd.clientWidth) / 2;
  }
  document.querySelectorAll('.tile').forEach(el => {
    el.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      style.value = el.dataset.style;
      avatarName.value = el.dataset.seed;
      showAvatar();
      const generator = document.querySelector('.generator');
      const bounds = generator.getBoundingClientRect();
      if (bounds.bottom > innerHeight || bounds.top < 76) generator.scrollIntoView({block:'center'});
    });
  });
  showAvatar();

  const logos = document.querySelector('#trusted .logos-row');
  const repeat = logos.cloneNode(true);
  repeat.setAttribute('aria-hidden', 'true');
  repeat.querySelectorAll('a').forEach(link => link.tabIndex = -1);
  logos.after(repeat);
  document.querySelectorAll('.logo[aria-label="Unwrapped"] img').forEach(img => {
    img.onerror = () => img.replaceWith(img.alt);
    if (img.complete && !img.naturalWidth) img.onerror();
  });

  function openLegacyDemo() {
    if (location.hash === '#professions') location.replace('/builder#professions');
  }
  openLegacyDemo();
  window.addEventListener('hashchange', openLegacyDemo);

  const input   = document.getElementById('code-input');
  const display = document.querySelector('#code-display code');
  const wrap    = document.getElementById('preview-wrap');
  const usecases = document.getElementById('usecases');
  let t = null;

  const frameworkSel = document.getElementById('framework-select');
  const seedInput = document.getElementById('seed-input');
  const animBtn = document.getElementById('animated-toggle');
  const state = { framework: 'html', usecase: 'team', seed: seedInput.value, animated: false };
  const TEMPLATES = ${templatesJson};

  function fillTemplate(template) {
    const seed = encodeURIComponent(state.seed).replaceAll("'", '%27');
    return template.replaceAll('__ANIM__', state.animated ? '&animated=1' : '').replaceAll('__SEED__', seed);
  }

  function renderSnippet() {
    return fillTemplate(TEMPLATES[state.usecase][state.framework]);
  }

  ${highlightScript}

  function refreshPreview() {
    const urls = TEMPLATES[state.usecase].urls;
    for (const panel of wrap.children) {
      panel.hidden = panel.dataset.pv !== state.usecase;
      if (panel.hidden) continue;
      panel.querySelectorAll('img').forEach((img, i) => {
        const src = fillTemplate(urls[i]);
        if (img.getAttribute('src') !== src) img.src = src;
      });
    }
  }

  function rebuild() {
    input.value = renderSnippet();
    input.scrollTop = 0;
    highlightCode(display, input.value);
    refreshPreview();
  }

  function syncSeedFromCode() {
    const m = input.value.match(/\\/avatar\\/([^?\\s'"<>]+?)\\.svg\\?/);
    if (!m) return;
    let next;
    try { next = decodeURIComponent(m[1]); } catch { return; }
    if (!next || next === state.seed) return;
    state.seed = next;
    if (seedInput.value !== next) seedInput.value = next;
  }

  function onInput() {
    highlightCode(display, input.value);
    syncSeedFromCode();
    clearTimeout(t);
    t = setTimeout(refreshPreview, 140);
  }

  input.addEventListener('input', onInput);
  input.addEventListener('scroll', function () {
    display.parentElement.scrollTop = input.scrollTop;
    display.parentElement.scrollLeft = input.scrollLeft;
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Tab') {
      e.preventDefault();
      const s = input.selectionStart, e2 = input.selectionEnd;
      input.value = input.value.slice(0, s) + '  ' + input.value.slice(e2);
      input.selectionStart = input.selectionEnd = s + 2;
      onInput();
    }
  });

  usecases.addEventListener('click', function (ev) {
    const btn = ev.target.closest('button[data-usecase]');
    if (!btn) return;
    const key = btn.getAttribute('data-usecase');
    if (!key || !TEMPLATES[key]) return;
    if (state.usecase === key) return;
    state.usecase = key;
    for (const button of usecases.children) button.setAttribute('aria-pressed', String(button === btn));
    rebuild();
  });

  frameworkSel.addEventListener('change', function () {
    state.framework = frameworkSel.value;
    rebuild();
  });

  animBtn.addEventListener('click', function () {
    state.animated = !state.animated;
    animBtn.classList.toggle('on', state.animated);
    animBtn.setAttribute('aria-pressed', state.animated ? 'true' : 'false');
    rebuild();
  });

  const seedField = seedInput.parentElement;
  const seedMeasure = document.getElementById('seed-measure');
  const seedCaret = document.getElementById('seed-caret');
  function positionCaret() {
    if (!seedMeasure || !seedCaret) return;
    seedMeasure.textContent = seedInput.value || seedInput.placeholder || '';
    const w = seedMeasure.getBoundingClientRect().width;
    const max = seedInput.getBoundingClientRect().width;
    const x = Math.min(w, Math.max(0, max - 2));
    seedCaret.style.left = x + 'px';
  }
  seedInput.addEventListener('focus', function () { if (seedField) seedField.classList.add('focused'); });
  seedInput.addEventListener('blur',  function () { if (seedField) seedField.classList.remove('focused'); positionCaret(); });
  window.addEventListener('resize', positionCaret);
  setTimeout(positionCaret, 0);

  let seedT = null;
  seedInput.addEventListener('input', function () {
    state.seed = seedInput.value.trim() || seedInput.defaultValue;
    positionCaret();
    clearTimeout(seedT);
    input.value = renderSnippet();
    highlightCode(display, input.value);
    seedT = setTimeout(refreshPreview, 140);
  });

  rebuild();

})();
</script>

</body>
</html>`;
}
