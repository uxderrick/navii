// Each unit is one pixel of the harbour sprite. Offset the joints between rows.
export function avatarPlatform(shelf = false) {
  return `<svg class="dock" viewBox="0 0 140 31"${shelf ? ' preserveAspectRatio="none"' : ''} shape-rendering="crispEdges" aria-hidden="true">
  <path fill="#4c2850" opacity=".1" d="M11 24h118v3h-10v2H21v-2H11z"/>
  <path fill="#51294c" d="M14 4h112v2h3v2h3v2h3v2h3v10h-3v2H5v-2H2V12h3v-2h3V8h3V6h3z"/>
  <path fill="#b25b48" d="M4 14h132v7H4z"/>
  <path fill="#df8044" d="M4 15h132v3H4z"/>
  <path fill="#803b40" d="M5 20h130v2H5zM34 15h2v6h-2zm56 0h2v6h-2z"/>
  <path fill="#ffa951" d="M15 6h110v1h2v2h3v2h3v2H7v-2h3V9h3V7h2z"/>
  <path fill="#ffcd72" d="M15 6h110v1H15zm-4 3h118v2H11zm-5 4h128v2H6z"/>
  <path fill="#b85c3c" d="M12 8h116v1H12zm-4 3h124v1H8zm26 1h2v2h-2zm57 0h2v2h-2zM51 6h2v2h-2zm47 0h2v2h-2zM23 9h2v2h-2zm51 0h2v2h-2zm40 0h2v2h-2z"/>
  <path fill="#ffe699" d="M9 13h17v1H9zm29 0h6v1h-6zm77 0h13v1h-13zm-87-3h10v1H28zm68 0h9v1h-9z"/>
  <path fill="#843849" d="M10 17h2v2h-2zm19 0h2v2h-2zm10 0h2v2h-2zm46 0h2v2h-2zm10 0h2v2h-2zm33 0h2v2h-2z"/>
  <path fill="#fda358" d="M15 18h9v1h-9zm30-1h19v1H45zm23 2h12v1H68zm33-2h20v1h-20z"/>
  <path fill="#602640" opacity=".23" d="M47 7h46v1h8v3h-8v1H47v-1h-8V8h8z"/>
</svg>`;
}
