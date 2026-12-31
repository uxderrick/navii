import { cove, meadow, sunset } from './collectionScenes.js';
import { logoArt, uiLogoArt } from './uiLogo.js';
import { readFile } from 'node:fs/promises';
import { renderAvatar, selectAvatar, type AvatarOptions } from '@usenavii/core';
import { svgToPng } from './raster.js';
import { LruCache } from './middleware/lruCache.js';

type Card = { title: string; caption?: string; packs?: string[]; logo?: string; pack?: string; job?: string };
export const siteCards = new Map<string, Card>([
  ['people-picker', { title: 'People Picker', caption: 'Search, select and assign teammates', job: 'designer' }],
  ['mock-users', { title: 'Mock User Generator', caption: 'Sample profiles for your next prototype' }],
  ['team-directory', { title: 'Team Directory', caption: 'Next.js template', job: 'product-manager' }],
  ['packs', { title: 'Avatar packs', caption: 'One name, many styles', packs: ['accra-gallery', 'lagos-danfo', 'office-bright', 'pastel', 'nairobi-matatu'] }],
  ['packs-guide', { title: 'Avatar packs', caption: 'Documentation', packs: ['office', 'mono', 'office-bright', 'neon', 'earth'] }],
  ['professions', { title: 'Professions', caption: 'Avatars for every role', job: 'developer' }],
  ['professions-guide', { title: 'Professions', caption: 'Documentation', job: 'pilot' }],
  ['builder', { title: 'Avatar Builder', caption: 'Build your own Navii' }],
  ['integrations', { title: 'Integrations', caption: 'Bring Navii into your app' }],
  ['partners', { title: 'Partners' }],
  ['resources', { title: 'Free resources', caption: 'Figma kits   /   Components   /   Templates' }],
  ['blog', { title: 'Release notes', caption: 'What’s new in Navii' }],
  ['privacy', { title: 'Privacy policy', job: 'lawyer' }],
  ['support', { title: 'Support', job: 'customer-support' }],
  ['million', { title: 'Road to a million' }],
  ['gallery', { title: 'Avatar gallery' }],
  ['accra-packs', { title: 'Accra Gallery', pack: 'accra-gallery' }],
  ['lagos-packs', { title: 'Lagos Danfo', pack: 'lagos-danfo' }],
  ['nairobi-packs', { title: 'Nairobi Matatu', pack: 'nairobi-matatu' }],
  ['command-center-packs', { title: 'Command Center', pack: 'command-center' }],
  ['shadcn', { title: 'shadcn/ui', logo: 'shadcn.png' }],
  ['lovable-v0', { title: 'Lovable and v0', logo: 'lovable-v0.svg' }],
  ['makerkit', { title: 'MakerKit', logo: 'makerkit.png' }],
  ['framer', { title: 'Framer', logo: 'framer.svg' }],
  ['nextjs', { title: 'Next.js SaaS Starter', logo: 'nextjs.svg' }],
  ['supabase', { title: 'Supabase', logo: 'supabase.svg' }],
  ['better-auth', { title: 'Better Auth UI', logo: 'better-auth.svg' }],
  ['nuxt-ui', { title: 'Nuxt UI', logo: 'nuxt-ui.svg' }],
  ['filament', { title: 'Filament', logo: 'filament.svg' }],
  ['laravel', { title: 'Laravel', logo: 'laravel.svg' }],
  ['clerk', { title: 'Clerk', logo: 'clerk.svg' }],
  ['appwrite', { title: 'Appwrite', logo: 'appwrite.svg' }],
]);

const cache = new LruCache<string, Uint8Array>(48);

const landscapes = [
  { art: cove, sky: '#b9e2ff' },
  { art: meadow, sky: '#c5ecff' },
  { art: sunset, sky: '#ffd0e8' },
];
const cast = ['artist', 'chef', 'developer', 'pilot', 'doctor', 'musician', 'teacher', 'astronaut', 'designer', 'photographer', 'nurse'];

function label(value: string, baseline: number, size: number, heading = false) {
  const safe = value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  return `<text x="600" y="${baseline}" text-anchor="middle" font-family="Arial, DejaVu Sans, sans-serif"
    font-size="${size}" font-weight="${heading ? 700 : 400}" letter-spacing="${-size * (heading ? .055 : .015)}"
    fill="${heading ? '#211e29' : '#585461'}">${safe}</text>`;
}

// Embedded images keep each mascot's masks and gradients independent.
function image(data: string | Buffer, x: number, y: number, size: number, type = 'svg+xml') {
  return `<image x="${x}" y="${y}" width="${size}" height="${size}" href="data:image/${type};base64,${Buffer.from(data).toString('base64')}"/>`;
}

function landscapeCard(card: Card, seed: string, options: AvatarOptions, ui: boolean, logo?: Buffer) {
  const hash = [...seed].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 0);
  const scene = landscapes[hash % landscapes.length]!;
  const lines = card.title.split('\n');
  const longest = Math.max(...lines.map(line => line.length));
  const size = Math.min(lines.length > 1 ? 52 : 80, Math.floor(1550 / longest));
  const heading = lines.map((line, i) => label(line, lines.length === 1 ? 173 : 133 + i * 56, size, true)).join('');
  const lead = options.job ?? card.job;
  const supporting = cast.filter(job => job !== lead);
  const row = [148, 184, 232, 184, 148].map((size, i) => {
    const pack = card.packs?.[i] ?? card.pack;
    const job = i === 2 && lead ? lead : supporting[(hash + i * 3) % supporting.length]!;
    const spec = selectAvatar(seed + i, {
      ...(pack ? { packs: [pack] } : { job }), ...(i === 2 ? options : {}),
    });
    // Packs can supply a solid plate independent of the seeded background.
    if (spec.renderMode === 'workspace-glyph') spec.bgColor = 'none';
    else delete spec.bgColor;
    spec.background = 'none';
    const avatar = renderAvatar(spec, { size: 400 });
    return image(avatar, 600 + (i - 2) * 218 - size / 2, 562 - size, size);
  }).join('');
  const caption = card.caption ?? (logo ? 'Avatar integration' : card.pack ? 'Avatar pack' : '');
  const brand = logo
    ? `<g transform="translate(496 35)">${logoArt}</g><g transform="translate(40 0)">${label('×', 67, 28)}</g>${image(logo, 661, 35, 44, card.logo?.endsWith('.png') ? 'png' : 'svg+xml')}`
    : `<g transform="translate(${ui ? 518 : 540} 35)">${ui ? uiLogoArt : logoArt}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs><linearGradient id="sky" x2="0" y2="1">
      <stop offset=".32" stop-color="#fffefb"/><stop offset=".82" stop-color="${scene.sky}"/>
    </linearGradient></defs>
    <rect width="1200" height="630" fill="url(#sky)"/>
    ${scene.art.replace('<svg ', '<svg y="-218" width="1200" height="960" ')}
    ${brand}${heading}${caption ? label(caption, lines.length > 1 ? 246 : 230, 25) : ''}${row}
  </svg>`;
}

export function ogSvg(card: Card = { title: 'A face for every user.', caption: 'Free, playful avatars for your apps and designs.' }, logo?: Buffer) {
  return landscapeCard(card, card.title, {}, false, logo);
}

export function guideSvg(title: string, seed: string, options: AvatarOptions, subtitle = 'Docs', date = '') {
  const caption = date ? `${subtitle}   /   ${date}` : subtitle;
  return landscapeCard({ title, caption }, seed, options, seed.startsWith('ui-') || seed === 'ui.png');
}

export async function ogPng(key = 'home', doc?: Card, subtitle = 'Docs'): Promise<Uint8Array | null> {
  const card = siteCards.get(key);
  if (!doc && !card && key !== 'home') return null;
  const hit = cache.get(key);
  if (hit) return hit;
  let logo = card?.logo ? await readFile(new URL(`../public/logos/${card.logo}`, import.meta.url)) : undefined;
  // resvg uses luminance masks. Make the Next.js alpha mask opaque white.
  if (logo && card?.logo === 'nextjs.svg') {
    logo = Buffer.from(logo.toString().replace(/<mask.*?<\/mask>/s, mask => mask.replaceAll('black', 'white')));
  }
  const svg = doc ? guideSvg(doc.title, key, doc.job ? { job: doc.job } : {}, subtitle) : ogSvg(card, logo);
  const png = await svgToPng(svg, 1200);
  cache.set(key, png);
  return png;
}
