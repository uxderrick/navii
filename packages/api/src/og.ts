import { readFile } from 'node:fs/promises';
import { createAvatar, type AvatarOptions } from '@usenavii/core';
import { svgToPng } from './raster.js';
import { LruCache } from './middleware/lruCache.js';

type Card = { title: string; logo?: string; pack?: string; job?: string };
export const siteCards = new Map<string, Card>([
  ['builder', { title: 'Avatar Builder' }],
  ['integrations', { title: 'Integrations' }],
  ['partners', { title: 'Partners' }],
  ['resources', { title: 'Free resources' }],
  ['blog', { title: 'Release notes' }],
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
const washes = ['#ffe7b9', '#ccf6ec', '#e5dcff', '#ffdeea', '#dcecff'];

function frame(content: string, color = '#fffefa') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="${color}"/>${content}</svg>`;
}

function text(value: string, x: number, y: number, size: number, color = '#211e29', align = 'start') {
  const safe = value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  return `<text x="${x}" y="${y}" text-anchor="${align}" font-family="Arial, DejaVu Sans, sans-serif" font-size="${size}" font-weight="700" letter-spacing="${-size * .055}" fill="${color}">${safe}</text>`;
}

function mascot(seed: string, options: AvatarOptions = {}) {
  return createAvatar(seed, { size: 400, background: 'none', ...options });
}

// Isolate each avatar's SVG gradients and masks from the rest of the card.
function image(data: string | Buffer, x: number, y: number, size: number, type = 'svg+xml') {
  return `<image x="${x}" y="${y}" width="${size}" height="${size}" href="data:image/${type};base64,${Buffer.from(data).toString('base64')}"/>`;
}

function brand(x: number) {
  return `<clipPath id="brand"><circle cx="${x + 34}" cy="76" r="34"/></clipPath><g clip-path="url(#brand)">` +
    image(createAvatar('navii', { size: 400 }), x, 42, 68) + '</g>' + text('navii', x + 79, 93, 48);
}

export function ogSvg(card: Card = { title: 'A face for every user.' }, logo?: Buffer) {
  const cast = ['artist', 'chef', 'developer', 'pilot', 'doctor', 'musician', 'teacher', 'astronaut', 'designer', 'photographer', 'nurse'];
  const start = [...card.title].reduce((n, c) => n + c.charCodeAt(0), 0);
  const row = washes.map((wash, i) => {
    const offset = i - 2;
    const job = cast[(start + i * 3) % cast.length]!;
    const options = card.pack ? { packs: [card.pack] } :
      i === 2 && card.job ? { job: card.job } :
      i === 1 || i === 4 ? {} : { job };
    const art = i === 2 && logo
      ? image(logo, -79, -79, 158, card.logo?.endsWith('.png') ? 'png' : 'svg+xml')
      : image(mascot(card.title + i, options), -108, -108, 216);
    return `<g transform="translate(${600 + offset * 218} ${402 + offset ** 2 * 13}) rotate(${offset * 7})">
      <rect x="-114" y="-114" width="228" height="228" rx="58" stroke="white" stroke-width="9" fill="${i === 2 && logo ? '#f3f2f7' : wash}"/>${art}</g>`;
  }).join('');
  return frame(brand(503) + text(card.title, 600, 238, Math.min(124, 1590 / card.title.length), '#211e29', 'middle') + row);
}

export function guideSvg(title: string, seed: string, options: AvatarOptions, subtitle = 'Docs', date = '') {
  const lines = title.split('\n');
  const size = Math.min(date ? 53 : 100, 910 / Math.max(...lines.map(line => line.length)));
  const heading = lines.map((line, i) => text(line, 74, 309 + (i - lines.length + 1) * 60, size)).join('');
  return frame(brand(74) + heading + text(subtitle, 74, 405, 76, '#653be2') +
    text(date, 74, 498, 35, '#514b62') +
    `<g transform="translate(920 315) rotate(8)"><rect x="-201" y="-201" width="402" height="402" rx="101" fill="#c9f4e7" stroke="white" stroke-width="14"/>
    ${image(mascot(seed, options), -190, -190, 380)}</g>`, '#f1ecff');
}

export async function ogPng(key = 'home', doc?: Card, subtitle = 'Docs'): Promise<Uint8Array | null> {
  const hit = cache.get(key);
  if (hit) return hit;
  const card = siteCards.get(key);
  if (!doc && !card && key !== 'home') return null;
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
