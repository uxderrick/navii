function coinStack(x: number, y: number, count: number) {
  const coins = Array.from({ length: count }, (_, i) =>
    `<path transform="translate(0 ${-i * 4})" fill="#ffae28" d="M1 0h16v3H1z"/>`).join('');
  return `<g transform="translate(${x} ${y})">
    <path fill="#68333a" d="M0 4h18v-${count * 4 + 2}H0z"/>
    ${coins}
    <path fill="#fff296" d="M2 3h3v-${count * 4}H2zM8 3h1v-${count * 4}H8z"/>
    <path fill="#e56a23" d="M14 3h3v-${count * 4}h-3z"/>
    <path fill="#ffdf54" transform="translate(0 ${-count * 4})" d="M1 3h2V2h12v1h2v2H1z"/>
  </g>`;
}

const treasure = `
  ${coinStack(21, 35, 6)}${coinStack(8, 39, 4)}${coinStack(34, 39, 3)}
  <path fill="#6b3443" d="M22 27h4v-3h10v3h4v4h2v10h-3v3H23v-3h-3V31h2z"/>
  <path fill="#ffc437" d="M24 28h3v-2h8v2h3v4h2v8h-3v2H24v-2h-2v-8h2z"/>
  <path fill="#fff2a5" d="M24 28h4v-2h7v2h-6v2h-3v4h-2v4h-2v-6h2z"/>
  <path fill="#dd7124" d="M30 29h3v2h2v6h-2v2h-3v-2h-2v-6h2zM37 38h3v2h-3v2H27v-2h10z"/>
  <path fill="#ffd84b" d="M30 32h2v4h-2z"/>
  <path fill="#976120" d="M44 18h3v-3h5v3h3v5h-3v3h-5v-3h-3z"/>
  <path fill="#45bd9a" d="M46 19h2v-2h3v2h2v3h-2v2h-3v-2h-2z"/>
  <path fill="#b4ffdd" d="M47 19h3v2h-3z"/>`;

const delivery = `<g class="delivery">
  <path fill="#562e42" d="M13 10h34v3h3v30H10V13h3z"/>
  <path fill="#c36a40" d="M12 15h36v26H12z"/>
  <path fill="#84403b" d="M16 16h28v21H16z"/>
  <path fill="#e89750" d="M18 17h7v19h-7zm9 0h6v19h-6zm8 0h7v19h-7z"/>
  <path fill="#ffbd64" d="M12 14h36v4H12zm0 24h36v3H12zM12 18h4v20h-4zm32 0h4v20h-4z"/>
  <path fill="#ffe49b" d="M14 12h32v2H14zm-2 3h35v1H12zm1 4h1v16h-1zm3 19h28v1H16z"/>
  <path fill="#653149" d="M14 16h2v2h-2zm30 0h2v2h-2zM14 39h2v2h-2zm30 0h2v2h-2z"/>
  <path fill="#643f94" d="M26 10h8v15h5v3h-3v3h-3v3h-6v-3h-3v-3h-3v-3h5z"/>
  <path fill="#ac83ff" d="M28 11h4v16h4v1h-2v2h-2v2h-4v-2h-2v-2h-2v-1h4z"/>
  <path fill="#e6ccff" d="M28 12h4v2h-4z"/>
</g>`;

const star = `
  <path fill="#733543" d="M27 5h6v4h3v5h2v3h7v2h6v6h-3v3h-3v3h-4v5h2v7h-7v-2h-4v-2h-4v2h-4v2h-7v-7h2v-5h-4v-3h-3v-3H9v-6h6v-2h7v-3h2V9h3z"/>
  <path fill="#ffa829" d="M29 7h2v4h3v5h2v3h8v2h5v3h-3v2h-3v3h-4v8h2v4h-4v-2h-4v-2h-6v2h-4v2h-4v-4h2v-8h-4v-3h-3v-2h-3v-3h5v-2h8v-3h2v-5h3z"/>
  <path fill="#ffdb40" d="M29 7h2v4h2v5h2v4h9v2h2v2h-4v3h-5v8h1v2h-3v-2H25v2h-4v-8h-4v-3h-3v-2h-3v-3h5v-2h8v-3h2v-5h3z"/>
  <path fill="#fff8b1" d="M29 9h2v5h-2v4h-2v3H16v2h-4v-2h4v-2h8v-3h2v-5h3z"/>
  <path fill="#53263d" d="M23 23h3v5h-3zm11 0h3v5h-3zm-7 6h2v1h2v-1h2v2h-2v1h-2v-1h-2z"/>
  <path fill="#ff9073" d="M20 28h4v2h-4zm16 0h4v2h-4z"/>
  <path class="glints" fill="#ec9421" d="M10 7h2v8h-2zM7 10h8v2H7zm41-5h2v6h-2zm-2 2h6v2h-6zm6 25h2v8h-2zm-3 3h8v2h-8z"/>`;

export const achievements = [treasure, delivery, star].map(icon =>
  `<svg viewBox="0 0 60 50" width="108" height="90" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#d39849" opacity=".24" d="M10 43h40v2h-5v2H15v-2h-5z"/>
    ${icon}
  </svg>`);
