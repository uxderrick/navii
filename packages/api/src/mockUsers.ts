import { pageMeta } from './pageMeta.js';
import { resourceAnalytics } from './resourceAnalytics.js';
import { siteFooter, siteFooterStyles } from './siteFooter.js';
import { navAction } from './uiNav.js';
import { backLinkStyles, siteNav, siteNavStyles } from './siteNav.js';
import { siteTheme } from './siteTheme.js';

export function mockUsersHtml() {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${pageMeta('/tools/mock-users', 'Free Mock User Generator with Avatars',
  'Generate 5 to 100 fictional users with names, emails, professions and matching avatars. Copy or download JSON, CSV or React examples for your prototype.',
  'mock-users.png', 'Mock User Generator with sample user names, professions and avatars')}
<link rel="icon" href="/favicon.svg">
<link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&display=swap" rel="stylesheet">
<style>
${siteTheme}
${siteNavStyles}
${backLinkStyles}
${siteFooterStyles}
* { box-sizing:border-box }
body { margin:0; font:16px/1.5 Inter,system-ui,sans-serif; background:var(--bg); color:var(--ink) }
main { max-width:1192px; margin:auto; padding:0 var(--gutter) }
main a { color:var(--accent); text-decoration:none; font-weight:550; font-size:14px }
main a:not(.ui-action):hover { text-decoration:underline }
header { margin:var(--page-space) 0 28px; text-align:center }
h1 { font-size:var(--page-title); font-weight:600; letter-spacing:-.045em; line-height:1.06; margin:14px 0 }
p { margin:0; color:var(--muted); font-size:var(--page-intro) }
.controls,.toolbar,.actions,.formats,.step,td:first-child { display:flex; align-items:center }
.controls { justify-content:center; gap:12px; flex-wrap:wrap }
label { font-size:14px; font-weight:500; color:var(--muted) }
.field { position:relative; width:300px }
main button,input,.step { font:inherit; font-size:14px; font-weight:550; background:white; color:var(--ink); border:1px solid var(--line-2); border-radius:10px; min-height:48px; padding:0 15px }
main button { cursor:pointer }
button:disabled { opacity:.5; cursor:default }

.step { padding:0 2px 0 14px; gap:4px }
.step button,.step input { border:0; min-height:42px; text-align:center; width:44px; padding:0 }
.step button { font-size:20px; font-weight:400 }
input[type=number] { appearance:textfield; border-radius:0; font-size:16px }
input::-webkit-inner-spin-button { appearance:none }
main button:enabled:hover { background:var(--bg-2) }
#shuffle { display:flex; align-items:center; justify-content:center; gap:9px; color:white; background:var(--ink); border:0; border-radius:24px; padding:0 20px }
#shuffle:enabled:hover { background:var(--accent-2) }
#download { color:white; background:var(--ink); border:0; border-radius:24px }
#download:enabled:hover { background:var(--accent-2) }
.toolbar { justify-content:space-between; gap:12px; margin:44px 0 18px; flex-wrap:wrap; position:relative }
.formats { background:var(--bg-2); border:1px solid var(--line); padding:3px; border-radius:12px }
.formats button { border:0; background:transparent; color:var(--muted); min-height:var(--segment-height); padding:0 10px; font-size:13px; border-radius:8px }
.formats [aria-pressed=true] { background:white; color:var(--ink); box-shadow:0 1px 4px #211e2929 }
.actions { gap:6px }
.actions button { min-height:var(--group-height); padding:0 10px; font-size:13px }
#status { position:absolute; right:0; bottom:calc(100% + 4px); font-size:13px; color:var(--muted) }
#error { color:var(--bad); font-size:14px }
#scroll:has(table:not([hidden])),pre { border:1px solid var(--line); border-radius:15px; overflow:auto; max-height:590px; background:white; margin:0 }
pre { font:14px/1.6 ui-monospace,monospace; padding:22px }

table { border-spacing:0; width:100%; font-size:14px; text-align:left }
th,td { padding:10px 20px; color:var(--muted) }
th { background:var(--bg-2); position:sticky; top:0; font-size:13px; font-weight:550 }
td { border-top:1px solid var(--line) }
td:first-child { gap:14px; color:var(--ink) }
strong { font-weight:600 }
strong span { display:none; font-weight:400; color:var(--muted) }
td img { border-radius:50%; background:#eee9ff }
tr:nth-child(4n+2) img { background:#d9f5ea }
tr:nth-child(4n+3) img { background:#ffefd9 }
tr:nth-child(4n+4) img { background:#e3f3ff }
td:last-child,th:last-child { text-align:right }
#profession { padding-right:36px; width:100%; text-overflow:ellipsis }
.field input[aria-expanded=true] + svg { transform:rotate(180deg) }
.field svg { position:absolute; pointer-events:none; right:14px; top:15px }
#choices { position:absolute; top:calc(100% + 6px); z-index:4; background:white; border:1px solid var(--line); border-radius:15px; padding:6px; width:100%; box-shadow:0 12px 36px #2313471c }
#options { max-height:min(320px,40dvh); overflow:auto; overscroll-behavior:contain }
[role=option],#no-match { padding:11px 12px; font-size:14px; border-radius:9px; display:flex; align-items:center; gap:8px }
#no-match[hidden] { display:none }
[role=option] { cursor:pointer }
[role=option] small { color:var(--muted); margin-left:auto }
[role=option].active { background:#f0ebff; color:var(--accent-2) }
[role=option]:hover { background:var(--bg-2) }
[role=option][aria-selected=true]::after { content:"✓"; color:var(--accent) }
#gallery:not([hidden]) { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:24px 16px }
#gallery a { min-width:0; text-align:center; color:var(--ink); text-decoration:none; border-radius:18px }
#gallery img { display:block; width:100%; height:auto; aspect-ratio:1.28; object-fit:contain; border-radius:18px; background:#eee9ff; margin-bottom:10px }
#gallery a:nth-child(5n+2) img { background:#e0f6f0 }
#gallery a:nth-child(5n+3) img { background:#fff0d7 }
#gallery a:nth-child(5n+4) img { background:#ffe8ee }
#gallery a:nth-child(5n) img { background:#e2f1ff }
#gallery strong { font-size:17px; letter-spacing:-.03em }
#gallery a:hover strong { color:var(--accent) }
#gallery span { display:block; color:var(--muted); font-weight:400; font-size:14px }
#scroll:has(table[hidden]):has(pre[hidden]) { display:none }
#error { text-align:center }
@media(max-width:940px) { #gallery:not([hidden]) { grid-template-columns:repeat(4,minmax(0,1fr)) } }
@media(max-width:760px) {
  #gallery:not([hidden]) { grid-template-columns:repeat(2,minmax(0,1fr)); gap:20px 12px }
  #gallery strong { font-size:15px }
  #gallery span { font-size:13px }
  .formats button { padding:0 8px }
  .step { gap:0 }
  .field { max-width:100% }
}
:focus-visible { outline:3px solid var(--accent); outline-offset:2px }
@media(max-width:850px) {
  tr>:nth-child(3) { display:none }
  strong span { display:block; font-size:12px; overflow-wrap:anywhere }
  header { margin:32px 0 24px }
  th,td { padding:10px }
}
@media(max-width:740px) {
  .controls { display:grid; grid-template-columns:1fr 1fr; gap:10px }
  .step { justify-content:space-between; padding:0 }
  .step label { position:absolute; clip-path:inset(50%) }
  #shuffle,.actions,.formats { width:100% }
  .formats button,.actions button { flex:1; padding:0 3px; font-size:13px }
  .step input { width:32px }
  .toolbar { gap:10px; margin:30px 0 12px }
  tr>:last-child { display:none }
  table { font-size:13px; table-layout:fixed }
  th:first-child { width:65% }
  td:first-child { gap:7px }
  td img { width:38px; height:38px }
  td { overflow-wrap:anywhere }
  p { font-size:15px }
  .field { grid-column:1/-1; grid-row:1; width:100% }
  #shuffle { padding:0 6px; gap:6px }
  header h1 { font-size:clamp(29px,9vw,40px) }
  #profession {font-size:16px}
  #status { font-size:12px }
}
</style></head>
<body id="top">
${siteNav()}
<main>
<header>
${navAction('back','/resources','Resources')}
<h1>Mock User Generator</h1>
<p>Create sample users with matching avatars. Export JSON, CSV or React.</p>
</header>
<noscript>Enable JavaScript to generate and export users.</noscript>
<div class="controls">
<div class="step"><label for="count">Users</label><button id="minus" aria-label="Remove one user">−</button>
<input type="number" id="count" min="5" max="100" required value="10" aria-describedby="error">
<button id="plus" aria-label="Add one user">+</button></div>
<div class="field">
<input id="profession" role="combobox" aria-label="Search professions" aria-autocomplete="list" aria-controls="options" aria-expanded="false" autocomplete="off" spellcheck="false" placeholder="Search professions">
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
<div id="choices" hidden><div id="options" role="listbox" aria-label="Professions"></div>
<p id="no-match" role="status" hidden>No matching professions</p></div></div>
<button id="shuffle"><svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 3-2 4-3m4-6c1-2 2-3 4-3h3m-4-4 4 4-4 4"/></svg>Shuffle users</button>
</div>
<div id="error" role="alert" hidden>Enter a whole number from 5 to 100.</div>
<div class="toolbar">
<div class="formats" role="group" aria-label="Preview format">
${['Gallery','Table','JSON','CSV','React'].map(name => `<button data-format="${name.toLowerCase()}">${name}</button>`).join('')}
</div>
<div class="actions"><span id="status" role="status"></span>
<button id="copy">Copy JSON</button><button id="download">Download JSON</button></div>
</div>
<div id="gallery" aria-label="User gallery"></div>
<div id="scroll" tabindex="0" role="region" aria-label="Generated users">
<table id="data" hidden aria-label="Fictional users"><thead><tr><th>Name</th><th>Profession</th><th>Email</th><th>Avatar</th></tr></thead>
<tbody id="people"></tbody></table>
<pre hidden id="code" tabindex="0"></pre>
</div>
<p>Use the sample profiles to <a href="/components/people-picker">test a React people picker</a> or
<a href="/docs/professions">match avatars to job titles</a>.</p>
</main>${siteFooter}
${resourceAnalytics}
<script src="/playgrounds/mockUsers.js"></script>
</body></html>`;
}
