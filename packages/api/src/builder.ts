import { codeStyles, copyButton, copyScript, highlightScript } from './codeBlock.js';
import { siteFooter, siteFooterStyles } from './siteFooter.js';
import { siteNav, siteNavStyles } from './siteNav.js';
import { siteTheme } from './siteTheme.js';
/**
 * Interactive builder UI served at GET /build.
 *
 * Lets a user mix-and-match parts manually (no seed) via dropdowns +
 * sliders. The preview is a live image whose `src` is /build/render?... —
 * so the URL itself is the shareable artifact. Copy-URL + copy-code
 * actions sit beneath the preview.
 *
 * The runtime endpoint /build/render is defined in app.ts; this file owns
 * only the HTML.
 */

import { build, createAvatar, PROFESSION_GROUPS, type BuildSpec, type AvatarOptions } from '@usenavii/core';

const API_BASE = process.env['NAVII_API_BASE'] ?? 'https://api.navii.dev';
const SITE_BASE = process.env['NAVII_SITE_BASE'] ?? 'https://navii.dev';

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
  const svg = createAvatar('demo-' + job, { job, size: 160 });
  return `<button type="button" data-group="${group}" data-job="${job}" aria-label="${label}" title="${label}" aria-pressed="${job === 'developer'}"><img alt="" src="data:image/svg+xml,${encodeURIComponent(svg)}"></button>`;
})).join('');

export function builderHtml(): string {
  const opts = (vals: readonly string[]) =>
    vals.map((v) => `<option value="${v}">${v}</option>`).join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Navii Builder — design any mascot</title>
<meta name="description" content="Interactive Navii avatar builder. Mix bodies, eyes, mouths, antennae, palettes, and continuous tweaks — copy the URL or code snippet." />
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

  header.hero { padding: 24px 0 16px; }
  header.hero h1 {
    font-size: clamp(32px, 4vw, 44px);
    line-height: 1.05;
    letter-spacing: -0.02em;
    margin: 0 0 10px;
    font-weight: 600;
  }
  header.hero h1 em { font-style: normal; color: var(--accent); }
  header.hero p { color: var(--muted); margin: 0; max-width: 64ch; font-size: 15px; }
  header.hero a.back {
    display: inline-flex; align-items: center;
    color: var(--muted-2);
    font-size: 13px;
    margin-bottom: 14px;
    transition: color .15s;
  }
  header.hero a.back:hover { color: var(--ink); }

  .modes { display: flex; gap: 6px; margin-top: 20px; }
  .modes a { border: 1px solid var(--line-2); border-radius: 10px; padding: 8px 16px; color: var(--muted); text-decoration: none; }
  .modes [aria-current] { color: var(--accent); border-color: var(--accent); background: #f0eaff; }
  [hidden], .professional .parts-only, body:not(.professional) .jobs-only { display: none !important; }

  .jobs { display: grid; grid-template-columns: minmax(245px, 320px) minmax(0, 1fr); align-items: center; gap: 24px; margin-top: 22px; }
  .jobs h2 { margin: 0 0 12px; font-size: 17px; }
  .jobs form { display: flex; gap: 8px; }
  .jobs input, .jobs button { font: inherit; border-radius: 10px; }
  .jobs input { flex: 1; width: 0; color: var(--ink); background: var(--bg-2); border: 1px solid #ccc7d2; padding: 10px 14px; }
  .jobs button { cursor: pointer; border: 0; }
  .jobs form button { background: var(--accent); font-weight: 600; color: #fff; padding: 8px 16px; }
  .jobs a { color: var(--accent); font-size: 14px; }
  #job-name { display: block; margin: 10px 0 4px; font-size: 14px; }
  #job-group { width: 100%; margin-bottom: 8px; }
  .job-grid button[hidden] { display: none; }
  .job-grid { display: grid; grid-template-columns: repeat(11, minmax(0, 1fr)); gap: 6px; }
  .job-grid button { background: transparent; padding: 3px; min-height: 44px; }
  @media (min-width: 821px) and (max-width: 960px) {
    .jobs { grid-template-columns: minmax(0, 1fr); }
  }
  label[for=f-animated] { display: flex; align-items: center; min-height: 44px; flex: 1; cursor: pointer; }
  #f-animated { width: 22px; height: 22px; accent-color: var(--accent); }
  .job-grid img { display: block; width: 100%; aspect-ratio: 1; }
  .job-grid button:hover { background: var(--bg-3); }
  .job-grid button[aria-pressed=true] { outline: 2px solid var(--accent); background: #f0eaff; }
  .jobs :focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
  @media (max-width: 820px) {
    .jobs { grid-template-columns: minmax(0, 1fr); gap: 14px; }
    .job-grid { display: flex; overflow-x: auto; padding: 5px; }
    .job-grid button { flex: 0 0 50px; }
  }
  /* layout */
  .builder {
    display: grid;
    grid-template-columns: minmax(280px, 350px) minmax(0, 1fr);
    gap: 24px;
    margin-top: 28px;
    align-items: start;
  }

  /* control panel */
  .panel {
    background: var(--bg-2);
    border: 1px solid var(--line);
    border-radius: var(--radius);
    padding: 18px;
    display: flex; flex-direction: column; gap: 18px;
  }
  .panel-group h2 {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted-2);
    margin: 0 0 10px;
  }
  .field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 8px; }
  .field:last-child { margin-bottom: 0; }
  .field-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .field-row label { font-size: 14px; color: var(--ink); font-weight: 500; min-width: 90px; }
  .field-row .val { font: 11.5px ui-monospace, monospace; color: var(--muted-2); min-width: 42px; text-align: right; }

  select {
    appearance: none;
    background: var(--bg-3);
    border: 1px solid var(--line-2);
    color: var(--ink);
    border-radius: 8px;
    padding: 6px 26px 6px 10px;
    font: 500 16px system-ui, sans-serif;
    cursor: pointer;
    flex: 1; min-width: 0;
    background-image: linear-gradient(45deg, transparent 50%, var(--muted) 50%), linear-gradient(135deg, var(--muted) 50%, transparent 50%);
    background-position: calc(100% - 14px) 50%, calc(100% - 10px) 50%;
    background-size: 4px 4px;
    background-repeat: no-repeat;
  }
  select:hover { border-color: var(--muted-2); }
  select:focus { outline: none; border-color: var(--accent); }

  input[type=range] {
    -webkit-appearance: none; appearance: none;
    width: 100%; height: 44px; margin: 0;
    background: linear-gradient(var(--line-2), var(--line-2)) center / 100% 4px no-repeat;
    border-radius: 2px;
  }
  input[type=range]::-webkit-slider-thumb {
    -webkit-appearance: none; appearance: none;
    width: 14px; height: 14px;
    border-radius: 50%;
    background: var(--accent);
    cursor: pointer;
    border: 2px solid var(--bg);
    box-shadow: 0 0 0 1px var(--accent);
  }
  input[type=range]::-moz-range-thumb {
    width: 14px; height: 14px;
    border-radius: 50%;
    background: var(--accent);
    cursor: pointer;
    border: 2px solid var(--bg);
    box-shadow: 0 0 0 1px var(--accent);
  }

  .panel-actions { display: flex; gap: 8px; flex-wrap: wrap; }
  .panel-actions button {
    background: var(--bg-3);
    border: 1px solid var(--line-2);
    color: var(--ink);
    border-radius: 8px;
    padding: 7px 12px;
    font: 600 14px system-ui, sans-serif;
    cursor: pointer;
    flex: 1;
  }
  .panel-actions button:hover { border-color: var(--accent); color: var(--accent); }

  /* preview column */
  .preview-wrap {
    position: sticky; top: 68px; min-width: 0;
    display: flex; flex-direction: column; gap: 16px;
  }
  .preview {
    background: linear-gradient(135deg, #eeeaff, var(--bg));
    border: 1px solid var(--line);
    border-radius: var(--radius);
    padding: 18px;
    display: flex; align-items: center; justify-content: center;
    min-height: 0;
  }
  .preview img { width: min(32vh, 100%); max-width: 360px; height: auto; display: block; }

  /* output box */
  .out-tabs [data-tab] { min-width: 44px; padding: 0 12px; }
  .out-tabs [aria-pressed=true] { color: var(--accent); box-shadow: inset 0 -2px var(--accent); }
  .out-body { min-height: 80px; }
  .modes a, .panel-actions button, .jobs form button { border-radius: 999px; }
  .modes a, .panel-actions button, .jobs input, .jobs form button, select { min-height: 44px; }
  .modes a { display: flex; align-items: center; }
  #btn-random { color: white; background: var(--accent); border-color: transparent; }
  #btn-random:hover { background: var(--accent-2); }
  .jobs input { font-size: 16px; }
  @media (min-width: 821px) {
    html { scroll-padding-top: 68px; }
    .panel-actions button { scroll-margin-top: 40vh; }
    .out-body { max-height: 24vh; overflow-y: auto; }
  }
  @media (max-width: 820px) {
    .builder { grid-template-columns: minmax(0, 1fr); gap: 12px; }
    .preview-wrap { display: contents; }
    .preview { grid-row: 1; position: sticky; top: 68px; z-index: 1; padding: 8px; }
    .preview img { width: min(44vw, 24vh); }
    .panel { min-width: 0; padding: 12px; }
    .out-tabs [data-tab] { padding-inline: 5px; font-size: 13px; }
    html { scroll-padding-top: calc(92px + min(44vw, 24vh)); }
  }
</style>

<!-- analytics (umami, self-hosted) -->
<script defer src="https://analytics.uxderrick.com/script.js" data-website-id="9adc73e7-ce4c-454c-bd2c-663eca5c9abe"></script>
</head>
<body id="top">
${siteNav()}
<div class="container">
  <header class="hero">
    <a class="back" href="/">← back</a>
    <h1>Builder — <em>mix any mascot.</em></h1>
    <p>Start with a profession or build from scratch.</p>
  </header>

  <nav class="modes" aria-label="Builder mode">
    <a href="#parts" aria-current="true">Parts</a>
    <a href="#professions">Professions</a>
  </nav>

  <section class="jobs" id="job-panel" hidden aria-labelledby="job-heading">
    <div>
      <h2 id="job-heading">Find an avatar by job title</h2>
      <form id="job-form">
        <input id="job-title" aria-label="Job title" value="Senior Frontend Engineer" maxlength="120" required />
        <button type="submit">Match</button>
      </form>
      <strong id="job-name" role="status"></strong>
      <a href="/docs/professions">Use the Professions pack →</a>
    </div>
    <div>
      <select id="job-group" aria-label="Filter professions">
        <option value="">All professions</option>
        ${Object.keys(PROFESSION_GROUPS).map(group => `<option>${group}</option>`).join('')}
      </select>
      <div class="job-grid" role="group" aria-label="Choose a profession">${jobSamples}</div>
    </div>
  </section>

  <div class="builder">

    <aside class="panel" id="panel">

      <div class="panel-group">
        <h2>Body & Color</h2>
        <div class="field"><div class="field-row"><label for="f-body">Body</label>
          <select id="f-body"><option value="">— random —</option>${opts(BODY)}</select></div></div>
        <div class="field"><div class="field-row"><label for="f-palette">Palette</label>
          <select id="f-palette"><option value="">— first —</option>${opts(PALETTE)}</select></div></div>
        <div class="field"><div class="field-row"><label for="f-background">Background</label>
          <select id="f-background"><option value="">— none —</option>${opts(BACKGROUND)}</select></div></div>
      </div>

      <div class="panel-group">
        <h2>Face</h2>
        <div class="field jobs-only"><div class="field-row"><label for="f-mood">Mood</label>
          <select id="f-mood"><option value="">Default</option>${opts(MOODS.slice(0, 4))}</select></div></div>
        <div class="field"><div class="field-row"><label for="f-eyes">Eyes</label>
          <select id="f-eyes"><option value="">— round —</option>${opts(EYES)}</select></div></div>
        <div class="field"><div class="field-row"><label for="f-mouth">Mouth</label>
          <select id="f-mouth"><option value="">— smile —</option>${opts(MOUTH)}</select></div></div>
        <div class="field"><div class="field-row"><label for="f-accessory">Accessory</label>
          <select id="f-accessory"><option value="">— none —</option>${opts(ACCESSORY)}</select></div></div>
      </div>

      <div class="panel-group parts-only">
        <h2>Toppers</h2>
        <div class="field"><div class="field-row"><label for="f-topper">Topper</label>
          <select id="f-topper"><option value="">— none —</option>${opts(TOPPER)}</select></div></div>
        <div class="field"><div class="field-row"><label for="f-antenna">Antenna</label>
          <select id="f-antenna"><option value="">— none —</option>${opts(ANTENNA)}</select></div></div>
      </div>

      <div class="panel-group parts-only">
        <h2>Outfit</h2>
        <div class="field"><div class="field-row"><label for="f-outfit">Outfit</label>
          <select id="f-outfit"><option value="">— none —</option>${opts(OUTFIT)}</select></div></div>
      </div>

      <div class="panel-group parts-only">
        <h2>Continuous</h2>
        <div class="field"><div class="field-row"><label for="f-hueShift">Hue shift</label>
          <span class="val" id="v-hueShift">0°</span></div>
          <input type="range" id="f-hueShift" min="-30" max="30" step="1" value="0" /></div>
        <div class="field"><div class="field-row"><label for="f-bodyScale">Body scale</label>
          <span class="val" id="v-bodyScale">1.00×</span></div>
          <input type="range" id="f-bodyScale" min="0.92" max="1.08" step="0.01" value="1" /></div>
        <div class="field"><div class="field-row"><label for="f-eyeGapShift">Eye gap</label>
          <span class="val" id="v-eyeGapShift">0</span></div>
          <input type="range" id="f-eyeGapShift" min="-2" max="2" step="0.1" value="0" /></div>
        <div class="field"><div class="field-row"><label for="f-mouthCurveScale">Mouth curve</label>
          <span class="val" id="v-mouthCurveScale">1.00×</span></div>
          <input type="range" id="f-mouthCurveScale" min="0.85" max="1.15" step="0.01" value="1" /></div>
        <div class="field"><div class="field-row"><label for="f-antennaTilt">Antenna tilt</label>
          <span class="val" id="v-antennaTilt">0°</span></div>
          <input type="range" id="f-antennaTilt" min="-8" max="8" step="1" value="0" /></div>
      </div>

      <div class="panel-group jobs-only">
        <h2>Output</h2>
        <div class="field"><div class="field-row"><label for="f-size">Size (px)</label>
          <select id="f-size">${opts(['32','48','64','96','128','192','256','320','480','512','1024'])}</select></div></div>
        <div class="field-row"><label for="f-animated">Animation</label><input type="checkbox" id="f-animated" /></div>
      </div>

      <div class="panel-actions">
        <button id="btn-random" type="button">Randomize</button>
        <button id="btn-reset" type="button">Reset</button>
      </div>

    </aside>

    <div class="preview-wrap">
      <div class="preview">
        <img id="live" src="/build/render?size=480" alt="" />
      </div>

      <div class="out" data-code-block>
        <div class="out-tabs code-toolbar">
          <button data-tab="url" aria-pressed="true">URL</button>
          <button data-tab="html">HTML</button>
          <button data-tab="react">React</button>
          <button data-tab="ts">TS</button>
          ${copyButton}
        </div>
        <pre class="out-body" id="out-body" tabindex="0"></pre>
      </div>
    </div>

  </div>

</div>
${siteFooter}

<script>
${copyScript}
(function () {
  const API_BASE = ${JSON.stringify(API_BASE)};
  const SITE_BASE = ${JSON.stringify(SITE_BASE)};

  const jobInput = document.getElementById('job-title');
  const jobName = document.getElementById('job-name');
  const samples = Array.from(document.querySelectorAll('[data-job]'));
  const size = document.getElementById('f-size');
  const animated = document.getElementById('f-animated');
  const mood = document.getElementById('f-mood');
  size.value = '96';
  let professional = false;
  let jobSeed = 'demo';
  let classicIdentity = false;
  let pendingMatch;

  function updateMode() {
    const [route, query] = location.hash.split('?');
    const [mode, requestedRole] = route.split('/');
    professional = mode === '#professions';
    document.body.classList.toggle('professional', professional);
    document.getElementById('job-panel').hidden = !professional;
    document.querySelectorAll('.modes a').forEach(link => {
      if (link.hash === (professional ? '#professions' : '#parts')) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    for (const field of shared) {
      const first = document.getElementById('f-' + field).options[0];
      first.dataset.label ??= first.text;
      first.text = professional ? 'Default' : first.dataset.label;
    }
    if (professional && samples.some(b => b.dataset.job === requestedRole)) {
      const settings = new URLSearchParams(query);
      classicIdentity = settings.get('identity') === 'classic';
      jobSeed = settings.get('seed')?.trim().slice(0, 64) || 'demo';
      if (settings.has('seed')) {
        for (const key of shared) {
          const field = document.getElementById('f-' + key);
          const value = settings.get(key);
          field.value = Array.from(field.options).some(o => o.value === value) ? value : '';
        }
        size.value = '320';
        animated.checked = settings.get('animated') === '1';
        mood.value = '';
      }
      jobInput.value = requestedRole;
      jobInput.setCustomValidity('');
    }
    role = undefined;
    document.querySelector(professional ? '[data-tab=ts]' : '[data-tab=url]').click();
    if (professional) {
      const sample = samples.find(button => button.dataset.job === jobInput.value);
      if (sample) sample.click();
      else matchJob();
    }
  }

  function clearJob() {
    pendingMatch?.abort();
    role = undefined;
    samples.forEach(button => button.setAttribute('aria-pressed', 'false'));
    jobName.textContent = '';
    live.hidden = true;
    outBody.textContent = '';
    copyBtn.disabled = true;
  }

  const jobGroup = document.getElementById('job-group');
  function filterJobs() {
    samples.forEach(b => { b.hidden = !!jobGroup.value && b.dataset.group !== jobGroup.value; });
    samples[0].parentElement.scrollLeft = 0;
  }
  jobGroup.addEventListener('change', filterJobs);

  let role;
  function showJob(id) {
    role = id;
    const sample = samples.find(b => b.dataset.job === id);
    if (sample?.hidden) {
      jobGroup.value = sample.dataset.group;
      filterJobs();
    }
    if (sample) sample.parentElement.scrollLeft = sample.offsetLeft - samples.find(b => !b.hidden).offsetLeft;
    samples.forEach(b => b.setAttribute('aria-pressed', String(b === sample)));
    jobName.textContent = sample ? sample.title : 'No clear match · neutral avatar';
    refresh();
  }

  async function matchJob() {
    clearJob();
    const job = jobInput.value.trim();
    if (!job) return;
    const request = pendingMatch = new AbortController();
    jobName.textContent = 'Matching…';
    try {
      const response = await fetch('/professions/match', {
        method: 'POST', body: job, signal: request.signal
      });
      if (!response.ok) throw new Error();
      const result = await response.json();
      if (!request.signal.aborted) showJob(result.profession);
    } catch {
      if (!request.signal.aborted) jobName.textContent = 'Could not match this title. Try again.';
    }
  }

  function previewJob() {
    if (role === undefined) return;
    const job = jobInput.value.trim();
    const params = new URLSearchParams({ job: role || 'unknown', size: size.value });
    const options = { job, size: Number(size.value) };
    const parts = {};
    if (classicIdentity) {
      params.set('identity', 'classic');
      parts.classic = true;
    }
    for (const key of [...shared, 'mood']) {
      const value = document.getElementById('f-' + key).value;
      if (!value) continue;
      params.set(key, value);
      if (key === 'palette') options.paletteId = value;
      else if (key === 'background' || key === 'mood') options[key] = value;
      else parts[key] = value;
    }
    if (Object.keys(parts).length) options.professionParts = parts;
    if (animated.checked) {
      params.set('animated', '1');
      options.animated = true;
    }
    const path = '/avatar/' + encodeURIComponent(jobSeed) + '.svg?' + params;
    if (live.getAttribute('src') !== path) live.src = path;
    live.hidden = false;
    live.alt = jobName.textContent;
    const json = JSON.stringify(options, null, 2);
    if (activeTab === 'url') highlightCode(outBody, API_BASE + path);
    else if (activeTab === 'html') paintHtml((API_BASE + path).replaceAll('&', '&amp;'));
    else if (activeTab === 'react') highlightCode(outBody, "import { Navii } from '@usenavii/react'\\n\\n<Navii seed={" + JSON.stringify(jobSeed) + "} {..." + json + "} />");
    else highlightCode(outBody, "import { createAvatar } from '@usenavii/core'\\n\\ncreateAvatar(" + JSON.stringify(jobSeed) + ", " + json + ")");
    copyBtn.disabled = false;
  }

  samples.forEach(button => button.addEventListener('click', () => {
    pendingMatch?.abort();
    jobInput.value = button.dataset.job;
    jobInput.setCustomValidity('');
    showJob(button.dataset.job);
  }));
  jobInput.addEventListener('input', () => {
    jobInput.setCustomValidity(jobInput.value.trim() ? '' : 'Enter a job title.');
    clearJob();
  });
  document.getElementById('job-form').addEventListener('submit', event => {
    event.preventDefault();
    matchJob();
  });
  for (const control of [size, animated]) control.addEventListener('change', refresh);
  mood.addEventListener('change', () => {
    document.getElementById('f-eyes').value = '';
    document.getElementById('f-mouth').value = '';
    refresh();
  });

  const shared = ['body','palette','background','eyes','mouth','accessory'];
  const FIELDS = {
    select: [...shared,'topper','antenna','outfit'],
    range:  ['hueShift','bodyScale','eyeGapShift','mouthCurveScale','antennaTilt'],
  };

  const live = document.getElementById('live');
  const outBody = document.getElementById('out-body');
  const copyBtn = document.querySelector('.out-tabs .copy-icon');
  let activeTab = 'url';

  function getState() {
    const state = {};
    for (const k of FIELDS.select) {
      const v = (document.getElementById('f-' + k)).value;
      if (v) state[k] = v;
    }
    for (const k of FIELDS.range) {
      const raw = parseFloat((document.getElementById('f-' + k)).value);
      const dflt = (k === 'bodyScale' || k === 'mouthCurveScale') ? 1 : 0;
      if (raw !== dflt) state[k] = raw;
    }
    return state;
  }

  function urlFor(state) {
    const u = new URL(API_BASE);
    u.pathname = '/build/render';
    u.searchParams.set('size', '480');
    for (const [k, v] of Object.entries(state)) u.searchParams.set(k, String(v));
    return u.toString();
  }
  function imgSrcFor(state) {
    // Same as urlFor but relative — so the page works on any host the API serves.
    const params = new URLSearchParams({ size: '480' });
    for (const [k, v] of Object.entries(state)) params.set(k, String(v));
    return '/build/render?' + params.toString();
  }

  ${highlightScript}

  function paintHtml(url) {
    highlightCode(outBody, '<img src="' + url + '" alt="navii" />');
  }
  function paintReact(state) {
    const lines = [];
    lines.push("import { Navii } from '@usenavii/react';");
    lines.push('');
    const keys = Object.keys(state);
    if (keys.length === 0) {
      lines.push('<Navii build size={64} />');
    } else {
      lines.push('<Navii');
      lines.push('  build={{');
      for (const k of keys) {
        const v = state[k];
        const val = typeof v === 'number' ? v : '\\'' + v + '\\'';
        lines.push('    ' + k + ': ' + val + ',');
      }
      lines.push('  }}');
      lines.push('  size={64}');
      lines.push('/>');
    }
    highlightCode(outBody, lines.join('\\n'));
  }
  function paintTs(state) {
    const lines = [];
    lines.push("import { Navii } from '@usenavii/core';");
    lines.push('');
    const keys = Object.keys(state);
    if (keys.length === 0) {
      lines.push('const svg = Navii.build({}, { size: 480 });');
    } else {
      lines.push('const svg = Navii.build({');
      for (const k of keys) {
        const v = state[k];
        const val = typeof v === 'number' ? v : '\\'' + v + '\\'';
        lines.push('  ' + k + ': ' + val + ',');
      }
      lines.push('}, { size: 480 });');
    }
    highlightCode(outBody, lines.join('\\n'));
  }

  function refresh() {
    if (professional) return previewJob();
    pendingMatch?.abort();
    live.hidden = false;
    live.alt = '';
    copyBtn.disabled = false;
    const state = getState();
    const url = urlFor(state);
    live.src = imgSrcFor(state);
    if (activeTab === 'url')       highlightCode(outBody, 'GET ' + url);
    else if (activeTab === 'html') paintHtml(url);
    else if (activeTab === 'react') paintReact(state);
    else if (activeTab === 'ts')   paintTs(state);
  }

  function refreshRangeLabel(k) {
    const v = parseFloat(document.getElementById('f-' + k).value);
    const el = document.getElementById('v-' + k);
    if (k === 'hueShift') el.textContent = (v > 0 ? '+' : '') + v + '°';
    else if (k === 'antennaTilt') el.textContent = (v > 0 ? '+' : '') + v + '°';
    else if (k === 'bodyScale' || k === 'mouthCurveScale') el.textContent = v.toFixed(2) + '×';
    else el.textContent = v.toFixed(1);
  }

  // wire selects
  for (const k of FIELDS.select) {
    document.getElementById('f-' + k).addEventListener('change', refresh);
  }
  // wire ranges
  for (const k of FIELDS.range) {
    const el = document.getElementById('f-' + k);
    el.addEventListener('input', () => { refreshRangeLabel(k); refresh(); });
    refreshRangeLabel(k);
  }
  // wire tabs
  document.querySelectorAll('.out-tabs button[data-tab]').forEach(b => {
    b.addEventListener('click', () => {
      activeTab = b.getAttribute('data-tab');
      document.querySelectorAll('.out-tabs button[data-tab]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      outBody.scrollTop = 0;
      refresh();
    });
  });

  // randomize
  function pickRandom(sel) {
    const opts = Array.from(sel.options).slice(1);
    if (opts.length === 0) return;
    sel.value = opts[Math.floor(Math.random() * opts.length)].value;
  }
  document.getElementById('btn-random').addEventListener('click', () => {
    for (const k of professional ? shared : FIELDS.select) pickRandom(document.getElementById('f-' + k));
    if (!professional) for (const k of FIELDS.range) {
      const el = document.getElementById('f-' + k);
      const min = parseFloat(el.min), max = parseFloat(el.max), step = parseFloat(el.step);
      const range = Math.round((max - min) / step);
      el.value = String(min + Math.floor(Math.random() * (range + 1)) * step);
      refreshRangeLabel(k);
    }
    refresh();
  });
  document.getElementById('btn-reset').addEventListener('click', () => {
    if (professional) {
      size.value = '96';
      animated.checked = false;
      mood.value = '';
    }
    for (const k of professional ? shared : FIELDS.select) document.getElementById('f-' + k).value = '';
    if (!professional) for (const k of FIELDS.range) {
      const el = document.getElementById('f-' + k);
      el.value = (k === 'bodyScale' || k === 'mouthCurveScale') ? '1' : '0';
      refreshRangeLabel(k);
    }
    refresh();
  });

  // The fragment holds the current Builder mode and profession.
  document.querySelector('#footer a[href="#top"]').addEventListener('click', event => {
    event.preventDefault();
    document.querySelector('nav.top .brand').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  });
  window.addEventListener('hashchange', updateMode);
  updateMode();
})();
</script>

</body>
</html>`;
}
