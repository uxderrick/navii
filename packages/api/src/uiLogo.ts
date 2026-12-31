// Share the original outlined artwork across the site, icons and social cards.
const boat = `  <path fill="#9675ff" d="M3 23 19 4q2-2 2 1v18z"/>
  <path fill="#ffac36" d="M24 23V9q0-2 2 0l12 14z"/>
  <path fill="#6639e5" d="M2 26h38q2 0 1 2l-5 8q-2 4-8 4H14q-6 0-8-4l-5-8q-1-2 1-2"/>
  <path d="M14 30v1m14-1v1m-10 2q3 4 6 0" fill="none" stroke="white" stroke-width="2.3" stroke-linecap="round"/>`;
const lettering = `  <g fill="none" stroke="#211e29" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M49 31V16m0 7c0-10 13-10 13-1v9"/>
    <ellipse cx="74.5" cy="23.5" rx="7.1" ry="7.8"/>
    <path d="M82 16v15m6-15 6.6 15 6.5-15m6-0.2V31m8.4-15.2V31"/>
  </g>
  <g fill="#211e29"><circle cx="107.1" cy="8" r="3.1"/><circle cx="115.5" cy="8" r="3.1"/></g>`;
const badge = `  <g transform="rotate(-7 143 22)">
    <rect x="123" y="6" width="39" height="32" rx="10" fill="#6639e5"/>
    <path d="M132 15v9a5.4 5.4 0 0 0 10.8 0v-9m9 0v14" fill="none" stroke="white" stroke-width="4.5" stroke-linecap="round"/>
  </g>`;

export const logoArt = `${boat}
${lettering}`;
export const uiLogoArt = `${logoArt}
${badge}`;

export const siteLogo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 44" width="90" height="33" role="img" aria-label="Navii">
${logoArt}
</svg>`;
export const uiLogo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 164 44" width="124" height="33" role="img" aria-label="Navii UI">
${uiLogoArt}
</svg>`;

export const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 0 44 44" width="64" height="64">${boat}</svg>`;
export const touchIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-7 -6 56 56" width="180" height="180">
  <rect x="-7" y="-6" width="56" height="56" fill="#fffefb"/>
${boat}
</svg>`;
