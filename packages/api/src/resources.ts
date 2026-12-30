import { resourceAnalytics } from './resourceAnalytics.js';
import { site } from './registry.js';
import { siteFooter, siteFooterStyles } from './siteFooter.js';
import { siteNav, siteNavStyles } from './siteNav.js';
import { siteTheme } from './siteTheme.js';

const kits = [
  {
    title: 'Avatar Components',
    category: 'components',
    cover: 'avatar-components.png',
    url: 'https://www.figma.com/community/file/1719911706263707620/navii-avatar-components',
    example: 'Swap mascots, photos and initials in six sizes. Add status badges and avatar stacks.',
    keywords: 'component library auto layout presence indicators profiles groups light dark ui',
  },
  {
    title: 'People Components',
    category: 'components',
    cover: 'people-components.png',
    url: 'https://www.figma.com/community/file/1720019647368250510/navii-people-components',
    example: 'Build a people picker, assign tasks and invite teammates with 18 light and dark variants.',
    keywords: 'component library auto layout profile cards account menu member rows assignee invitation field team settings',
  },
  {
    title: 'Collaboration Components',
    category: 'components',
    cover: 'collaboration-components.png',
    url: 'https://www.figma.com/community/file/1720032207991892140/navii-collaboration-components',
    example: 'Design comment threads, mentions and notifications with 18 editable variants.',
    keywords: 'boardui component library reactions replies activity feed inbox auto layout',
  },
  {
    title: 'Team & User Management',
    category: 'templates',
    cover: 'team-user-management.png',
    url: 'https://www.figma.com/community/file/1720032523506036911/navii-team-user-management',
    example: 'Invite teammates, manage roles and review permissions across six screens.',
    keywords: 'boardui dashboard template members access invitations settings deactivated',
  },
  {
    title: 'Project Management',
    category: 'templates',
    cover: 'project-management.png',
    url: 'https://www.figma.com/community/file/1720032686426302640/navii-project-management',
    example: 'Track a launch from Kanban board to task details and comments in five screens.',
    keywords: 'boardui dashboard template project management checklist assignees activity timeline list',
  },
  {
    title: 'People Kit',
    cover: 'people.png',
    url: 'https://www.figma.com/community/file/1719825594195339087/navii-people-kit-50-profession-avatars',
    example: 'Build a team directory with 50 profession avatars, from developers to chefs.',
    keywords: 'work colleagues staff employees jobs teams workplace professions',
  },
  {
    title: 'Healthcare Avatar Kit',
    cover: 'healthcare.png',
    url: 'https://www.figma.com/community/file/1719832059313671009/navii-healthcare-avatar-kit',
    example: 'Use 24 staff and patient avatars in a clinic directory, appointment card or chat.',
    keywords: 'health care medical hospital doctors nurses dentists pharmacy pharmacists patients appointments surgeons scientists veterinarians',
  },
  {
    title: 'Education Avatar Kit',
    cover: 'education.png',
    url: 'https://www.figma.com/community/file/1719841311796624254/navii-education-avatar-kit',
    example: 'Add 24 school avatars to a class roster, student profile or learning dashboard.',
    keywords: 'classroom teachers students staff lessons attendance assignments feedback sports music art science',
  },
  {
    title: 'Fintech Avatar Kit',
    cover: 'fintech.png',
    url: 'https://www.figma.com/community/file/1719852883953439643/navii-fintech-avatar-kit',
    example: 'Use 24 editable avatars in a payments dashboard, transfer review or receipt.',
    keywords: 'finance banking bankers accountants data security analysts customer support cashiers photographers chefs money transfers receipts transactions',
  },
  {
    title: 'E-commerce Avatar Kit',
    cover: 'ecommerce.png',
    url: 'https://www.figma.com/community/file/1719871824688598968/navii-e-commerce-avatar-kit',
    example: 'Track orders and deliveries with 24 avatars for sellers, riders and support staff.',
    keywords: 'ecommerce shopping marketplace retail shop courier customers merchants shipping delivery rider cashier tailor photographer customer support chef farmer accountant',
  },
  {
    title: 'Tech & Startups Avatar Kit',
    cover: 'tech.png',
    url: 'https://www.figma.com/community/file/1719872242799717305/navii-tech-startups-avatar-kit',
    example: 'Use 24 team avatars on a sprint board, task page or code review.',
    keywords: 'technology software engineering startup product management development project tasks developer designer it technician data analyst product manager cybersecurity analyst customer support content creator',
  },
  {
    title: 'Creatives & Freelancers Avatar Kit',
    cover: 'creatives.png',
    url: 'https://www.figma.com/community/file/1719872378511172538/navii-creatives-freelancers-avatar-kit',
    example: 'Showcase 24 creative avatars in a portfolio, project brief or booking.',
    keywords: 'freelance creatives photography music illustration creators design projects bookings photographer designer artist filmmaker musician dj writer content creator',
  },
  {
    title: 'Home Services Avatar Kit',
    cover: 'home-services.png',
    url: 'https://www.figma.com/community/file/1719872525856896955/navii-home-services-avatar-kit',
    example: 'Find a local professional and book a visit with 24 home service avatars.',
    keywords: 'repairs trades contractors maintenance appointments handyman installation plumber electrician carpenter mechanic construction worker architect civil engineer customer support',
  },
  {
    title: 'Real Estate Avatar Kit',
    cover: 'real-estate.png',
    url: 'https://www.figma.com/community/file/1719872663300172732/navii-real-estate-avatar-kit',
    example: 'Use 24 avatars in property listings, agent profiles and viewing requests.',
    keywords: 'realty housing rentals apartments homes rent mortgage property agents real estate agent architect civil engineer photographer lawyer banker construction worker accountant',
  },
  {
    title: 'Travel & Transport Avatar Kit',
    cover: 'travel.png',
    url: 'https://www.figma.com/community/file/1719872925104249790/navii-travel-transport-avatar-kit',
    example: 'Add 24 avatars to flight schedules, trip details and boarding passes.',
    keywords: 'transportation aviation airline airport crew pilots passengers trips tourism pilot flight attendant mechanic delivery rider customer support photographer journalist writer',
  },
] as const;

const filters = ['All', 'Tools', 'Components', 'Figma', 'Templates'];
const directoryCover = 'team-directory.png';
export const resourceCovers = new Set([...kits.map(kit => kit.cover), directoryCover]);

const description = 'Free tools, components, Figma kits and templates for Navii avatars.';

export function resourcesHtml() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Resources — Navii</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${site}/resources">
<meta property="og:title" content="Navii Resources">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${site}/resources/people.png">
<link rel="icon" href="/favicon.svg">
<link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&display=swap" rel="stylesheet">
<style>
${siteTheme}
${siteNavStyles}
${siteFooterStyles}
* { box-sizing:border-box }
body { margin:0; font:16px/1.55 Inter,system-ui,sans-serif; color:var(--ink); background:var(--bg) }
main { max-width:1192px; margin:auto; padding:0 var(--gutter) }
a { color:var(--accent); text-underline-offset:4px }
.skip:not(:focus),.sr { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%) }
header { text-align:center; padding-top:clamp(36px,5vw,68px) }
h1,h2,p { margin:0 }
h1 { font-size:clamp(43px,6vw,64px); letter-spacing:-.062em; line-height:1.06 }
p { color:var(--muted); text-wrap:pretty }
header p { margin:14px auto 24px; font-size:clamp(17px,1.8vw,21px) }
search { position:relative; max-width:450px; margin:auto }
search svg { position:absolute; top:15px; left:18px; color:var(--muted); pointer-events:none }
input { font:inherit; background:white; color:inherit; width:100%; border:1px solid var(--line-2); border-radius:32px; padding:11px 18px 11px 48px }
input::placeholder { color:var(--muted-2) }
main :focus-visible { outline:3px solid var(--accent); outline-offset:4px }
.filters:not([hidden]) { display:flex; justify-content:safe center; gap:6px; overflow-x:auto; scrollbar-width:none; mask-image:linear-gradient(to right,transparent,#000 15px,#000 calc(100% - 15px),transparent); padding:8px var(--gutter); margin:18px calc(-1 * var(--gutter)) 0 }
.filters a { display:flex; align-items:center; gap:8px; min-height:44px; padding:0 15px; font-size:15px; font-weight:550; text-decoration:none; color:var(--muted); border-radius:24px }
.filters span { font-size:12px; font-variant-numeric:tabular-nums; min-width:21px; padding:1px 6px; border-radius:12px; background:var(--bg-3); color:var(--muted) }
.filters a:hover { background:var(--bg-2); color:var(--ink) }
.filters a[aria-current] { color:white; background:var(--ink) }
.filters a[aria-current] span { color:white; background:#ffffff30 }
.kits { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:36px 24px; margin-top:26px }
.kit { display:flex; flex-direction:column; border-radius:18px; text-decoration:none; color:inherit }
.kit[hidden] { display:none }
.kit img { width:100%; height:auto; border-radius:18px }
.sample { container-type:inline-size; display:grid; grid-template-columns:repeat(4,1fr); align-content:center; gap:3%; padding:0 5%; aspect-ratio:16/9; background:#d6f5e9; border-radius:18px }
.picker-cover { container-type:inline-size; aspect-ratio:16/9; display:grid; place-items:center; background:#e8e2ff; border-radius:18px }
.picker-list { width:76%; background:white; color:#211e29; border-radius:4cqw; padding:2cqw; box-shadow:0 2cqw 4cqw #33188010; font-size:4cqw; font-weight:500 }
.picker-list div { display:flex; align-items:center; gap:3cqw; padding:1.5cqw 2cqw; border-radius:2.5cqw }
.picker-list div:first-child { background:#f1edff }
.picker-list div:first-child::after { content:'✓'; margin-left:auto; color:#683be1 }
.kit .picker-list img { width:10cqw; border-radius:50% }
.sample img { background:#fffefb; border-radius:5cqw }
.kit h2 { margin:18px 0 7px; font-size:clamp(22px,2vw,27px); letter-spacing:-.045em; line-height:1.2 }
.kit span { margin-top:auto; padding-top:14px; padding-bottom:9px; color:var(--accent); font-weight:600 }
.kit:is(:hover,:focus-visible) span { text-decoration:underline }
.template { position:relative }
.template img { aspect-ratio:16/9; object-fit:contain; background:white; border:1px solid var(--line) }
.template-links { display:flex; flex-wrap:wrap; gap:0 22px; margin-top:auto; padding-top:5px }
.template-links a { display:inline-flex; align-items:center; gap:4px; min-height:44px; font-weight:600; text-decoration:none }
.template-links a:first-child::after { content:""; position:absolute; inset:0; border-radius:18px }
.template-links a:last-child { position:relative }
.template-links a:is(:hover,:focus-visible) { text-decoration:underline }
#empty { text-align:center; padding:26px 0 }
#empty button { font:inherit; color:var(--accent); background:none; border:0; min-height:44px; cursor:pointer; text-decoration:underline }
.credit { margin-top:42px; padding-top:22px; border-top:1px solid var(--line); font-size:15px }
@media(max-width:940px) { .kits { grid-template-columns:repeat(2,minmax(0,1fr)) } }
@media(max-width:640px) { .filters a { padding:0 12px; gap:6px; font-size:14px } .kits { grid-template-columns:1fr; margin-top:18px } }
</style>
</head>
<body id="top">
<a class="skip" href="#main">Skip to content</a>
${siteNav()}
<main id="main">
  <header>
    <h1>Resources</h1>
    <p>${description}</p>
    <search hidden>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
      <input type="search" aria-label="Search resources" placeholder="Search resources">
    </search>
    <nav class="filters" aria-label="Resource categories" hidden>
      ${filters.map(label => {
        const type = label.toLowerCase();
        return `<a href="/resources${type === 'all' ? '' : '?type=' + type}" data-type="${type}">${label} <span></span></a>`;
      }).join('')}
    </nav>
  </header>
  <p class="sr" role="status"></p>
  <section class="kits" aria-label="Tools, templates and Figma kits">
    <a class="kit" href="/tools/mock-users" data-resource="mock-users" data-types="tools" data-keywords="mock data generator tools json csv react jsx seed sample names fake user profiles">
      <div class="sample" aria-hidden="true">${['pilot','developer','doctor','chef','designer','teacher','photographer','student'].map(job =>
        `<img width="128" height="128" alt="" src="/avatar/sample-${job}?job=${job}&amp;size=128&amp;fit=mascot">`).join('')}</div>
      <h2>Mock User Generator</h2>
      <p>Create fictional users with matching avatars and export them as JSON, CSV or React.</p>
      <span>Open generator <b aria-hidden="true">→</b></span>
    </a>
    <a class="kit" href="/components/people-picker" data-resource="people-picker" data-types="components" data-keywords="react component combobox multi-select dropdown assignee mentions permissions roles team shadcn code">
      <div class="picker-cover" aria-hidden="true"><div class="picker-list">
        ${[['Ama Mensah','designer'],['Alex Kim','developer'],['Mina Park','artist']].map(([name,job]) =>
          `<div><img width="128" height="128" alt="" src="/avatar/sample-${job}?job=${job}&amp;size=128&amp;fit=mascot">${name}</div>`).join('')}
      </div></div>
      <h2>People Picker</h2>
      <p>Search and select teammates in five examples, then copy the React component.</p>
      <span>Try picker <b aria-hidden="true">→</b></span>
    </a>
    ${kits.map(kit => `<a class="kit" href="${kit.url}" data-resource="${kit.cover.slice(0, -4)}" data-types="figma${'category' in kit ? ' ' + kit.category : ''}" data-keywords="${kit.keywords} svg editable kits">
      <img src="/resources/${kit.cover}" alt="" width="1920" height="1080">
      <h2>${kit.title}</h2>
      <p>${kit.example}</p>
      <span>Open in Figma <b aria-hidden="true">↗</b></span>
    </a>`).join('')}
    <article class="kit template" data-types="templates" data-keywords="nextjs starter vercel supabase react source code fern studio profiles employees staff">
      <img src="/resources/${directoryCover}" alt="" width="1440" height="920">
      <h2>Team Directory Template</h2>
      <p>Build a searchable Next.js directory with team filters, profile photos and fallback avatars.</p>
      <div class="template-links">
        <a href="https://navii-team-directory.vercel.app/" data-resource="directory-demo">Live demo <b aria-hidden="true">↗</b></a>
        <a href="https://github.com/uxderrick/navii-team-directory" data-resource="directory-source">View on GitHub <b aria-hidden="true">↗</b></a>
      </div>
    </article>
  </section>
  <div id="empty" hidden><p>No matching resources.</p><button type="button">Clear search</button></div>
  <p class="credit">Figma kits by <a href="https://www.figma.com/@uxderrick">Derrick Tsorme</a> under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Credit the creator and link to the kit and license. Note any changes.</p>
</main>
${siteFooter}
${resourceAnalytics}
<script>
  const search = document.querySelector('main search');
  const input = search.querySelector('input');
  const empty = document.querySelector('#empty');
  const statusText = document.querySelector('main [role="status"]');
  const filters = document.querySelector('.filters');
  const links = [...filters.querySelectorAll('a')];
  const cards = [...document.querySelectorAll('.kit')].map(card => ({
    card,
    types: ['all', ...card.dataset.types.split(' ')],
    text: (card.textContent + ' ' + card.dataset.keywords + ' free avatars navii').toLowerCase(),
  }));
  function filterResources() {
    const terms = input.value.trim().toLowerCase().split(/\\s+/);
    const type = new URLSearchParams(location.search).get('type');
    const active = links.find(link => link.dataset.type === type) || links[0];
    const counts = new Map();
    for (const { card, types, text } of cards) {
      const matches = terms.every(term => text.includes(term));
      card.hidden = !matches || !types.includes(active.dataset.type);
      if (matches) {
        for (const key of types) counts.set(key, (counts.get(key) || 0) + 1);
      }
    }
    for (const link of links) {
      link.querySelector('span').textContent = counts.get(link.dataset.type) || 0;
      if (link === active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    const count = counts.get(active.dataset.type) || 0;
    empty.hidden = count > 0;
    statusText.textContent = count === 1 ? '1 resource' : count + ' resources';
  }
  function showCategory() {
    filterResources();
    const active = filters.querySelector('[aria-current]');
    const left = active.offsetLeft - filters.offsetLeft;
    const right = left + active.offsetWidth;
    if (left < filters.scrollLeft + 16) filters.scrollLeft = left - 16;
    else if (right > filters.scrollLeft + filters.clientWidth - 16) filters.scrollLeft = right - filters.clientWidth + 16;
  }
  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.hasAttribute('aria-current')) return;
      history.pushState(null, '', link.href);
      showCategory();
    });
  }
  search.hidden = filters.hidden = false;
  showCategory();
  window.addEventListener('popstate', showCategory);
  window.addEventListener('resize', showCategory);
  input.addEventListener('input', filterResources);
  empty.querySelector('button').addEventListener('click', () => {
    input.value = '';
    filterResources();
    input.focus();
  });
  window.addEventListener('pageshow', showCategory);
</script>
</body></html>`;
}
