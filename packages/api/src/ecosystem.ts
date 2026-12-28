import { createAvatar } from '@usenavii/core';
import { codeStyles, copyScript } from './codeBlock.js';
import { codeBlock } from './docs.js';
import { components, site } from './registry.js';
import { siteNav, siteNavStyles } from './siteNav.js';
import { siteFooter, siteFooterStyles } from './siteFooter.js';
import { siteTheme } from './siteTheme.js';

const members = [
  { id: 'ama', name: 'Ama Mensah', job: 'Designer' },
  { id: 'kofi', name: 'Kofi Owusu', job: 'Developer' },
  { id: 'ada', name: 'Ada Okafor', job: 'Photographer' },
];
function face(id: string, job?: string, paletteId?: string) {
  const svg = createAvatar(id, { size: 240, ...(job && { job }), ...(paletteId && { paletteId }) });
  return `<img alt="" width="80" height="80" src="data:image/svg+xml,${encodeURIComponent(svg)}">`;
}

const email = 'partners@navii.dev';
const contact = `mailto:${email}?subject=Navii%20partnership&amp;body=Product%20link%3A%20%0AWhere%20we%27d%20use%20Navii%3A%20`;
export function partnersHtml() {
  const description = 'Give everyone a recognizable avatar from their first sign-in. Bring Navii to your app, starter kit or design tool.';
  return page('Partners', description, `
    <header class="pitch split">
      <div><h1>Partner with<br><em>Navii.</em></h1>
        <p>${description}</p>
        <div class="actions"><a class="pill" href="${contact}">Get in touch ↗</a>
        <a class="pill outline" href="/integrations">Integrations →</a></div>
      </div>
      <div class="art" aria-hidden="true">
        ${['pilot','developer','teacher'].map(job => `<div>${face(job, job)}</div>`).join('')}
        <span>✦</span><span>✦</span><span>✧</span>
      </div>
    </header>
    <section><h2>Ways to work together</h2>
      <div class="ways">
        <article><div class="scene"><b>AM</b> → ${face('ama','designer')}</div>
          <h3>App integrations</h3><p>Use Navii in place of initials until someone uploads a photo. The same user ID keeps their avatar consistent across screens.</p></article>
        <article><div class="scene stack">${members.map(m => face(m.id, m.job)).join('')}</div>
          <h3>Starter kits</h3><p>Ship a working profile, team list or avatar group in your template. Developers can edit the source to fit their app.</p></article>
        <article><div class="scene">${['sky','indigo','violet'].map(p => face('ama','pilot',p)).join('')}</div>
          <h3>Brand collections</h3><p>Explore a collection in your colors using Navii’s existing shapes, expressions and accessories.</p></article>
      </div>
    </section>
    <section class="invite"><h2>What are you building?</h2>
      <p>Send a link to your product and tell us where you’d like to use Navii.</p>
      <a class="pill" href="${contact}">${email} ↗</a>
    </section>`);
}

const libraries = [
  ['React','sdk-react'], ['React Native','sdk-react-native'], ['Vue','sdk-vue'],
  ['Svelte','sdk-svelte'], ['Solid','sdk-solid'], ['Angular','sdk-angular'],
  ['Astro','sdk-astro'], ['Flutter','sdk-flutter'], ['JavaScript','sdk-core'], ['HTTP API','http-api'],
] as const;

async function example(index: number) {
  const component = components[index]!;
  const member = members[0]!;
  const demos = [
    () => `<div class="profile">${face(member.id, member.job)}<strong>${member.name}</strong></div>`,
    () => `<div class="stack">${members.map(m => face(m.id, m.job)).join('')}</div>`,
    () => `<div class="directory">${members.map(m => `<div>${face(m.id,m.job)}<div><strong>${m.name}</strong><small>${m.job}</small></div></div>`).join('')}</div>`,
  ];
  const name = component.name.split('-').map(part => part[0]!.toUpperCase() + part.slice(1)).join('');
  const prop = index ? 'members' : 'member';
  const data = index ? members : member;
  const usage = `import { ${name} } from "@/components/${component.name}"

const ${prop} = ${JSON.stringify(data, null, 2)}

export default function Example() {
  return <${name} ${prop}={${prop}} size={64} animated />
}`;
  return `<div class="split showcase" data-demo ${index ? 'hidden' : ''}>
    <div class="preview">${demos[index]!()}</div>
    <div><h3>${component.title}</h3><p>${component.description}</p>
      ${await codeBlock('npx shadcn@latest add ' + component.url, 'bash')}
      <details><summary>Usage example</summary>${await codeBlock(usage, 'tsx')}</details>
    </div>
  </div>`;
}

export async function integrationsHtml() {
  const description = 'Add Navii to your project with a component, SDK or API call.';
  return page('Integrations', description, `
    <header class="center"><h1>Integrations</h1><p>${description}</p></header>
    <section id="shadcn">
      <div class="bar"><h2>shadcn/ui</h2><a href="/r/registry.json">Registry JSON ↗</a></div>
      <p>Run the command in a React project set up with <a href="https://ui.shadcn.com/docs/installation">shadcn/ui</a>.</p>
      <div class="choices" role="group" aria-label="Choose a component">
        ${components.map((item,i) => `<button type="button" aria-pressed="${i === 0}">${item.title}</button>`).join('')}
      </div>
      ${(await Promise.all(components.map((_,i) => example(i)))).join('')}
      <p>All three components accept Navii React options such as <code>size</code>, <code>packs</code>, <code>paletteId</code>, <code>mood</code> and <code>professionParts</code>. Set <code>member.avatar</code> to override defaults for one person. A job selects Professions over other packs. A working photo always takes priority.</p>
      <details class="namespace"><summary>Set up the @navii shortcut</summary>
        <p>Add this entry to the registries in <code>components.json</code>.</p>
        ${await codeBlock(JSON.stringify({ registries: { '@navii': site + '/r/{name}.json' } }, null, 2), 'json')}
        ${await codeBlock('npx shadcn@latest add @navii/avatar', 'bash')}
      </details>
    </section>
    <section><h2>SDKs and API</h2><div class="links">
      ${libraries.map(([title, slug]) => `<a href="/docs/${slug}">${title} <span>→</span></a>`).join('')}
    </div></section>
    <section class="split figma"><div><h2>Navii for Figma</h2><p>Fill a design with avatars, then share the same faces with your developers.</p>
      <a class="pill" href="/figma">Get the Figma plugin ↗</a></div>
      <img loading="lazy" src="/logos/navii-figma-v5.png" alt="Navii’s avatar controls in Figma"></section>
    <p class="center">Building an integration? <a href="/partners">Partner with Navii →</a></p>
    <script>
      ${copyScript}
      const choices = document.querySelectorAll('.choices button');
      choices.forEach((button, i) => button.addEventListener('click', () => {
        choices.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
        document.querySelectorAll('[data-demo]').forEach((demo, j) => { demo.hidden = i !== j; });
      }));
    </script>`);
}

function page(title: 'Partners' | 'Integrations', description: string, body: string) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} — Navii</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${site}/${title.toLowerCase()}">
<link rel="icon" href="/favicon.svg">
<link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&display=swap" rel="stylesheet">
<style>
${siteTheme}
${siteNavStyles}
${siteFooterStyles}
${codeStyles}
* { box-sizing:border-box }
body { margin:0; font:16px/1.55 Inter,system-ui,sans-serif; color:var(--ink); background:var(--bg) }
main { max-width:1192px; margin:auto; padding:0 var(--gutter) }
a { color:var(--accent); text-underline-offset:4px }
a:hover { color:var(--accent-2) }
.skip:not(:focus) { position:absolute; clip-path:inset(50%) }
h1,h2,h3,p { margin:0 }
h1,h2,h3 { line-height:1.06; letter-spacing:-.035em; text-wrap:balance }
h1 { font-size:clamp(42px,7.5vw,94px) }
h2 { font-size:clamp(32px,4vw,52px) }
h3 { font-size:clamp(24px,2.6vw,32px); letter-spacing:-.028em }
em { color:var(--accent); font-style:normal }
p { margin-top:14px; color:var(--muted); text-wrap:pretty }
header p,.invite p,.figma p { font-size:clamp(17px,1.8vw,21px) }
section { margin-top:clamp(52px,7vw,92px); scroll-margin-top:94px }
.split { display:grid; grid-template-columns:1fr 1fr; gap:5%; align-items:center }
.split > * { min-width:0 }
.pitch { padding-top:clamp(42px,6vw,88px) }
.pitch p { max-width:480px; margin-top:24px }
.actions { display:flex; flex-wrap:wrap; gap:10px; margin-top:30px }
.pill,.choices button { display:inline-flex; align-items:center; justify-content:center; background:var(--accent); color:white; border:1px solid transparent; border-radius:99px; padding:0 22px; min-height:52px; font:600 16px/1.3 Inter,system-ui,sans-serif; text-decoration:none; cursor:pointer }
.pill:hover { color:white; background:var(--accent-2) }
.outline,.choices button { background:transparent; border-color:var(--line-2); color:var(--ink) }
.outline:hover,.choices button:hover { background:var(--bg-2); color:var(--ink) }
.art { position:relative; container-type:inline-size; aspect-ratio:1.42 }
.art div { position:absolute; width:38%; aspect-ratio:.87; display:grid; place-items:center; border-radius:23%; border:1.5cqw solid var(--bg); top:25%; background:#dceeff; transform:rotate(-16deg); left:1% }
.art div:nth-child(2) { left:29%; top:3%; width:42%; background:#e9dbff; z-index:1; transform:rotate(4deg) }
.art div:nth-child(3) { left:61%; transform:rotate(17deg); background:#caf8e9 }
.art img { width:100%; height:auto }
.art span { position:absolute; font:10cqw/1 system-ui; color:var(--accent); left:10%; top:0 }
.art span:nth-last-child(2) { color:#ffb11f; left:82%; top:3%; font-size:7cqw }
.art span:last-child { left:48%; top:84%; font-size:8cqw }
.ways,.links { display:grid; grid-template-columns:repeat(3,1fr); gap:24px; margin-top:32px }
.scene,.preview,.stack { display:flex; align-items:center; justify-content:center }
.scene,.preview,.invite,.figma { border-radius:28px; background:#f0ebff }
.scene { height:180px; margin-bottom:24px; font-size:24px; gap:10px }
.scene img,.scene b { width:24%; height:auto; aspect-ratio:1 }
.scene b { display:grid; place-items:center; border-radius:50%; background:white; font-size:20px }
article:nth-child(2) .scene { background:#ffefcf }
article:nth-child(3) .scene { background:#ddf5ff }
.stack { gap:0 }
.stack img { border-radius:50%; background:white; border:4px solid white }
.stack img + img { margin-left:-5% }
.invite,.center { text-align:center }
.invite,.figma { padding:clamp(26px,5vw,62px) }
.invite .pill,.figma .pill { margin-top:24px }
header.center { padding-top:clamp(36px,5vw,68px) }
#shadcn { margin:clamp(40px,5vw,66px) auto 0 }
.bar { display:flex; align-items:center; justify-content:space-between; gap:8px }
.bar a { font-size:14px; font-weight:600 }
.choices { display:flex; gap:6px; margin:24px 0 18px }
.choices button { font-size:14px; min-height:44px; padding:6px 16px }
.choices [aria-pressed=true] { color:white; background:var(--ink); border-color:var(--ink) }
.showcase { grid-template-columns:42% 1fr; align-items:start }
.showcase[hidden] { display:none }
.preview { min-height:302px; background:#efe9ff; padding:20px }
.profile { display:grid; justify-items:center; gap:10px; font-size:20px }
.profile img { width:144px; height:144px }
.directory { width:min(100%,290px); background:white; border-radius:18px; padding:4px 16px }
.directory > div { display:flex; align-items:center; gap:12px; padding:12px 0 }
.directory > div + div { border-top:1px solid var(--line) }
.directory img { width:52px; height:52px }
small { color:var(--muted); display:block }
.showcase p { margin:8px 0 16px }
.namespace { margin-top:22px; border-block:1px solid var(--line) }
.namespace [data-code-block] { margin:16px 0 }
summary { cursor:pointer; font-weight:600; color:var(--accent); padding:14px 0 }
.links { grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr)); gap:12px }
.links a { display:flex; justify-content:space-between; padding:18px; color:var(--ink); font-weight:600; text-decoration:none; border:1px solid var(--line); border-radius:16px }
.links a:hover { border-color:var(--accent) }
.links span { color:var(--accent) }
.figma { background:#dff9ef; margin-bottom:36px }
.figma img { width:100%; max-height:360px; object-fit:contain }
@media(max-width:800px) {
  .split,.ways { grid-template-columns:100%; gap:28px }
  .pitch { text-align:center }
  .pitch p,.art { margin-inline:auto }
  .actions { justify-content:center }
  .art { width:min(92%,450px) }
  .scene { margin-bottom:18px }
  .scene img,.scene b { max-width:104px }
  .preview { min-height:220px }
  .choices button { font-size:clamp(12px,3.4vw,14px); padding:6px 9px; flex:auto }
  .pill { font-size:14px; padding:0 15px; min-height:48px }
  .links { grid-template-columns:1fr 1fr }
  .links a { padding:14px 10px; font-size:14px }
  .figma { text-align:center }
}
</style></head>
<body id="top"><a class="skip" href="#main">Skip to content</a>
${siteNav()}
<main id="main">${body}</main>
${siteFooter}
</body></html>`;
}
