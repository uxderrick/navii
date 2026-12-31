function island(side: string) {
  return `<svg class="team-island ${side}" viewBox="0 0 96 70" aria-hidden="true" shape-rendering="crispEdges">
    <path fill="#fff6f8" d="M0 21h8v-4h7v-5h5V9h11v3h5v6h8v3h10v2H0zM57 9h5V6h6V4h8v3h6v2h8v2H57z"/>
    <path fill="#f5dafa" d="M0 23h54v2H20v2H0zM6 29h8v1H6zM57 11h33v1H57z"/>
    <path fill="#8574bb" d="M16 42h51v4h-5v5h-8v6h-5v6h-5v4h-6v-8h-6v-5h-7v-5h-5v-4h-4z"/>
    <path fill="#b199de" d="M19 43h19v6h-5v-3h-6v3h-5v-3h-3zM39 51h4v11h-4zM53 45h5v5h-5z"/>
    <path fill="#568c95" d="M24 39v-6h3v-5h2v-6h3v6h2v5h3v6h11v-8h3v-6h3v-6h2v-6h3v6h2v6h2v6h2v8z"/>
    <path fill="#89c8a3" d="M24 37v-4h3v-5h2v-6h2v9h-2v4h-2v2zM48 36v-5h3v-6h3v-6h2v-6h2v11h-2v5h-2v5h-3v2z"/>
    <path fill="#79bd94" d="M14 43v-4h7v-3h18v2h7v-3h8v2h10v2h5v4h-7v2H49v-2H29v2h-8v-2z"/>
    <path fill="#d7ed97" d="M14 41v-2h7v-3h18v2h7v-3h8v2h10v2H37v-1H25v2h-6v1z"/>
    <path fill="#fff9fb" d="M0 58h9v-5h8v2h6v4h7v2H0zM67 49h6v-3h8v-3h8v4h7v4H67zM72 55h11v1H72z"/>
  </svg>`;
}

export const teamSky = island('west') + island('east');
