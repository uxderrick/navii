import { uiLogo } from './uiLogo.js';
import { navAction } from './uiNav.js';
const people = {
  ama: ['Designer', '#f9dafd'],
  alex: ['Developer', '#e3d4ff'],
  mina: ['Artist', '#e4f8be'],
  sam: ['Teacher', '#ffdcbe'],
  leo: ['Customer support', '#d6f3ff'],
} as const;

function portrait(id: keyof typeof people) {
  const [job, background] = people[id];
  return `<img alt="" width="160" height="160" style="background:${background}"
    src="/avatar/${id}?job=${encodeURIComponent(job)}&amp;size=160&amp;fit=mascot">`;
}

const arrow = `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor"
  stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h14m-6-6 6 6-6 6"/></svg>`;

function tile(path: string, title: string, tint: string, sample: string) {
  return `<a class="tile" href="/ui/${path}">
    <div class="sample" aria-hidden="true" style="background:${tint}">${sample}</div>
    <h3>${title}${arrow}</h3>
  </a>`;
}

const components = [
  tile('components/avatar-group', 'Avatar Group', '#eee8ff', `
    <div class="stack">
      ${portrait('ama')}${portrait('alex')}${portrait('mina')}${portrait('sam')}<b>+6</b>
    </div>`),
  tile('components/people-picker', 'People Picker', '#dcf4ef', `
    <div class="paper picker">
      <div><span>${portrait('ama')} Ama Mensah ×</span></div>
      <div>${portrait('alex')} Alex Kim <small>Engineering</small></div>
      <div>${portrait('mina')} Mina Park <small>Marketing</small></div>
    </div>`),
  tile('components/chat-bubble', 'Chat Bubble', '#ffecd5', `
    <div class="chat">
      ${portrait('leo')}
      <div class="paper"><b>Leo Cruz</b> <small>10:42 AM</small>
        <div>Ready for the design review?</div>
        <span>🙌 3</span> <span>💜 2</span>
      </div>
    </div>`),
  tile('components/profile-card', 'Profile Card', '#ffe4ef', `
    <div class="paper featured-profile">${portrait('sam')}<strong>Sam Rivera</strong>
      <small>sam@example.com</small><b>Copy email</b>
    </div>`),
  tile('components/reactions', 'Reactions', '#e1edff', `
    <div class="paper emoji-row"><span>👏 6</span><span>💜 3</span><span>🔥 2</span><span>＋</span></div>`),
  tile('components/presence-selector', 'Presence Selector', '#e7f5d2', `
    <div class="paper status-card">
      <div>${portrait('alex')}<strong>Alex Kim</strong></div>
      <span>Available</span><span>Away</span><span>Busy</span><span>Offline</span>
    </div>`),
].join('');

const pages = [
  tile('templates/project-board', 'Project Board', '#e0edff', `
    <div class="paper board">
      <strong>Website launch</strong>
      <div class="tasks">
        <div>To do<div>${portrait('mina')}Write pricing FAQs</div></div>
        <div>In progress<div>${portrait('leo')}Test the signup form</div></div>
        <div>Review<div>${portrait('ama')}Review the launch page</div></div>
      </div>
    </div>`),
  tile('templates/messaging-inbox', 'Messaging Inbox', '#ffe5eb', `
    <div class="paper inbox">
      <div>${portrait('ama')}${portrait('alex')}${portrait('mina')}</div>
      <div><strong>Ama Mensah</strong>
        <div>Here’s the new studio palette.<div class="swatches"></div></div>
        <div>Love the lilac!</div>
      </div>
    </div>`),
  tile('templates/workspace-onboarding', 'Workspace Onboarding', '#eee8ff', `
    <div class="paper workspace">
      <div><div class="stack">${portrait('leo')}${portrait('ama')}${portrait('alex')}</div>Your new workspace</div>
      <div><strong>Name your workspace</strong><div>Fern Studio</div><b>Continue</b></div>
    </div>`),
  tile('templates/team-management', 'Team Management', '#dbf5ef', `
    <div class="paper team-list">
      <strong>Team members</strong>
      <div>${portrait('ama')}Ama Mensah<small>Admin</small></div>
      <div>${portrait('leo')}Leo Cruz<small>Editor</small></div>
      <div>${portrait('sam')}Sam Rivera<small>Viewer</small></div>
    </div>`),
  tile('templates/appointment-calendar', 'Appointment Calendar', '#ffecd5', `
    <div class="paper schedule">
      <strong>Appointments</strong>
      <div><small>9:00</small><span>${portrait('alex')}Check-up</span></div>
      <div><small>10:00</small><span>${portrait('mina')}Consultation</span></div>
    </div>`),
  tile('templates/send-money', 'Send Money', '#e5f3cf', `
    <div class="paper transfer">
      <div>${portrait('mina')}Send to Mina Park</div>
      <strong>$120.00</strong><b>Review transfer</b>
    </div>`),
].join('');

export function uiLanding(): string {
  return `<style>${landingStyles}</style>
  <main id="ui-home">
    <header>
      <div class="pitch">
        <div aria-hidden="true" class="crew">
          ${portrait('mina')}${portrait('sam')}${portrait('alex')}${portrait('ama')}
          <svg viewBox="0 0 1120 320" fill="none" preserveAspectRatio="none">
            <path stroke="#a991ed" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 8"
              d="M140 64C25 64 25 199 89 187C139 176 68 116 68 187Q68 260 211 265M933 63C1047 27 1109 131 1041 151C980 169 1051 86 1061 148Q1070 230 977 261"/>
            <path fill="#ffad32" d="M270 107q2 19 19 20-17 2-19 20-2-18-19-20 17-1 19-20M888 145q2 19 19 20-17 2-19 20-2-18-19-20 17-1 19-20"/>
            <path fill="#8c6bee" d="M290 95q1 9 9 10-8 1-9 10-1-9-9-10 8-1 9-10M868 170q1 9 9 10-8 1-9 10-1-9-9-10 8-1 9-10"/>
          </svg>
        </div>
        <div class="ui-brand">${uiLogo}</div>
        <h1>Join the Navii.<br><span>Ship faster.</span></h1>
        <p>40 React components and 20 pages for profiles, teams and collaboration. Free to copy or install with shadcn.</p>
        <div class="actions">
          <a href="/ui/getting-started">Get started ${arrow}</a>
          ${navAction('bot','/ui/agents','For agents')}
        </div>
      </div>
      <div class="playground">
        <div id="ui-demo" role="region" aria-label="Page previews"></div>
      </div>
    </header>
    <section aria-labelledby="ui-components">
      <div class="section-head"><h2 id="ui-components">Components</h2>
        <a href="/ui/components/avatar" aria-label="View all 40 components">View all 40 ${arrow}</a>
      </div>
      <div class="tiles">${components}</div>
    </section>
    <section aria-labelledby="ui-pages">
      <div class="section-head"><h2 id="ui-pages">Pages</h2>
        <a href="/ui/templates/team-management" aria-label="View all 20 pages">View all 20 ${arrow}</a>
      </div>
      <div class="tiles">${pages}</div>
    </section>
  </main>`;
}

const landingStyles = `
#ui-home { margin-top:clamp(28px,4vw,56px); letter-spacing:-.015em }
#ui-home > section, #ui-home .pitch { width:calc(min(100%,1192px) - 2 * var(--gutter)); margin-inline:auto }
#ui-home, #ui-home * { box-sizing:border-box }
#ui-home :is(h1,h2,h3,p) { margin:0 }
#ui-home > header { display:grid; grid-template-columns:minmax(0,1fr); gap:clamp(30px,4vw,54px) }
#ui-home .pitch { text-align:center; position:relative; isolation:isolate; container-type:inline-size }
#ui-home .ui-brand { display:flex; justify-content:center; margin-bottom:18px }
#ui-home .ui-brand svg { width:clamp(116px,13vw,148px); height:auto }
#ui-home h1 { font-size:clamp(40px,12.5cqw,56px); line-height:1; letter-spacing:-.058em; word-spacing:.025em }
#ui-home h1 span { color:var(--accent); font:400 1.1em/1 'Changa One',system-ui,sans-serif; letter-spacing:-.035em; word-spacing:0 }
#ui-home .pitch p { max-width:min(52ch,100%); margin:clamp(16px,2vw,24px) auto; color:var(--muted); font-size:clamp(16px,1.5vw,19px); text-wrap:balance }
#ui-home :is(.crew,.tile) img { display:block; height:auto; border-radius:50%; aspect-ratio:1 }
#ui-home .crew { position:absolute; inset:0; z-index:-1; pointer-events:none }
#ui-home .crew svg { position:absolute; width:100%; height:100%; inset:0; z-index:-1 }
#ui-home .crew img { width:9cqw; position:absolute; border:4px solid white; border-radius:34%; box-shadow:0 6px 18px #2b175815,0 0 0 1px #31204d09 }
#ui-home .crew img:nth-child(1) { left:9%; top:5%; transform:rotate(-14deg) }
#ui-home .crew img:nth-child(2) { left:15%; bottom:6%; width:7.5cqw; transform:rotate(12deg) }
#ui-home .crew img:nth-child(3) { right:12%; top:7%; width:8cqw; transform:rotate(14deg) }
#ui-home .crew img:nth-child(4) { right:8%; bottom:5%; transform:rotate(-10deg) }
@container (min-width:660px) {
  #ui-home h1 { font-size:min(7.6cqw,86px) }
  #ui-home .pitch p { max-width:min(52ch,58cqw) }
}
@container (max-width:659px) {
  #ui-home .crew svg,#ui-home .crew img:nth-child(even) { display:none }
  #ui-home .crew img:nth-child(odd) { width:clamp(38px,12cqw,58px); top:0; border-width:2px }
  #ui-home .crew img:first-child { left:4% }
  #ui-home .crew img:nth-child(3) { right:4% }
  #ui-home .ui-brand { margin-bottom:clamp(22px,6cqw,36px) }
}
@media(prefers-reduced-motion:no-preference) {
  @keyframes crew-float {
    from { translate:0 -4%; rotate:-1.5deg }
    to { translate:0 5%; rotate:1.5deg }
  }
  #ui-home .crew img { animation:crew-float 3s ease-in-out infinite alternate }
  #ui-home .crew img:nth-child(2) { animation-duration:3.7s; animation-delay:-3.1s }
  #ui-home .crew img:nth-child(3) { animation-duration:3.3s; animation-delay:-2.3s }
  #ui-home .crew img:nth-child(4) { animation-duration:2.9s; animation-delay:-.8s }
}
#ui-home a { color:inherit; text-decoration:none }
#ui-home a:focus-visible { outline:3px solid var(--accent); outline-offset:4px; border-radius:16px }
#ui-home .actions { display:flex; justify-content:center; flex-wrap:wrap; gap:10px; margin-top:6px }
#ui-home .actions a, #ui-home .section-head a { display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:44px; font-size:14px; font-weight:600 }
#ui-home .actions a { padding:0 clamp(12px,2vw,20px); border-radius:40px; border:1px solid var(--line-2); background:white }
#ui-home .actions a:first-child { background:var(--ink); border-color:transparent; color:white }
#ui-home .actions a:last-child:hover { background:#f5f2fd }
#ui-home .actions a:first-child:hover { background:var(--accent-2) }
#ui-home .section-head { margin:clamp(32px,4vw,52px) 0 14px; display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap }
#ui-home h2 { font-size:clamp(22px,2.5vw,30px); letter-spacing:-.045em }
#ui-home .section-head a { border:1px solid var(--line); border-radius:24px; padding:0 14px; background:white }
#ui-home .section-head a:hover { background:#efeaff; color:var(--accent-2) }
#ui-home .tiles { display:grid; grid-template-columns:minmax(0,1fr); gap:18px }
#ui-home .tile { display:block; min-width:0; container-type:inline-size }
#ui-home .tile h3 { display:flex; align-items:center; justify-content:space-between; min-height:44px; gap:6px; font-size:17px; letter-spacing:-.025em; font-weight:600 }
#ui-home .tile h3 svg { transform:rotate(-45deg) }
#ui-home .tile:hover h3, #ui-home .actions a:last-child:hover { color:var(--accent-2) }
#ui-home .sample { display:grid; place-items:center; border-radius:20px; aspect-ratio:1.8; overflow:hidden; font-size:3.8cqw; line-height:1.4; font-weight:500 }
#ui-home .sample small { color:var(--muted); font-size:3.1cqw }
#ui-home .sample strong { display:block; font-size:3.9cqw; letter-spacing:-.035em; line-height:1.2 }
#ui-home .paper { background:white; border-radius:4cqw; padding:3cqw; box-shadow:0 2cqw 5cqw -2cqw #23144020,0 0 0 1px #241b4210 }
#ui-home .stack { display:flex; padding-left:3cqw }
#ui-home .stack > * { width:17cqw; border-radius:50%; border:1cqw solid white; margin-left:-3cqw }
#ui-home .stack b { display:grid; place-items:center; background:#f5f5f8; font-size:5cqw }
#ui-home .picker { width:78%; padding:2cqw }
#ui-home .picker :is(div,span), #ui-home .chat { display:flex; gap:2cqw; align-items:center }
#ui-home .picker div { padding:1.3cqw 2cqw }
#ui-home .picker div:first-child { border-bottom:1px solid var(--line); padding-bottom:2cqw; margin-bottom:1cqw }
#ui-home .picker span { padding:1cqw 2cqw 1cqw 1cqw; border-radius:8cqw; background:#eeedff; color:#4432a1; font-size:3.3cqw }
#ui-home .picker img { width:8cqw }
#ui-home .picker span img { width:6cqw }
#ui-home .picker small { margin-left:auto }
#ui-home .chat { align-items:flex-start }
#ui-home .chat img { width:11cqw; border:.65cqw solid white }
#ui-home .chat small { margin-left:1cqw }
#ui-home .chat .paper div { margin:1cqw 0 2cqw }
#ui-home .chat span { display:inline-block; font-size:3.2cqw; padding:1cqw 2cqw; border-radius:6cqw; background:#f4f4f7 }
#ui-home :is(.board,.inbox,.workspace) { width:86%; min-height:41cqw; font-size:2.9cqw; font-weight:600 }
#ui-home .tasks { display:grid; grid-template-columns:repeat(3,1fr); gap:1.6cqw; margin-top:3cqw }
#ui-home .tasks > div { background:#f6f6f8; padding:1.8cqw; border-radius:2cqw }
#ui-home .tasks > div:before { content:''; display:inline-block; width:1.6cqw; height:1.6cqw; margin-right:1cqw; background:#8e91a5; border-radius:50% }
#ui-home .tasks > div:nth-child(2):before { background:#4380fc }
#ui-home .tasks > div:last-child:before { background:#f8b83a }
#ui-home .tasks > div > div { margin-top:1.6cqw; background:white; padding:1.6cqw; border-radius:1.8cqw; font-size:2.7cqw }
#ui-home .tasks img { width:5cqw; margin-bottom:1.2cqw }
#ui-home .inbox { display:grid; grid-template-columns:13cqw 1fr; gap:3cqw }
#ui-home .inbox > div:first-child { display:grid; align-content:space-around; border-right:1px solid var(--line) }
#ui-home .inbox img { width:9cqw }
#ui-home .inbox > div > div { margin-top:2cqw; padding:2cqw; border-radius:2.5cqw; background:#f4f4f7; width:fit-content; font-weight:500 }
#ui-home .inbox > div > div:last-child { margin-left:auto; background:#6137d8; color:white }
#ui-home .swatches { height:6cqw; border-radius:1cqw; margin-top:1cqw; background:linear-gradient(90deg,#28243f 20%,#6339e8 20% 40%,#c5b0ff 40% 60%,#ffcaca 60% 80%,#ffb661 80%) }
#ui-home .workspace { display:grid; grid-template-columns:45% 1fr; gap:4cqw; padding:2cqw }
#ui-home .workspace > div { display:grid; align-content:center; gap:3cqw }
#ui-home .workspace > div:first-child { background:#e5dcff; border-radius:2.5cqw; justify-items:center; color:#352069 }
#ui-home .workspace img { width:11cqw; border-width:.6cqw }
#ui-home .workspace > div:last-child > div { padding:1.5cqw; border:1px solid var(--line); border-radius:1.5cqw; font-weight:500 }
#ui-home .workspace b { background:var(--accent); padding:1.5cqw; border-radius:6cqw; color:white; text-align:center }
#ui-home :is(.featured-profile,.transfer) { display:grid; justify-items:center; width:54%; text-align:center; gap:1cqw }
#ui-home .featured-profile img { width:15cqw; margin-bottom:1cqw }
#ui-home :is(.featured-profile,.transfer) b { background:var(--ink); color:white; border-radius:6cqw; width:100%; padding:1.6cqw; font-size:3cqw; margin-top:1.5cqw }
#ui-home :is(.emoji-row,.status-card div,.team-list div,.schedule div,.schedule span,.transfer div) { display:flex; align-items:center; gap:2cqw }
#ui-home .emoji-row { padding:2cqw; border-radius:8cqw }
#ui-home :is(.emoji-row,.status-card) span { background:#f6f5f9; border-radius:5cqw; padding:1.6cqw 2.8cqw }
#ui-home :is(.emoji-row,.status-card) span:first-of-type { background:#efeaff; color:var(--accent-2); box-shadow:inset 0 0 0 1px #ae97ed }
#ui-home .status-card { display:grid; grid-template-columns:1fr 1fr; gap:1.5cqw; font-size:3.2cqw; width:69% }
#ui-home .status-card div { grid-column:1/-1; margin-bottom:1cqw }
#ui-home .status-card img { width:10cqw }
#ui-home .status-card span::before { content:''; display:inline-block; width:2cqw; height:2cqw; border-radius:50%; background:#148353; margin-right:1.4cqw }
#ui-home .status-card span:nth-of-type(2)::before { background:#eba326 }
#ui-home .status-card span:nth-of-type(3)::before { background:#dc4666 }
#ui-home .status-card span:last-child::before { background:#898697 }
#ui-home :is(.team-list,.schedule) { width:84%; font-size:3.2cqw; font-weight:550 }
#ui-home :is(.team-list,.schedule) div { margin-top:1.6cqw; border-top:1px solid var(--line); padding-top:1.4cqw }
#ui-home :is(.team-list,.schedule,.transfer) img { width:7cqw }
#ui-home .team-list small { margin-left:auto; font-weight:450 }
#ui-home .schedule small { width:10cqw }
#ui-home .schedule span { background:#ede7ff; padding:1.6cqw; border-radius:2cqw; flex:1 }
#ui-home .schedule div:last-child span { background:#dbf5ef }
#ui-home .transfer { width:66%; font-size:3.4cqw }
#ui-home .transfer strong { font-size:7cqw; margin:3cqw 0 1cqw }
#ui-home .transfer b { background:var(--accent) }
@media(min-width:880px) and (max-height:800px) {
  #ui-home { margin-top:20px }
  #ui-home > header { gap:24px }
  #ui-home h1 { font-size:min(7.6cqw,66px) }
  #ui-home .ui-brand { margin-bottom:8px }
  #ui-home .pitch p { margin:16px auto; font-size:17px }
}
@media(min-width:560px) and (max-width:839px) {
  #ui-home .tiles { grid-template-columns:repeat(2,minmax(0,1fr)) }
}
@media(min-width:840px) {
  #ui-home .tiles { grid-template-columns:repeat(3,minmax(0,1fr)); gap:clamp(12px,2vw,24px) }
  #ui-home .tile h3 { font-size:clamp(14px,2vw,18px); min-height:50px }
}
@media(prefers-reduced-motion:no-preference) and (hover:hover) {
  #ui-home .sample > * { transition:transform .18s ease-out }
  #ui-home .tile:hover .sample > * { transform:translateY(-2px) scale(1.035) }
}
`;
