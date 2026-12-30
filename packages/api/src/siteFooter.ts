import { renderAvatarInner, selectAvatar } from '@usenavii/core';
import { siteTheme } from './siteTheme.js';

export const siteFooterStyles = `
${siteTheme.replaceAll(':root', 'footer.bottom')}
footer.bottom {
  width: 100%; color: var(--ink); font: 16px/1.6 system-ui, sans-serif;
  margin-top: clamp(56px, 8vw, 100px);
  padding: clamp(32px, 5vw, 64px) 0 20px;
  background: #f0ebff;
  border-radius: clamp(26px, 5vw, 72px) clamp(26px, 5vw, 72px) 0 0;
}
.footer-inner { box-sizing: border-box; max-width: 1192px; margin: 0 auto; padding: 0 24px; }
.footer-links { display: flex; justify-content: space-between; gap: 12px; }
.footer-links div { display: flex; flex-direction: column; align-items: flex-start; }
.footer-links strong { margin-bottom: 8px; }
.bottom a { color: inherit; text-decoration: none; display: inline-flex; align-items: center; min-height: 44px; }
.footer-links a { color: var(--muted); }
.bottom a:hover { color: var(--accent-2); text-decoration: underline; }
.wordmark { display: block; width: 100%; margin: 16px auto 26px; color: var(--accent); }
.footer-meta {
  display: flex; justify-content: space-between; align-items: center; gap: 8px;
  padding-top: 16px; border-top: 1px solid #d9cfef; font-size: 14px;
}
.footer-meta a:last-child { gap: 8px; font-weight: 600; }
.footer-meta span { font-size: 20px; }
@media (max-width: 600px) {
  footer.bottom { font-size: 14px; padding-bottom: 12px; }
  .footer-inner { padding-inline: 20px; }
  .footer-links { gap: 6px; }
  .footer-meta { font-size: 13px; padding-top: 8px; }
  .wordmark { margin: 12px auto 20px; }
}`;

export const siteFooter = `<footer class="bottom" id="footer">
  <div class="footer-inner">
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
        <a href="https://github.com/uxderrick/navii">GitHub ↗</a>
      </div>
      <div>
        <strong>Navii</strong>
        <a href="/partners">Partners</a>
        <a href="/blog">Blog</a>
        <a href="/support">Support</a>
        <a href="/privacy">Privacy</a>
      </div>
    </nav>

    <svg class="wordmark" viewBox="0 -14 1174 404" aria-hidden="true">
      <g fill="none" stroke="currentColor" stroke-width="110" stroke-linecap="round" stroke-linejoin="round">
        <path d="M60 325V178M60 247C60 133 238 131 238 253V325"/>
        <ellipse cx="454" cy="248" rx="91" ry="80"/>
        <path d="M546 178V325M670 178L767 325L864 178M988 188V325M1112 188V325"/>
      </g>
      <path fill="#ffb71b" d="M97 10Q100 53 142 58Q100 62 97 106Q93 62 51 58Q93 53 97 10"/>
      <path fill="#ff8064" d="M165 52Q167 73 188 75Q167 78 165 99Q162 78 141 75Q162 73 165 52"/>
      <g transform="translate(924 0) scale(1.28) rotate(-10 50 50)">
        ${renderAvatarInner(selectAvatar('milo', { job: 'chef', background: 'none' }))}
      </g>
      <g transform="translate(1048 0) scale(1.28) rotate(10 50 50)">
        ${renderAvatarInner(selectAvatar('pip', { job: 'developer', background: 'none' }))}
      </g>
    </svg>

    <div class="footer-meta">
      <a href="https://opensource.org/licenses/MIT">Open source · MIT</a>
      <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
    </div>
  </div>
</footer>`;
