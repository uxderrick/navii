const people = {
  ama: ['Designer', '#f9dafd'],
  alex: ['Developer', '#e3d4ff'],
  mina: ['Artist', '#e4f8be'],
  sam: ['Teacher', '#ffdcbe'],
  leo: ['Customer support', '#d6f3ff'],
} as const;

export function portrait(id: keyof typeof people) {
  const [job, background] = people[id];
  return `<img alt="" width="160" height="160" style="background:${background}"
    src="/avatar/${id}?job=${encodeURIComponent(job)}&amp;size=160&amp;fit=mascot">`;
}

function heroAvatar(id: keyof typeof people) {
  const image = portrait(id);
  return `<picture><source media="(prefers-reduced-motion: no-preference)"
    srcset="/avatar/${id}?job=${encodeURIComponent(people[id][0])}&amp;size=160&amp;fit=mascot&amp;animated=1">${image}</picture>`;
}

export const agentStack = `<span class="agents" aria-hidden="true">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
    ${Array.from({length:6}, (_,i) => `<path transform="rotate(${i * 60} 12 12)" d="M9 14V6a5 5 0 0 1 9.4 2.4"/>`).join('')}
  </svg>
  <svg viewBox="0 0 24 24" fill="currentColor">
    ${Array.from({length:12}, (_,i) => `<path transform="rotate(${i * 30} 12 12)" d="M10.5 13 11 ${i%2 ? 2 : 1}h2.5L13 13Z"/>`).join('')}
  </svg>
  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1 22 6.7 12 12 2 6.7ZM2 8l9 5v10l-9-5Z"/><path opacity=".62" d="M22 8v10l-9 5V13Z"/></svg>
</span>`;

export const crew = `<span class="crew" aria-hidden="true">${heroAvatar('mina')}${heroAvatar('alex')}${heroAvatar('ama')}</span>`;
