import { pageMeta } from './pageMeta.js';
import { resourceDetail } from './resourceDetail.js';
import { resourceHeader } from './resourceLayout.js';

export const directoryPath = '/resources/templates/team-directory';
export const directoryCover = 'team-directory.png';

export function teamDirectoryHtml() {
  const title = 'Team Directory Template';
  const summary = 'A searchable Next.js directory with team filters, profile photos and Navii avatars.';
  const meta = pageMeta(directoryPath, title, summary,
    { file: directoryCover, width: 1440, height: 920 }, 'Fern Studio directory with team filters and employee profiles');
  const actions = `<div class="directory-actions">
    <a class="open" href="https://navii-team-directory.vercel.app/" data-resource="directory-demo">Live demo <span aria-hidden="true">↗</span></a>
    <a class="source" href="https://github.com/uxderrick/navii-team-directory" data-resource="directory-source">View on GitHub <span aria-hidden="true">↗</span></a>
  </div>`;
  return resourceDetail(directoryPath, title, meta, `
.directory-actions { display:flex; align-items:center; flex-wrap:wrap; gap:8px 18px; max-width:100% }
.directory-actions a { gap:5px; white-space:nowrap }
.source { display:inline-flex; align-items:center; min-height:44px; font:var(--card-label); color:var(--ink); text-decoration-color:var(--line-2) }
.source:hover { color:var(--accent-2); text-decoration-color:currentColor }
.kit-body img { border:1px solid var(--line) }
@media(max-width:880px) {
  .resource-heading { flex-direction:column; align-items:flex-start; gap:16px }
}
@media(max-width:380px) {
  .directory-actions { column-gap:12px }
  .directory-actions .open { padding-inline:14px }
}
`, `
${resourceHeader(title, summary, actions)}
<div class="kit-body">
  <img src="/resources/${directoryCover}" width="1440" height="920" alt="Fern Studio’s People screen with a search field, team filters and profile cards">
  <section class="notes">
    <div><h2>Find a teammate</h2>
      <p>Filter by team, then search for a name. People without a profile photo have a Navii avatar.</p>
    </div>
    <div><h2>Build your own directory</h2>
      <p>Start with the Next.js source on GitHub. Replace the sample profiles with your team’s names, roles and photos.</p>
      <p><a href="/docs/team-directory">Team directory guide →</a></p>
    </div>
  </section>
</div>`);
}
