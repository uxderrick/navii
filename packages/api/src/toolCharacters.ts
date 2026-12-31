const artist = `
  <path fill="#312340" d="M8 7h3V5h5V2h3v2h-1v1h5v1h3v2h2v3h-4v1H12v1H7v-2H5V9h3z"/>
  <path fill="#594169" d="M10 7h4V6h7v1h-6v1h-5z"/>
  <path fill="#7a4a52" d="M22 29h-3v-3h2v-3h2v-3h2v-3h2v-3h2v4h-2v3h-2v3h-2v3h-1z"/>
  <path fill="#ff7851" d="M26 15v-4h2V9h2V7h1v7h-2v1z"/>
  <path fill="#fff" d="M25 17v-2h4v2h-2v1z"/>
  <path fill="#784349" d="M1 23h2v-2h9v1h3v4h-3v2h2v3H4v-1H1z"/>
  <path fill="#ffdda4" d="M2 24h2v-2h7v1h3v2h-3v4h2v1H5v-1H2z"/>
  <path fill="#ee5061" d="M4 24h2v2H4z"/><path fill="#5551bc" d="M8 23h2v2H8z"/>
  <path fill="#26989a" d="M5 27h2v2H5z"/>`;
const developer = `
  <path fill="#302342" d="M3 14h2V9h2V7h2V5h4V4h7v1h4v2h2v2h2v5h2v7h-5V10h-2V8h-3V7h-8v1h-2v2H8v11H3z"/>
  <path fill="#6642a2" d="M4 15h2v5H4zm23 0h2v5h-2z"/>
  <path fill="#302342" d="M7 22h19v8H7z"/>
  <path fill="#756389" d="M5 30h23v1H5zM8 23h17v1H8z"/>
  <path fill="#94ffd5" d="M13 25h1v1h-1v1h1v1h-1v-1h-1v-1h1zm6 0h1v1h1v1h-1v1h-1v-1h1v-1h-1zm-3 0h1v2h-1v2h-1v-2h1z"/>`;

const sailor = `
  <path fill="#35305a" d="M5 6h3V4h5V2h7v2h5v2h3v5H5zM9 11h16v2H9z"/>
  <path fill="#fffaf1" d="M6 6h3V5h4V3h7v2h4v1h3v4H6z"/>
  <path fill="#27479b" d="M14 5h5v4h-5zM10 25h3v2h7v-2h3v4H10z"/>
  <path fill="#ffcb47" d="M16 5h1v3h-1zM15 6h3v1h-3z"/>`;
const nurse = `
  <path fill="#523758" d="M8 3h17v5h-2v4H10V8H8zM8 24h3v3h10v-3h3v4h-3v2H11v-2H8z"/>
  <path fill="#fff" d="M9 4h15v3h-2v4H11V7H9z"/>
  <path fill="#df3959" d="M15 5h3v5h-3zM14 6h5v3h-5z"/>
  <path fill="#b3efe8" d="M9 24h2v3H9zm12 0h2v3h-2zm-10 3h10v2H11z"/>`;

const characters = {
  artist: ['#7aba43', '#ade568', artist],
  developer: ['#8c59df', '#bc8dff', developer],
  sailor: ['#e1872b', '#ffcb53', sailor],
  nurse: ['#df5178', '#ff90a9', nurse],
} as const;

export function toolCharacter(role: keyof typeof characters) {
  const [shade, face, accessory] = characters[role];
  return `<svg class="tool-character" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="${shade}" d="M12 6h9v2h4v3h2v4h1v7h-2v4h-4v2H11v-2H7v-4H5v-8h2v-4h2V8h3z"/>
    <path fill="${face}" d="M12 7h9v2h3v3h2v8h-2v3h-4v2H11v-2H8v-4H6v-5h2v-4h4z"/>
    <path fill="#342139" d="M12 15h2v3h-2zm7 0h2v3h-2zm-5 4h1v1h3v-1h1v1h-1v1h-3v-1h-1z"/>
    <path fill="#ff9a9a" d="M9 18h3v1H9zm12 0h3v1h-3z"/>
    ${accessory}
  </svg>`;
}
