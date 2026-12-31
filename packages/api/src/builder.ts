import { toastRegion, toastStyles } from './toast.js';
import { pageMeta } from './pageMeta.js';
import { resourceAnalytics } from './resourceAnalytics.js';
import { codeStyles, copyButton, copyScript, highlightScript } from './codeBlock.js';
import { siteFooter, siteFooterStyles } from './siteFooter.js';
import { siteNav, siteNavStyles } from './siteNav.js';
import { siteTheme } from './siteTheme.js';
import { build, PROFESSION_GROUPS, type BuildSpec, type AvatarOptions } from '@usenavii/core';

const API_BASE = process.env['NAVII_API_BASE'] ?? 'https://api.navii.dev';

// ── enums duplicated here so we don't import the IDS arrays (avoids the
//    weighted-with-duplicates TOPPER_IDS quirk and keeps the page self-contained).
const BODY = ['orb', 'tall', 'squat', 'pear', 'pebble', 'dumpling', 'taro', 'wisp'] as const;
const EYES = ['round', 'wide', 'squint', 'wink', 'sleepy', 'star', 'heart', 'oval', 'dot', 'cross'] as const;
const MOUTH = ['smile', 'grin', 'open', 'flat', 'smirk', 'awe', 'tongue', 'tooth', 'wave', 'dot'] as const;
const ANTENNA = ['none', 'classic', 'curl', 'double', 'spike'] as const;
const ACCESSORY = ['none', 'blush', 'freckles', 'sparkle', 'glasses', 'eyepatch', 'mole'] as const;
const BACKGROUND = ['none', 'solid', 'ring'] as const;
const TOPPER = ['none', 'ears', 'roundEars', 'horn', 'horns', 'tuft', 'cap', 'leaf', 'headband', 'halo', 'crown', 'antlers'] as const;
const OUTFIT = ['none', 'collar', 'scarf', 'bowtie', 'sunflower', 'necklace'] as const;
const PALETTE = [
  'indigo', 'mint', 'amber', 'sky', 'violet', 'cyan', 'rose', 'lime', 'peach', 'teal',
  'sand', 'plum', 'coral', 'forest', 'slate', 'fuchsia', 'terracotta', 'navy',
  'lavender', 'charcoal', 'butter', 'aqua',
] as const;

const inEnum = <T extends readonly string[]>(v: string | undefined, allowed: T): T[number] | undefined =>
  v && (allowed as readonly string[]).includes(v) ? (v as T[number]) : undefined;

export function parseProfessionParts(q: Record<string, string | undefined>) {
  const parts: NonNullable<AvatarOptions['professionParts']> = {};
  if (q['identity'] === 'classic') parts.classic = true;
  const body = inEnum(q['body'], BODY);
  const eyes = inEnum(q['eyes'], EYES);
  const mouth = inEnum(q['mouth'], MOUTH);
  const accessory = inEnum(q['accessory'], ACCESSORY);
  if (body) parts.body = body;
  if (eyes) parts.eyes = eyes;
  if (mouth) parts.mouth = mouth;
  if (accessory) parts.accessory = accessory;
  return parts;
}

const MOODS = ['happy', 'serious', 'sleepy', 'wink', 'neutral'] as const;
export const parseMood = (value: string | undefined) => inEnum(value, MOODS);

/**
 * Validate + normalize a query map into a BuildSpec usable by `Navii.build`.
 * Unknown enum values fall back to undefined (which Navii.build defaults).
 */
export function parseBuildQuery(q: Record<string, string | undefined>): BuildSpec {
  const num = (v: string | undefined, min: number, max: number): number | undefined => {
    if (!v) return undefined;
    const n = Number(v);
    if (!Number.isFinite(n)) return undefined;
    return Math.max(min, Math.min(max, n));
  };

  const spec: BuildSpec = parseProfessionParts(q);
  const palette = inEnum(q['palette'], PALETTE);
  const antenna = inEnum(q['antenna'], ANTENNA);
  const background = inEnum(q['background'], BACKGROUND);
  const topper = inEnum(q['topper'], TOPPER);
  const outfit = inEnum(q['outfit'], OUTFIT);
  if (palette) spec.palette = palette;
  if (antenna) spec.antenna = antenna;
  if (background) spec.background = background;
  if (topper) spec.topper = topper;
  if (outfit) spec.outfit = outfit;

  const h = num(q['hueShift'], -30, 30);
  const bs = num(q['bodyScale'], 0.92, 1.08);
  const eg = num(q['eyeGapShift'], -2, 2);
  const mc = num(q['mouthCurveScale'], 0.85, 1.15);
  const at = num(q['antennaTilt'], -8, 8);
  if (h !== undefined) spec.hueShift = h;
  if (bs !== undefined) spec.bodyScale = bs;
  if (eg !== undefined) spec.eyeGapShift = eg;
  if (mc !== undefined) spec.mouthCurveScale = mc;
  if (at !== undefined) spec.antennaTilt = at;

  return spec;
}

/** Render a builder-spec avatar via the core engine — shared helper for app.ts. */
export function buildSpecToSvg(spec: BuildSpec, options: AvatarOptions = {}): string {
  return build(spec, options);
}

const jobLabels = new Map([
  ['developer-data', 'Developer + Data'], ['developer-designer', 'Developer + Designer'],
  ['qa-engineer', 'QA Engineer'], ['cloud-devops', 'Cloud &amp; DevOps'], ['dj', 'DJ'],
]);

const jobSamples = Object.entries(PROFESSION_GROUPS).flatMap(([group, jobs]) => jobs.map(job => {
  const label = jobLabels.get(job) ?? job.replaceAll('-', ' ').replace(/^it /, 'IT ').replace(/^./, c => c.toUpperCase());
  return `<option data-group="${group}" data-job="${job}" value="${job}">${label}</option>`;
})).join('');

export function builderHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
${pageMeta('/builder', 'Free Mascot Avatar Builder', 'Design a custom avatar with different shapes, colors, expressions and professions. Copy the avatar URL or use the HTML, React or TypeScript example.')}
<meta name="theme-color" content="#fffefb" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="preconnect" href="${API_BASE}" crossorigin />
<style>
  ${siteTheme}
${codeStyles}
  *, *::before, *::after { box-sizing: border-box; }
  html, body { margin: 0; background: var(--bg); color: var(--ink); }
  body {
    font: 14px/1.5 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  a { color: var(--ink); text-decoration: none; }
  a:hover { color: var(--accent); }
  code, .mono { font: 12.5px ui-monospace, SFMono-Regular, Menlo, monospace; }

  .container { max-width: 1192px; margin: 0 auto; padding: 0 var(--gutter); }

  /* nav */
  ${siteNavStyles}
${siteFooterStyles}
${toastStyles}
</style>
<link rel="stylesheet" href="/playgrounds/studio.css">
</head>
<body id="top">
${siteNav()}
<div class="studio" data-api="${API_BASE}">
<main><section id="portrait"><div id="scene"></div><div id="history"></div><div id="bar"><div class="name site-field"><input id="seed" aria-label="Name or ID" maxlength="64" value="Derrick"><button class="ink" id="btn-random">Randomize</button></div><div class="actions"></div></div></section>
<section id="customize" aria-label="Customize">
  <h1>Build your Navii</h1>
  <div class="tabs">
    ${['Look','Face','Style','Adjust','Details'].map(name => `<button data-page="${name}" aria-pressed="${name === 'Look'}">${name}</button>`).join('')}
    <button class="reset" data-act="reset" aria-label="Reset"><span>Reset</span></button>
  </div>
  <div id="pack-options" hidden></div>
  <div id="choices">
    <div id="Look"></div>
    <div id="Face"></div>
    <div id="Style" data-topper="${TOPPER.join(',')}" data-outfit="${OUTFIT.join(',')}" data-antenna="${ANTENNA.join(',')}"></div>
    <div id="Adjust"></div>
    <div id="Details"></div>
  </div>
</section></main>
<section id="implementation" aria-labelledby="usage-title">
  <div class="usage-heading">
    <h2 id="usage-title">Use your avatar</h2>
    <a id="usage-docs" href="/docs/recipes#brand-mascot">Custom avatar guide →</a>
  </div>
  <p id="usage-hint"></p>
  <div data-code-block>
    <div class="out-tabs code-toolbar" role="group" aria-label="Code format">
      <button data-tab="url" aria-pressed="true">URL</button>
      <button data-tab="html" aria-pressed="false">HTML</button>
      <button data-tab="react" aria-pressed="false">React</button>
      <button data-tab="ts" aria-pressed="false">TypeScript</button>
      ${copyButton}
    </div>
    <pre id="out-body" tabindex="0" aria-labelledby="usage-title"></pre>
  </div>
</section>
<dialog aria-labelledby="title">
  <div class="row"><h2 id="title"></h2><button id="close" aria-label="Close"></button></div>
  <div id="jobs" hidden>
    <input type="search" class="search site-field" placeholder="Search by job title" aria-label="Search professions" maxlength="120">
    <select id="category" class="site-field" aria-label="Filter professions">
      <option value="">All categories</option>
      ${Object.keys(PROFESSION_GROUPS).map(group => `<option>${group}</option>`).join('')}
    </select>
    <select hidden id="catalog">${jobSamples}</select>
    <a href="/docs/professions">Professions guide →</a>
  </div>
  <div id="body"></div>
</dialog>
${toastRegion}
</div>
${siteFooter}
${resourceAnalytics}
<script>
${copyScript}
${highlightScript}
</script>
<script type="module" src="/playgrounds/studio.js"></script>
</body></html>`;
}
