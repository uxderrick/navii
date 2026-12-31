// Stepped silhouettes share a 160-unit grid with the two collection cards.
const clouds = `
  <path fill="#fffdf5" opacity=".82" d="M0 32h6v-3h5v-2h8v2h5v3h5v2h6v2H0zM112 39h7v-3h5v-4h6v-2h9v2h4v3h5v2h12v5h-48zM40 48h8v-2h4v-1h9v2h5v2H40z"/>
  <path fill="#fff" opacity=".6" d="M0 39h15v1H0zM22 38h6v1h-6zM104 41h5v1h-5zM126 44h19v1h-19zM148 46h9v1h-9z"/>
  <path fill="#554566" transform="translate(-36 0)" opacity=".65" d="M52 24h2v1h2v1h2v-1h2v-1h2v1h-2v1h-2v1h-2v-1h-2v-1h-2zM64 21h2v1h2v-1h2v1h-2v1h-2v-1h-2z"/>`;

function scene(art: string) {
  return `<svg class="collection-scene" viewBox="0 0 160 128" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">${clouds}${art}</svg>`;
}

export const cove = scene(`
  <path fill="#fff5d0" d="M0 52h8v-3h8v-3h8v3h4v4h6v2H0zM131 22h6v-4h6v-3h9v4h5v3h3v3h-29z"/>
  <path fill="#9386d1" d="M0 76h7v-4h7v3h5v3h6v3h4v2h13v2h28v2h25v-2h21v-2h8v-3h7v-2h6v-4h5v-3h5v3h6v-5h7v25H0z"/>
  <path fill="#7769b6" d="M0 79h9v2h7v3h9v3h14v3h79v-3h12v-2h8v-3h8v-3h7v-4h7v21H0z"/>
  <path fill="#ffefcd" d="M0 91h160v37H0z"/>
  <path fill="#a8b2ec" d="M0 92h160v36H0z"/>
  <path fill="#8297dc" d="M0 93h39v2H21v2H0zM160 94h-43v2h27v1h16zM0 104h17v2H0zM134 109h26v2h-26zM30 118h26v2H30zM94 116h27v2H94z"/>
  <path fill="#fbdded" d="M46 94h69v2H46zM58 99h44v2H58zM5 100h22v1H5zM140 102h16v2h-16zM15 110h20v1H15zM45 115h56v1H45zM68 119h22v2H68zM56 124h43v1H56z"/>
  <path fill="#665298" d="M0 109h6v3h8v3h4v4h9v3h10v3h9v3H0zM160 112h-9v3h-5v4h-9v2h-8v4h-11v3h42z"/>
  <path fill="#493d80" d="M0 116h7v4h7v3h9v3h8v2H0zM160 118h-7v3h-6v4h-9v3h22z"/>
  <path fill="#fffdf1" d="M31 40h2v4h3v2h-3v4h-2v-4h-3v-2h3zM123 54h2v3h3v2h-3v3h-2v-3h-3v-2h3zM106 16h2v2h-2zM44 63h2v2h-2zM136 68h2v2h-2zM18 58h2v2h-2z"/>
`);

export const sunset = scene(`
  <path fill="#fff9ca" d="M73 27h14v2h4v2h3v3h2v4h2v14H62V38h2v-4h2v-3h3v-2h4z"/>
  <path fill="#f6a394" d="M0 74h7v3h6v3h7v2h6v2h9v2h16v2h39v-1h18v-2h8v-3h8v-2h9v-3h7v-2h6v-4h7v-2h7v32H0z"/>
  <path fill="#c78ca4" d="M0 83h9v2h5v3h6v2h10v3h100v-2h9v-3h6v-2h9v-2h6v18H0z"/>
  <path fill="#ffe1ac" d="M0 96h160v32H0z"/>
  <path fill="#f59888" d="M0 97h160v2h-35v1h21v2h14v26H0v-26h20v-1h18v-2H0z"/>
  <path fill="#ffd499" d="M52 99h56v2H52zM62 103h34v1H62zM69 106h30v2H69zM57 110h29v1H57zM76 112h17v1H76zM67 115h22v2H67zM56 119h25v1H56zM73 123h20v1H73zM81 126h5v1h-5z"/>
  <path fill="#c57792" d="M0 105h22v1H0zM29 108h12v1H29zM115 111h14v1h-14zM137 103h23v1h-23zM100 119h14v1h-14zM38 122h11v1H38z"/>
  <path fill="#80547a" d="M0 109h7v3h9v3h5v3h8v2h6v4h11v2h9v2H0zM160 107h-8v4h-4v2h-7v3h-5v4h-7v2h-9v3h-9v3h49z"/>
  <path fill="#533f68" d="M0 115h8v3h7v3h4v2h7v2h5v3H0zM160 113h-6v4h-5v3h-6v3h-7v2h-8v3h32z"/>
  <path fill="#fff9df" d="M43 104h5v1h-5zM110 105h6v1h-6zM32 114h4v1h-4zM99 114h7v1h-7zM53 116h3v1h-3zM87 109h4v1h-4z"/>
`);

export const meadow = scene(`
  <path fill="#9cdbbe" d="M0 60h8v3h5v4h5v4h7v4h9v2h7v2h32v-2h14v-3h9v-2h7v-4h8v-4h8v-4h7v-3h7v3h7v3h5v4h6v3h9v58H0z"/>
  <path fill="#72c397" d="M0 81h11v-3h8v-2h12v2h9v3h8v2h17v3h27v-2h16v-2h13v-2h9v-3h8v-3h9v-2h13v56H0z"/>
  <path fill="#b9e782" d="M0 89h14v3h10v2h17v2h24v2h38v-2h19v-3h19v-3h19v38H0z"/>
  <path fill="#93d477" d="M0 99h17v2h15v2h22v2h30v-2h22v-2h18v-2h18v-3h18v32H0z"/>
  <defs><g id="collection-pine">
    <path fill="#49755b" d="M-1 0h2v24h-4v-3h-6v-2h2v-3h2v-3h-2v-2h2V8h2V5h2z"/>
    <path fill="#439a76" d="M0 0h1v5h2v3h2v3h2v2H5v3h2v3h2v2H0v-3h-4v-2h2v-3h2v-3h-2V8h2z"/>
    <path fill="#67bb73" d="M0 0h1v5h2v3h2v3H2V9H0zM2 14h2v3H2z"/>
  </g></defs>
  <use href="#collection-pine" x="5" y="71"/><use href="#collection-pine" x="14" y="81"/>
  <use href="#collection-pine" x="148" y="76"/><use href="#collection-pine" x="158" y="63"/>
  <path fill="#66bd70" d="M0 107h6v2h6v3h9v3h10v3h13v3h21v3h33v-2h14v-3h19v-4h9v-3h9v-3h11v19H0z"/>
  <path fill="#399466" d="M0 115h4v2h3v-5h2v6h4v4h9v-3h2v4h4v2h14v3H0zM160 115h-6v-4h-2v6h-6v4h-7v-3h-2v5h-10v2h-11v3h44z"/>
  <path fill="#fff9cb" d="M7 109h3v3H7zM16 116h2v2h-2zM33 121h2v2h-2zM114 120h2v2h-2zM151 108h4v3h-4zM132 115h2v2h-2z"/>
  <path fill="#ffac84" d="M5 120h3v3H5zM22 116h3v3h-3zM137 116h3v2h-3zM146 122h3v3h-3z"/>
`);
