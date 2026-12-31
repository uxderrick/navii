import { renderAvatarInner, selectAvatar, type Profession } from '@usenavii/core';

function resident(name: string, job: Profession, line: string, link: string, label: string) {
  const avatar = selectAvatar('harbour-' + name, {
    job, background: 'none', professionParts: { eyes: 'wide', body: 'orb' },
  });
  return `<button type="button" class="footer-friend" aria-label="Talk to ${name}, the ${job}"
    aria-expanded="false" aria-controls="harbour-chat" data-name="${name}" data-line="${line}" data-link="${link}" data-label="${label}">
    <svg viewBox="0 0 100 100" aria-hidden="true">${renderAvatarInner(avatar)}</svg>
  </button>`;
}

export const siteFooterStyles = `
html.harbour-dark, html.harbour-dark nav.top {
  color-scheme:dark;
  --bg:#19181d; --bg-2:#26252d; --bg-3:#35333e;
  --ink:#fffdf6; --muted:#ccc9d5; --muted-2:#b6b1c2;
  --line:#403e48; --line-2:#585563; --ui-outline:#ffffff30;
  --accent:#beabff; --accent-2:#d3beff; --selected:#413459;
  --good:#7ae3b6; --warn:#ffcf71; --bad:#ff9caa;
}
html.harbour-dark, html.harbour-dark body { background-color:var(--bg); color:var(--ink) }
html.harbour-dark nav.top :is(#nav-menu,#explore-menu):popover-open,
html.harbour-dark nav.top #doc-page { background-color:var(--bg-2) }
html.harbour-dark .brand g[stroke="#211e29"] { stroke:currentColor }
html.harbour-dark .brand g[fill="#211e29"] { fill:currentColor }
html.harbour-dark :is(.doc-card,.hero-ctas .secondary,.pager-link,.ui-action:not([data-back]),.ui-browse-cards a,
  .ui-browse-cards svg,.search,.panel,.step,.step input,.step button,.formats [aria-pressed=true],
  #profession,#copy,#scroll:has(table:not([hidden])),.studio .name,.studio .tabs button.active,
  .choices button:not([aria-pressed=true]),.pill.outline,#catalogue .heading a,#catalogue .browse-toggle,
  #catalogue .reference-toggle,#catalogue .seg [aria-selected=true]) { background-color:var(--bg-2) }
html.harbour-dark #ui-home .sample { background:var(--bg-2) }
html.harbour-dark #ui-home .sample :is(.paper,.tasks > div > div) { background:var(--bg-3) }
html.harbour-dark #ui-home .sample :is(.tasks > div,.inbox > div > div:first-of-type,.chat span,.stack b,.emoji-row span,.status-card span) { background:#222129 }
html.harbour-dark #ui-home .sample :is(.schedule span,.workspace > div:first-child,.picker span) { background:#493c68; color:var(--ink) }
html.harbour-dark #ui-home .sample .schedule div:last-child span { background:#22524a }
html.harbour-dark #ui-home .sample :is(.workspace,.transfer,.featured-profile) b:not(.stack b) { background:#7043dd }
html.harbour-dark .studio { --soft:var(--bg-3); --purple:#ac91ff }
html.harbour-dark :is(#implementation,#picker .layout,#picker .source,#picker .toolbar .tool,#picker .seg,[data-code-block]) { background-color:var(--bg-2) }
html.harbour-dark :is(#implementation #usage-docs,#picker .seg [aria-pressed=true],#picker .files [aria-pressed=true]) { background:var(--bg-3); border-color:var(--line-2) }
html.harbour-dark #picker .files .copy { color:var(--bg) }
html.harbour-dark [data-code-block] pre.shiki { background:var(--bg-2) !important; color:var(--ink) !important }
html.harbour-dark [data-code-block] :is(.tk-host,.tk-key,.tk-attr,span[style*="#2459a2"]) { color:#95c5ff !important }
html.harbour-dark [data-code-block] :is(.tk-path,.tk-str,.tk-val,span[style*="#994619"]) { color:#ffbf8d !important }
html.harbour-dark [data-code-block] :is(.tk-tag,span[style*="#a31f61"]) { color:#ffa6cd !important }
html.harbour-dark [data-code-block] span[style*="#147356"] { color:var(--good) !important }
html.harbour-dark [data-code-block] span[style*="#683be1"] { color:var(--accent) !important }
html.harbour-dark [data-code-block] :is(span[style*="#211e29"],span[style*="#676270"]) { color:var(--muted) !important }
html.harbour-dark #ui-home .section-head a { text-decoration-color:var(--line-2) }
html.harbour-dark :is(.browse,.variants) .control[aria-pressed=true] { background:var(--selected) }
html.harbour-dark :is(.copy-all,.open,.studio .ink,#shuffle,#download,.pill:not(.outline),.choices [aria-pressed=true],.nav-builder) {
  background:#7146db; color:white;
}
html.harbour-dark :is(.library-switch .control[aria-pressed=true],.preview-ruler button:is(:hover,[aria-pressed=true])) {
  background:var(--bg-2); color:var(--ink);
}
html.harbour-dark :is(.copy-link,.copy-all)[data-feedback=true] span { background:var(--ink); color:var(--bg) }
html.harbour-dark [data-code-block] span[style*="#E36209"] { color:#ffbf8d !important }
html.harbour-dark :is(#review-kit,#nv-team,#nv-fil) {
  --field:var(--bg-2);
  --action:#6333ce;
  --action-hover:#5325bc;
}
/* Keep live previews in their own palettes. */
html.harbour-dark :is(#ui-demo,#catalogue .stage,#catalogue .install,
  #picker .workbench:not([data-dark=true]),.cover,.scene,.invite,.split.figma) {
  color-scheme:light; color:#211e29;
  --ink:#211e29; --muted:#585461; --muted-2:#676270;
  --accent:#683be1; --accent-2:#5127bf; --good:#147356;
  --bg:#fffefb; --bg-2:#f7f6f3; --bg-3:#eeedf1; --line:#e5e2e7; --line-2:#d6d2dc;
}
@media (prefers-reduced-motion:no-preference) {
  html { transition:background-color .22s ease }
  body, nav.top, nav.top a, nav.top button {
    transition:background-color .22s ease, color .22s ease, box-shadow .22s ease;
  }
  #ui-home .sample, #ui-home .paper { transition:background-color .22s ease }
}
footer.bottom {
  background:#19181d; color:#fffdf6; margin-top:clamp(56px,8vw,100px);
  padding:40px 0 12px; scroll-margin-top:74px; width:100%; font:15px/1.45 system-ui,sans-serif;
}
.footer-inner { box-sizing:border-box; max-width:1016px; padding-inline:clamp(14px,4vw,28px); margin:auto }
footer.bottom a { color:inherit; display:inline-flex; gap:7px; align-items:center; min-height:44px; text-decoration:none; font-weight:500 }
footer.bottom a:is(:hover,:focus-visible) { color:#d3beff; text-decoration:underline; text-underline-offset:4px }
footer.bottom :focus-visible { outline:3px solid #ffcf47; outline-offset:2px }
.footer-screen {
  position:relative; overflow:hidden; isolation:isolate; aspect-ratio:2; background:#292631;
  border:clamp(7px,1vw,14px) solid #0a090c; border-radius:5% / 8%;
  box-shadow:0 2px 0 #3d3942,0 10px 30px #0004;
}
.footer-screen picture img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:54% center }
.footer-screen::after {
  content:""; position:absolute; inset:0; pointer-events:none; border-radius:inherit;
  background:repeating-linear-gradient(transparent 0 3px,#22123e10 3px 4px);
  box-shadow:inset 0 0 22px #1c0d3980;
}
.footer-screen .footer-friend {
  position:absolute; padding:0; min-height:44px; min-width:44px; border:none; cursor:pointer;
  width:11%; left:32%; top:59%; transform:translate(-50%,-50%); background:transparent; box-shadow:none;
}
.footer-screen .footer-friend:nth-of-type(2) { left:51%; top:64%; width:12% }
.footer-screen .footer-friend:nth-of-type(3) { left:69%; top:55% }
.footer-screen .footer-friend:nth-of-type(4) { left:12%; top:53% }
.footer-screen .footer-friend:nth-of-type(5) { left:87%; top:64% }
.footer-friend svg { display:block; width:100%; height:auto; overflow:visible; filter:drop-shadow(0 3px 0 #321d4040) }
.footer-friend .eyes circle { transform:translate(var(--look-x,0px),var(--look-y,0px)) }
.footer-friend:is(:hover,:focus-visible,[aria-expanded=true]) svg { translate:0 -6px }
.footer-friend::before {
  content:"…"; position:absolute; bottom:100%; left:50%; transform:translateX(-50%); visibility:hidden;
  font:bold 18px/14px monospace; padding:0 6px 7px; background:white; border:2px solid; color:#211933;
  box-shadow:2px 2px #211933;
}
.footer-screen:not(:has([aria-expanded=true])) .footer-friend:is(:hover,:focus-visible)::before,
.footer-screen:not(:has(:hover,:focus-visible,[aria-expanded=true])) .footer-friend:nth-of-type(2)::before { visibility:visible }
@media (prefers-reduced-motion:no-preference) {
  .footer-friend .eyes circle,.footer-friend svg { transition:transform .16s ease-out,translate .2s ease-out }
  .footer-friend:nth-of-type(2)::before { animation:harbour-bob 2s ease-in-out infinite alternate }
  @keyframes harbour-bob { to { translate:0 -5px } }
}
#harbour-chat {
  position:absolute; z-index:1; left:50%; transform:translateX(-50%); bottom:6%; width:max-content;
  box-sizing:border-box; max-width:94%; padding:10px 44px 0 14px; background:#fffef6; color:#211933;
  border:3px solid; box-shadow:4px 4px #211933; font:14px/1.45 ui-monospace,monospace;
}
#harbour-chat a { font-weight:700; color:#5127bf }
#harbour-chat button { position:absolute; top:0; right:0; width:44px; height:44px; padding:0; font:24px monospace; background:none; border:0; color:inherit; cursor:pointer }
.footer-links { display:flex; flex-wrap:wrap; justify-content:space-between; gap:12px; margin:42px 0 28px }
.footer-links div { min-width:0; overflow-wrap:anywhere; display:flex; flex-direction:column; align-items:flex-start }
.footer-links strong { color:#aba7b5; font-size:13px; margin-bottom:8px }
.footer-meta { overflow-wrap:anywhere; display:flex; flex-wrap:wrap; align-items:center; gap:0 22px; padding-top:12px; border-top:1px solid #ffffff24; color:#cac6d2; font-size:14px }
.footer-meta a:last-child { margin-left:auto }
@media(max-width:1000px) {
  #harbour-chat { top:7%; bottom:auto; font-size:13px }
}
@media(max-width:740px) {
  .footer-screen { aspect-ratio:1.05; border-radius:6% }
  .footer-screen .footer-friend:nth-of-type(n+4) { display:none }
  .footer-screen .footer-friend:first-of-type { left:18%; width:23% }
  .footer-screen .footer-friend:nth-of-type(2) { left:50%; width:25% }
  .footer-screen .footer-friend:nth-of-type(3) { left:82%; width:23% }
  .footer-links { font-size:clamp(13px,3.7vw,15px); gap:4px; margin:26px 0 18px }
  .footer-meta { gap:0 10px; font-size:13px }
  .footer-meta span { width:100% }
}
@media(max-width:480px) { .footer-screen { aspect-ratio:.78 } }
`;

export const siteFooter = `<footer class="bottom" id="footer">
  <div class="footer-inner">
    <div class="footer-screen" role="group" aria-label="Navii Harbour">
      <picture>
        <source media="(max-width:480px)" srcset="/navii-harbour-mobile.webp">
        <source media="(max-width:740px)" srcset="/navii-harbour-tablet.webp">
        <img src="/navii-harbour.webp" alt="" loading="lazy" decoding="async" width="1100" height="550">
      </picture>
      ${resident('Pip', 'artist', 'Want to make a mascot?', '/builder', 'Try the Builder')}
      ${resident('Milo', 'developer', 'What are we shipping today?', '/ui/components/avatar', 'Browse components')}
      ${resident('Bean', 'photographer', 'Meet the rest of the crew.', '/professions', 'See professions')}
      ${resident('Sky', 'chef', 'I put together a few packs.', '/packs', 'Browse packs')}
      ${resident('Rosie', 'designer', 'Need a design kit?', '/resources', 'Find resources')}
      <div id="harbour-chat" hidden>
        <strong></strong> <span></span><br>
        <a></a><button type="button" aria-label="Close conversation">×</button>
      </div>
    </div>
    <nav class="footer-links" aria-label="Footer">
      <div>
        <strong>Create</strong>
        <a href="/builder">Builder</a>
        <a href="/packs">Packs</a>
        <a href="/professions">Professions</a>
        <a href="/resources">Resources</a>
        <a href="/figma">Figma plugin</a>
      </div>
      <div>
        <strong>Develop</strong>
        <a href="/docs/overview">Docs</a>
        <a href="/docs/guides">Guides</a>
        <a href="/integrations">Integrations</a>
        <a href="/api">API</a>
        <a href="/ui">Navii UI</a>
      </div>
      <div>
        <strong>Navii</strong>
        <a href="/partners">Partners</a>
        <a href="/blog">Blog</a>
        <a href="/support">Support</a>
        <a href="/privacy">Privacy</a>
      </div>
    </nav>
    <div class="footer-meta">
      <span>© ${new Date().getUTCFullYear()} Navii</span>
      <a href="https://opensource.org/licenses/MIT">Open source · MIT</a>
      <a href="https://github.com/uxderrick/navii">GitHub ↗</a>
      <a href="#top">Back to top ↑</a>
    </div>
  </div>
  <script>
  (() => {
    const footer = document.currentScript.closest('footer');
    const photo = footer.querySelector('.footer-screen picture img');
    function updateTheme() {
      // Keep the theme dark after the photo scrolls past the top on short screens.
      const { top, height } = photo.getBoundingClientRect();
      document.documentElement.classList.toggle('harbour-dark', top + height * 0.4 <= window.innerHeight);
    }
    const layout = new ResizeObserver(updateTheme);
    const observer = new IntersectionObserver(entries => {
      if (entries[entries.length - 1].isIntersecting) {
        layout.observe(document.body);
        window.addEventListener('scroll', updateTheme, { passive: true });
        window.addEventListener('resize', updateTheme);
        updateTheme();
      } else {
        layout.disconnect();
        window.removeEventListener('scroll', updateTheme);
        window.removeEventListener('resize', updateTheme);
        document.documentElement.classList.remove('harbour-dark');
      }
    });
    observer.observe(footer);

    const friends = footer.querySelectorAll('.footer-friend');
    function look(target) {
      const box = target?.getBoundingClientRect();
      for (const friend of friends) {
        const face = friend.getBoundingClientRect();
        if (!face.width) continue;
        const x = box ? box.left + box.width/2 - face.left - face.width/2 : 0;
        const y = box ? box.top + box.height/2 - face.top - face.height/2 : 0;
        const scale = 1.85 / Math.max(1, Math.hypot(x,y));
        friend.style.setProperty('--look-x', x * scale + 'px');
        friend.style.setProperty('--look-y', y * scale + 'px');
      }
    }
    let hovered;
    for (const item of footer.querySelectorAll('a, .footer-friend')) {
      item.addEventListener('pointerenter', () => { hovered = item; look(item) });
      item.addEventListener('pointerleave', () => { hovered = null; look(footer.querySelector(':focus-visible')) });
      item.addEventListener('focus', () => look(item));
      item.addEventListener('blur', () => look(hovered));
    }

    const chat = footer.querySelector('#harbour-chat');
    const action = chat.querySelector('a');
    let active;
    function closeChat() {
      chat.hidden = true;
      active.setAttribute('aria-expanded', 'false');
      const target = active.offsetWidth ? active : friends[0];
      target.focus({ preventScroll:true });
      active = null;
    }
    for (const friend of friends) {
      friend.addEventListener('click', () => {
        if (active === friend) return closeChat();
        active?.setAttribute('aria-expanded', 'false');
        active = friend;
        friend.setAttribute('aria-expanded', 'true');
        const { name, line, link, label } = friend.dataset;
        chat.querySelector('strong').textContent = name + ':';
        chat.querySelector('span').textContent = line;
        action.href = link;
        action.textContent = label + ' →';
        chat.hidden = false;
        action.focus({ preventScroll:true });
      });
    }
    chat.querySelector('button').addEventListener('click', closeChat);
    footer.addEventListener('keydown', event => {
      if (event.key === 'Escape' && active) closeChat();
    });
  })();
  </script>
</footer>`;
