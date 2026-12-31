const repo = 'uxderrick/navii';
const github = 'https://github.com/' + repo;
const names = new Map([
  ['uxderrick', 'Derrick Tsorme'],
  ['mhaadiabu', 'Mohammed Haadi Abubakar'],
  ['404khai', '404ҜĦΔƗ'],
]);

type Contributor = { login: string; contributions: number };

// Last known public list for cold starts when GitHub is unavailable.
let people: Contributor[] = [
  { login: 'uxderrick', contributions: 187 },
  { login: 'mhaadiabu', contributions: 24 },
  { login: '404khai', contributions: 1 },
];
let refreshAfter = 0;

async function contributors() {
  if (Date.now() < refreshAfter) return people;
  refreshAfter = Date.now() + 60_000;
  try {
    const result = await fetch('https://api.github.com/repos/' + repo + '/contributors?per_page=100', {
      signal: AbortSignal.timeout(1800),
      headers: { 'User-Agent': 'Navii-docs' },
    });
    if (!result.ok) return people;
    const rows: unknown = await result.json();
    if (!Array.isArray(rows)) return people;
    const users = rows.filter(row => row?.type === 'User'
      && typeof row.login === 'string' && /^[a-zA-Z0-9-]{1,39}$/.test(row.login)
      && Number.isSafeInteger(row.contributions) && row.contributions > 0);
    if (users.length) {
      people = users;
      refreshAfter = Date.now() + 3_600_000;
    }
  } catch {
    // Keep the previous directory during network failures.
  }
  return people;
}

export function contributorFaces(api: string) {
  return people.slice(0, 3).map(({ login }) =>
    `<button type="button" aria-label="${names.get(login) ?? login}" onclick="this.focus({preventScroll:true})">
      <img src="https://github.com/${login}.png?size=144" referrerpolicy="no-referrer" alt=""
        onerror="this.onerror=null;this.src='${api}/avatar/${login}.svg?size=144'" width="68" height="68" loading="lazy">
      <span>${names.get(login) ?? login}</span>
    </button>`
  ).join('');
}

export async function contributorsPage(api: string) {
  const members = await contributors();
  return `
    <header class="page-head">
      <h1>Contributors</h1>
      <p class="lede">Meet the people behind Navii. Hover over a photo or tap it to see the mascot generated from their GitHub username.</p>
    </header>
    <section aria-label="GitHub contributors">
      <div class="contributors">
        ${members.map(({ login, contributions }) => `
          <div class="contributor">
            <button type="button" class="portrait" aria-label="Show Navii mascot for @${login}" aria-pressed="false"
              onclick="this.setAttribute('aria-pressed', this.getAttribute('aria-pressed') !== 'true')">
              <img src="${api}/avatar/${login}.svg?size=192" width="96" height="96" alt="" loading="lazy">
              <img class="github-photo" src="https://github.com/${login}.png?size=192" width="96" height="96"
                referrerpolicy="no-referrer" alt="" loading="lazy" onerror="this.parentElement.disabled=true;this.remove()">
            </button>
            <a href="https://github.com/${login}"><strong>${names.get(login) ?? login}</strong><br>@${login}</a>
            ${login === 'uxderrick' ? '<small>Founder &amp; maintainer</small>' : ''}
            <span>${contributions} ${contributions === 1 ? 'commit' : 'commits'}</span>
          </div>`).join('')}
      </div>
      <a href="${github}/graphs/contributors">View all contributions on GitHub ↗</a>
    </section>
    <section>
      <h2>Community thanks</h2>
      <p>A request for a teacher, lawyer, accountant and pilot helped grow the <a href="/docs/professions">Professions pack</a> to 50 roles. Thank you to everyone who suggests a character, reports a bug or shares a design.</p>
    </section>
    <section>
      <h2>Become a contributor</h2>
      <p>Try an example, improve a guide or help fix a bug. If you have an idea for a new mascot, tell us where you’d use it.</p>
      <a href="${github}/blob/main/CONTRIBUTING.md">Read the contribution guide ↗</a> ·
      <a href="${github}/issues">Browse issues ↗</a>
    </section>`;
}
