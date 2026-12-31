const paths = {
  back: 'M20 12H4m7-7-7 7 7 7',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  bot: 'M12 3v4M5 7h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V9q0-2 2-2M9 12v3m6-3v3M1 12h2m18 0h2',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  page: 'M3 4h18v16H3zM3 9h18M9 9v11',
  issue: 'M3 4h18v13H9l-6 4zM8 9h8m-8 4h4',
};

function iconSvg(icon:keyof typeof paths) {
  return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8" aria-hidden="true"><path d="${paths[icon]}"/></svg>`;
}

export function navAction(icon:keyof typeof paths, href:string, label:string) {
  return `<a class="ui-action" href="${href}"${icon === 'back' ? ' data-back' : ''}>${iconSvg(icon)}${label}</a>`;
}

export function backNav(href: string, parent: string) {
  return `<div class="trail">${navAction('back', href, parent)}</div>`;
}

export function browseCards() {
  return `<div class="ui-browse-cards">
    <a href="/ui/components/avatar">
      ${iconSvg('grid')}<strong>Components</strong>
      <span>40 components for profiles, teams and chat</span>
    </a>
    <a href="/ui/templates/team-management">
      ${iconSvg('page')}<strong>Pages</strong>
      <span>20 page templates, from onboarding to inboxes</span>
    </a>
  </div>`;
}
