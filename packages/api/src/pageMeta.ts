import { siteCards } from './og.js';
import { site } from './registry.js';

export const galleryCards = new Map([
  ['/packs', { file: 'packs.png', alt: 'Five Navii avatar packs, from Accra Gallery to Nairobi Matatu' }],
  ['/professions', { file: 'professions.png', alt: 'Navii pilot, chef, developer, doctor and construction worker' }],
  ['/docs/packs', { file: 'packs-guide.png', alt: 'Navii Packs guide with an Office Bright avatar and code example' }],
  ['/docs/professions', { file: 'professions-guide.png', alt: 'Navii Professions guide with a pilot avatar and code example' }],
]);

function escape(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
}

export function pageMeta(path: string, title: string, summary: string, cover?: string, alt = 'Navii mascot avatars', socialImage?: string) {
  const url = escape(site + path);
  const card = galleryCards.get(path);
  const preview = siteCards.get(path.slice(1));
  const file = card?.file ?? (preview ? path.slice(1) + '.png' : null);
  const image = escape(site + (socialImage ?? (cover ? '/resources/' + cover : file ? '/og/' + file : '/og.png')));
  const imageAlt = escape(card?.alt ?? (preview ? 'Navii mascots for ' + preview.title : alt));
  const label = escape(title + ' | Navii');
  const description = escape(summary);
  return `<title>${label}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Navii">
<meta property="og:title" content="${label}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:alt" content="${imageAlt}">
<meta property="og:image:width" content="${cover ? 1920 : 1200}">
<meta property="og:image:height" content="${cover ? 1080 : 630}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${label}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${imageAlt}">`;
}
