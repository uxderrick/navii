import { laravelTeamsHtml } from './laravelTeams.js';
import { pageMeta } from './pageMeta.js';
import { starters } from './starterGuides.js';
import { createAvatar, type AvatarOptions } from '@usenavii/core';
import { codeStyles, copyScript } from './codeBlock.js';
import { codeBlock } from './docs.js';
import { components, site } from './registry.js';
import { navAction } from './uiNav.js';
import { backLinkStyles, siteNav, siteNavStyles } from './siteNav.js';
import { siteFooter, siteFooterStyles } from './siteFooter.js';
import { siteTheme } from './siteTheme.js';

const members = [
  { id: 'ama', name: 'Ama Mensah', job: 'Designer' },
  { id: 'kofi', name: 'Kofi Owusu', job: 'Developer' },
  { id: 'ada', name: 'Ada Okafor', job: 'Photographer' },
];
function face(id: string, options: AvatarOptions) {
  const svg = createAvatar(id, { size: 240, ...options });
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
        <div class="actions"><a class="pill" href="${contact}">Get in touch</a>
        <a class="pill outline" href="/integrations">Integrations</a></div>
      </div>
      <div class="art" aria-hidden="true">
        ${['pilot','developer','teacher'].map(job => `<div>${face(job, { job })}</div>`).join('')}
        <span>✦</span><span>✦</span><span>✧</span>
      </div>
    </header>
    <section><h2>Ways to work together</h2>
      <div class="ways">
        <article><div class="scene"><b>AM</b> → ${face('ama', { job: 'designer' })}</div>
          <h3>App integrations</h3><p>Use Navii in place of initials until someone uploads a photo. The same user ID keeps their avatar consistent across screens.</p></article>
        <article><div class="scene stack">${members.map(m => face(m.id, { job: m.job })).join('')}</div>
          <h3>Starter kits</h3><p>Ship a working profile, team list or avatar group in your template. Developers can edit the source to fit their app.</p></article>
        <article><div class="scene">${['sky','indigo','violet'].map(p => face('ama', { job: 'pilot', paletteId: p })).join('')}</div>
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
  const name = component.name.split('-').map(part => part[0]!.toUpperCase() + part.slice(1)).join('');
  const prop = index ? 'members' : 'member';
  const data = index
    ? '[\n' + members.map(m => '  ' + JSON.stringify(m)).join(',\n') + '\n]'
    : JSON.stringify(member);
  const usage = `import { ${name} } from "@/components/${component.name}"

const ${prop} = ${data}

export default function Example() {
  return <${name} ${prop}={${prop}} size={64} animated />
}`;
  return `<div data-demo ${index ? 'hidden' : ''}>
    ${await codeBlock('npx shadcn@latest add ' + component.url, 'bash')}
    <h3>Usage example</h3>
    ${await codeBlock(usage, 'tsx')}
    ${index ? '<p>When upgrading, update <code>navii-avatar.tsx</code> alongside this component.</p>' : ''}
  </div>`;
}

const partnerLink = '<p class="center">Building an integration? <a href="/partners">Partner with Navii →</a></p>';

type Demo = 'lovable-v0' | 'filament' | 'framer' | 'shadcn' | 'makerkit' | keyof typeof starters;

function playground(name: Demo, title: string, description: string, hasGuide = true) {
  const office = (id: string) => face(id, { packs: ['office-bright'] });
  const job = (role: string) => face(role, { job: role });
  const cast = {
    'lovable-v0': () => ['chef', 'astronaut', 'musician', 'artist'].map(job),
    shadcn: () => ['pilot','chef','developer','teacher'].map(job),
    'framer': () => ['artist', 'designer', 'photographer', 'chef'].map(job),
    makerkit: () => [office('ama'), job('chef'), job('developer'), office('teacher')],
    nextjs: () => [office('41'), job('designer'), job('developer'), office('82')],
    'better-auth': () => [office('avery'), job('designer'), job('pilot'), office('sam')],
    'nuxt-ui': () => [office('m_842'), job('chef'), job('developer'), office('m_901')],
    'filament': () => ['developer', 'teacher', 'pilot', 'nurse'].map(job),
    laravel: () => [office('41'), job('pilot'), job('photographer'), office('82')],
    clerk: () => [office('user_ama'), job('teacher'), job('designer'), office('user_alex')],
    appwrite: () => [office('member_41'), job('artist'), job('developer'), office('member_82')],
    supabase: () => [office('bea'), job('photographer'), job('pilot'), office('eli')],
  }[name]();
  return `
    <header class="demo-hero">
      <div class="cast" aria-hidden="true">${cast.join('')}</div>
      <h1>${title}</h1>
      <p>${description}</p>
    </header>
    <div id="playground"><p class="center">The interactive demo needs JavaScript.${hasGuide ? ' <a href="#install">View installation instructions</a>' : ''}</p></div>
    <script defer src="/playgrounds/${name}.js"></script>`;
}

export async function starterHtml(name: keyof typeof starters, kit?: string) {
  const guide = starters[name];
  const sdk = name === 'nuxt-ui' ? 'vue' : 'react';
  return page(guide.title, guide.description, `
    ${playground(name, guide.hero, guide.description)}
    <p class="center">Independent example for <a href="https://github.com/${guide.repo}">${guide.title}</a>. No official affiliation.</p>
    ${name === 'laravel' ? await laravelTeamsHtml(kit) : ''}
    <section id="${name === 'laravel' ? 'profile' : 'install'}" class="guide">
      <h2>${name === 'laravel' ? 'React account menu' : 'Add Navii to your app'}</h2>
      ${await codeBlock(`npm install @usenavii/${sdk}`, 'bash')}
      <h3>Keep the uploaded photo</h3>
      <p>${guide.intro}</p>
      ${await codeBlock(guide.usage, sdk === 'vue' ? 'vue' : 'tsx')}
      <p>${guide.detail}</p>
      <p><a href="/docs/sdk-${sdk}">${sdk === 'vue' ? 'Vue' : 'React'} options →</a></p>
    </section>
    ${partnerLink}
    <script>${copyScript}</script>`, name);
}

export async function makerkitHtml() {
  const description = 'Give each account a mascot until a profile photo loads.';
  const usage = `import { Navii } from "@usenavii/react"
import { Avatar, AvatarImage, AvatarFallback } from "@kit/ui/avatar"

type Account = {
  id?: string
  name: string
  picture_url?: string | null
}

export function AccountAvatar({ account }: { account: Account }) {
  return (
    <Avatar>
      <AvatarImage src={account.picture_url || undefined} alt={account.name} />
      <AvatarFallback>
        {account.id
          ? <Navii seed={account.id} packs={["office-bright"]} alt={account.name} size={32} as="img" />
          : account.name.slice(0, 1)}
      </AvatarFallback>
    </Avatar>
  )
}`;
  return page('Makerkit', description, `
    ${playground('makerkit', 'Makerkit, meet <em>Navii.</em>', description)}
    <p class="center">Independent example for <a href="https://github.com/makerkit/nextjs-saas-starter-kit-lite">Makerkit Lite</a>. No official affiliation.</p>
    <section id="install" class="guide">
      <h2>Add Navii to your account menu</h2>
      <p>Install the React package in the starter’s shared UI package.</p>
      ${await codeBlock('pnpm --filter @kit/ui add @usenavii/react', 'bash')}
      <h3>Keep the uploaded photo</h3>
      <p>In <code>profile-avatar.tsx</code>, keep the existing image and replace the initials inside the fallback. This example shows the complete pattern.</p>
      ${await codeBlock(usage, 'tsx')}
      <h3>Keep the same face after a rename</h3>
      <p>Pass the account ID from the dropdown to the avatar. A display name can change. The ID stays the same. Without an ID, the initial still works.</p>
      <p>The React SDK creates the avatar locally. Your existing photo storage and upload flow stay in place.</p>
      <p><a href="/docs/sdk-react">React options →</a></p>
    </section>
    ${partnerLink}
    <script>${copyScript}</script>`, 'makerkit');
}

export async function shadcnHtml() {
  const description = 'Customize one avatar, a group and a team directory together.';
  return page('shadcn/ui', description, `
    ${playground('shadcn', 'Navii for <em>shadcn/ui</em>', description)}
    <section id="install" class="guide">
      <h2>Install a component</h2>
      <p>Choose a component and run the command in your <a href="https://ui.shadcn.com/docs/installation">shadcn/ui project</a>.</p>
      <div class="choices" role="group" aria-label="Choose a component">
        ${components.map((item,i) => `<button type="button" aria-pressed="${i === 0}">${item.title}</button>`).join('')}
      </div>
      ${(await Promise.all(components.map((_,i) => example(i)))).join('')}
      <p>Use <code>member.avatar</code> to set <a href="/docs/sdk-react">React options</a> for one person. A job selects the Professions pack.</p>
    </section>
    <section class="guide namespace">
      <h2>Install with @navii</h2>
      <p>For shorter commands, add Navii to the registries in <code>components.json</code>.</p>
      ${await codeBlock(JSON.stringify({ registries: { '@navii': site + '/r/{name}.json' } }, null, 2), 'json')}
      <p>You can now install Avatar by name.</p>
      ${await codeBlock('npx shadcn@latest add @navii/avatar', 'bash')}
      <p><a href="/r/registry.json">View the registry JSON ↗</a></p>
    </section>
    ${partnerLink}
    <script>
      ${copyScript}
      const choices = document.querySelectorAll('.choices button');
      choices.forEach((button, i) => button.addEventListener('click', () => {
        choices.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
        document.querySelectorAll('[data-demo]').forEach((demo, j) => { demo.hidden = i !== j; });
      }));
    </script>`, 'shadcn');
}

function cardArt(logo: string, cast: [string, string, string, string]) {
  const sparkle = '<svg viewBox="0 0 48 48"><path d="M24 0Q26 21 48 24Q26 26 24 48Q21 26 0 24Q21 21 24 0" fill="currentColor"/></svg>';
  const friends = cast.map((id, index) => {
    const office = ['ama', 'teacher', '41', 'james'].includes(id);
    const options: AvatarOptions = office ? { packs: ['office-bright'] } : id === 'aria' ? {} : { job: id };
    const svg = createAvatar(id, { ...options, size: 280, background: 'none' })
      .replace('0 0 100 100', office ? '1 1 98 98' : '-8 -8 116 116');
    return `<img class="friend pos-${index}${office ? ' office' : ''}" alt="" src="data:image/svg+xml,${encodeURIComponent(svg)}">`;
  });
  return `<div class="cover" aria-hidden="true"><img class="mark" alt="" src="/logos/${logo}">
    ${friends.join('')}${sparkle.repeat(3)}</div>`;
}

export function framerHtml() {
  const description = 'Edit a team section and copy it into Framer.';
  return page('Framer', description, `
    ${playground('framer', 'Navii for <em>Framer</em>', description, false)}
    <p class="center">${navAction('back','/integrations#framer','All integrations')}</p>
  `, 'framer');
}

export function filamentHtml() {
  const description = 'Keep saved photos and give everyone else a mascot in Filament 5.';
  return page('Filament', description, `
    ${playground('filament', 'Navii for <em>Filament</em>', description, false)}
    <p class="center">${navAction('back','/integrations#filament','All integrations')}</p>
  `, 'filament');
}

export function reviewerPickerHtml() {
  const description = 'Choose reviewers and use your selection to start an app.';
  return page('Lovable and v0', description, `
    ${playground('lovable-v0', 'Navii for <em>Lovable and v0</em>', description, false)}
    <p class="center">${navAction('back','/integrations#lovable-v0','All integrations')}</p>
  `, 'lovable-v0');
}

export function integrationsHtml() {
  const description = 'Try Navii in your stack, then copy the code into your project.';
  return page('Integrations', description, `
    <header class="center"><h1>Integrations</h1><p>${description}</p></header>
    <section class="catalog split" aria-label="Featured integrations">
      <a id="shadcn" href="/shadcn">
        ${cardArt('shadcn.png', ['artist', 'designer', 'musician', 'aria'])}
        <h2>shadcn/ui</h2>
        <p>Customize an avatar, a group and a team directory.</p>
      </a>
      <a id="lovable-v0" href="/lovable-v0">
        ${cardArt('lovable-v0.svg', ['chef', 'astronaut', 'musician', 'artist'])}
        <h2>Lovable and v0</h2>
        <p>Choose reviewers and use your selection to start an app.</p>
      </a>
      <a id="makerkit" href="/makerkit">
        ${cardArt('makerkit.png', ['ama', 'chef', 'customer-support', 'teacher'])}
        <h2>MakerKit</h2>
        <p>Try a photo fallback in an independent starter example.</p>
      </a>
      <a id="framer" href="/framer">
        ${cardArt('framer.svg', ['artist', 'designer', 'photographer', 'chef'])}
        <h2>Framer</h2>
        <p>Edit a team section and copy it into Framer.</p>
      </a>
      <a id="nextjs" href="/nextjs">
        ${cardArt('nextjs.svg', ['41', 'developer', 'civil-engineer', 'james'])}
        <h2>Next.js SaaS Starter</h2>
        <p>Try two accounts with the same initial in a dashboard menu.</p>
      </a>
      <a id="supabase" href="/supabase">
        ${cardArt('supabase.svg', ['astronaut', 'photographer', 'pilot', 'data-analyst'])}
        <h2>Supabase</h2>
        <p>Test profile photos, failed uploads and missing files.</p>
      </a>
      <a id="better-auth" href="/better-auth">
        ${cardArt('better-auth.svg', ['teacher', 'photographer', 'artist', 'james'])}
        <h2>Better Auth UI</h2>
        <p>Replace a profile photo and see your account menu update.</p>
      </a>
      <a id="nuxt-ui" href="/nuxt-ui">
        ${cardArt('nuxt-ui.svg', ['41', 'chef', 'developer', 'ama'])}
        <h2>Nuxt UI</h2>
        <p>Give each teammate a familiar face when a photo fails.</p>
      </a>
      <a id="laravel" href="/laravel">
        ${cardArt('laravel.svg', ['ama', 'pilot', 'designer', 'james'])}
        <h2>Laravel</h2>
        <p>Give team members a portrait in React, Vue or Svelte.</p>
      </a>
      <a id="filament" href="/filament">
        ${cardArt('filament.svg', ['developer', 'teacher', 'pilot', 'nurse'])}
        <h2>Filament</h2>
        <p>Keep saved photos and give everyone else a mascot in Filament 5.</p>
      </a>
      <a id="clerk" href="/clerk">
        ${cardArt('clerk.svg', ['teacher', 'artist', 'photographer', '41'])}
        <h2>Clerk</h2>
        <p>Keep uploaded and social photos while replacing generated defaults.</p>
      </a>
      <a id="appwrite" href="/appwrite">
        ${cardArt('appwrite.svg', ['41', 'developer', 'pilot', 'ama'])}
        <h2>Appwrite</h2>
        <p>Show a familiar face when a Storage photo is missing or private.</p>
      </a>
    </section>
    <section><h2>SDKs and API</h2><div class="links">
      ${libraries.map(([title, slug]) => `<a href="/docs/${slug}">${title} <span>→</span></a>`).join('')}
    </div></section>
    <section class="split figma"><div><h2>Navii for Figma</h2><p>Fill a design with avatars, then share the same faces with your developers.</p>
      <a class="pill" href="/figma">Get the Figma plugin</a></div>
      <img loading="lazy" src="/logos/navii-figma-v5.png" alt="Navii’s avatar controls in Figma"></section>
    ${partnerLink}`);
}

function page(title: string, description: string, body: string, demo?: Demo) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${pageMeta('/' + (demo ?? title.toLowerCase()), demo ? 'Avatar integration for ' + title : 'Avatar API ' + title, description)}
<link rel="icon" href="/favicon.svg">
<link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&display=swap" rel="stylesheet">
<style>
${siteTheme}
${siteNavStyles}
${backLinkStyles}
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
h1 { font-size:clamp(36px,6vw,68px); font-weight:600 }
h2 { font-size:clamp(26px,3vw,36px); font-weight:600 }
h3 { font-size:20px; font-weight:500; letter-spacing:-.028em }
em { color:var(--accent); font-style:normal }
p { margin-top:14px; color:var(--muted); text-wrap:pretty }
header p,.invite p,.figma p { font-size:var(--page-intro) }
main > section { margin-top:clamp(52px,7vw,92px); scroll-margin-top:94px }
.split { display:grid; grid-template-columns:1fr 1fr; gap:5%; align-items:center }
.split > * { min-width:0 }
.pitch { padding-top:var(--page-space) }
.pitch p { max-width:480px; margin-top:24px }
.actions { display:flex; flex-wrap:wrap; gap:10px; margin-top:30px }
.pill,.choices button { display:inline-flex; align-items:center; justify-content:center; background:var(--ink); color:white; border:1px solid transparent; border-radius:99px; padding:0 20px; min-height:44px; font:500 15px/1.3 Inter,system-ui,sans-serif; text-decoration:none; cursor:pointer }
.pill:hover { color:white; background:var(--accent-2) }
.outline,.choices button { background:white; border-color:var(--line-2); color:var(--ink) }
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
.scene,.stack { display:flex; align-items:center; justify-content:center }
.scene,.invite,.figma { border-radius:28px; background:#f0ebff }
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
header.center { padding-top:var(--page-space) }
header.center:has(+ .catalog) h1 { font-size:var(--page-title); letter-spacing:-.045em }
main > .catalog { margin-top:34px; align-items:start; gap:34px 24px }
.catalog a { color:var(--ink); text-decoration:none; scroll-margin-top:90px }
.catalog a:is(:hover,:focus-visible) h2 { color:var(--accent) }
.catalog h2 { margin-top:17px; font-size:20px; font-weight:500; line-height:1.3; letter-spacing:-.035em }
.catalog p { margin-top:6px; font-size:16px }
.catalog .cover { container-type:inline-size; aspect-ratio:2.12; position:relative; border-radius:clamp(21px,3vw,28px); background:#eee8ff }
#makerkit .cover { background:#fff0cf }
#nextjs .cover { background:#eeeff3 }
#supabase .cover { background:#d9f8eb }
#framer .cover { background:#e3efff }
#framer .cover .mark { width:18%; border-radius:0 }
#filament .cover { background:#fff0d5 }
#filament .cover .mark { width:32%; border-radius:0 }
#lovable-v0 .cover { background:#ffe6ef }
#lovable-v0 .cover .mark { width:31%; border-radius:0 }
.cover img,.cover svg { position:absolute; display:block }
.cover .mark { width:22%; height:auto; inset:50% auto auto 50%; transform:translate(-50%,-50%); border-radius:5cqw }
#nextjs .mark { width:23%; border-radius:50% }
#laravel .cover { background:#ffe8df }
#appwrite .cover { background:#ffe3ee }
#laravel .mark, #clerk .mark, #appwrite .mark { border-radius:0 }
#clerk .mark { width:18% }
#appwrite .mark { width:28% }
#supabase .mark { width:21%; border-radius:0 }
.cover .friend { aspect-ratio:1; transform:translate(-50%,-50%) rotate(var(--r)) }
.cover .pos-0 { width:22%; left:13%; top:33%; --r:-14deg }
.cover .pos-1 { width:25%; left:25%; top:67%; --r:10deg }
.cover .pos-2 { width:25%; left:75%; top:67%; --r:-10deg }
.cover .pos-3 { width:22%; left:87%; top:33%; --r:14deg }
.cover .office { border-radius:50%; width:16% }
.cover svg { width:4.7%; left:28%; top:19%; color:#ffae20; transform:rotate(-10deg) }
.cover svg+svg { width:3.5%; top:25%; left:68%; color:#fa8068 }
.cover svg:last-child { width:2.6%; left:57%; top:83%; color:#9661e6 }
@media (hover:hover) and (prefers-reduced-motion:no-preference) {
  .cover .friend { transition:transform .32s cubic-bezier(.2,.7,.3,1) }
  .catalog a:hover .friend { transform:translate(calc(-50% + 1.2cqw),-54%) rotate(-4deg) }
  .catalog a:hover :is(.pos-2,.pos-3) { transform:translate(calc(-50% - 1.2cqw),-54%) rotate(4deg) }
}
.demo-hero { position:relative; text-align:center; padding:clamp(30px,5vw,64px) 0 40px }
.demo-hero h1 { font-size:var(--page-title); letter-spacing:-.045em }
.demo-hero em { overflow-wrap:anywhere; position:relative }
.demo-hero em::after { content:""; position:absolute; left:2%; top:98%; width:96%; height:.12em; border-top:.06em solid #ffc944; border-radius:50%; transform:rotate(-1deg) }
.demo-hero p { max-width:58%; margin:24px auto 0; text-wrap:balance }
.cast { position:absolute; inset:0; display:flex; align-items:center; pointer-events:none }
.cast img { width:min(10vw,118px); height:auto; transform:rotate(-14deg) }
.cast img:nth-child(2) { margin-left:-3%; transform:translateY(18%) rotate(9deg) }
.cast img:nth-child(3) { margin-left:auto; transform:translateY(18%) rotate(-8deg); z-index:1 }
.cast img:last-child { margin-left:-3%; transform:rotate(13deg) }
#playground { --surface:white; --sun:#ffc944 }
:where(#playground) :is(button,input,select) { font:inherit; color:inherit }
#playground button,#playground select { cursor:pointer }
#playground :focus-visible { outline:3px solid var(--accent); outline-offset:3px }
#playground p { margin:0 }
#playground .bar { justify-content:flex-start }
.guide { overflow-wrap:anywhere; max-width:800px; margin-inline:auto }
.guide:has(.choices) h2,.namespace h2 { font-size:clamp(28px,4vw,40px) }
.guide h3 { margin-top:36px }
.guide [data-demo] h3 { margin-top:32px; font-size:clamp(21px,3vw,26px) }
.guide [data-code-block] { margin-top:18px }
main > section + p.center { margin-top:48px }
@media(max-width:760px) {
  .cast { position:static; justify-content:center; margin-bottom:20px }
  .cast img:nth-child(n) { width:min(19vw,82px); margin:0 -3px }
  .demo-hero h1 { font-size:clamp(28px,8.6vw,42px) }
  .demo-hero p { max-width:96%; font-size:16px }
}
@media(prefers-reduced-motion:reduce) {
  #playground * { animation:none !important; transition:none !important }
}
.choices { display:flex; gap:6px; margin:24px 0 18px }
.choices button,.choices a.pill { font-size:13px; min-height:var(--group-height); padding:4px 11px }
.choices [aria-pressed=true],.choices a[aria-current=page] { color:white; background:var(--ink); border-color:var(--ink) }
small { color:var(--muted); display:block }
main > .namespace { margin-top:48px; border-top:1px solid var(--line); padding-top:40px }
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
  .choices button,.choices a.pill { font-size:clamp(12px,3.4vw,13px); padding:4px; flex:auto }
  .pill { font-size:14px; padding:0 15px; min-height:48px }
  .links { grid-template-columns:1fr 1fr }
  .links a { padding:14px 10px; font-size:14px }
  .figma { text-align:center }
}
</style>
${demo ? `<link rel="stylesheet" href="/playgrounds/${demo}.css">` : ''}
</head>
<body id="top"><a class="skip" href="#main">Skip to content</a>
${siteNav()}
<main id="main">${body}</main>
${siteFooter}
</body></html>`;
}
