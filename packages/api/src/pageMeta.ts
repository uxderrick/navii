import { socialImage } from './socialImage.js';
import { siteCards } from './og.js';
import { site } from './registry.js';

export const galleryCards = new Map([
  ['/packs', { file: 'packs.png', alt: 'Five Navii avatar packs, from Accra Gallery to Nairobi Matatu' }],
  ['/professions', { file: 'professions.png', alt: 'Navii profession avatars with a developer in the center' }],
  ['/docs/packs', { file: 'packs-guide.png', alt: 'Navii Packs guide with five avatar styles' }],
  ['/docs/professions', { file: 'professions-guide.png', alt: 'Navii Professions guide with a pilot in the center' }],
]);

function escape(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
}

export function pageMeta(path: string, title: string, summary: string, cover?: string | { file: string; width: number; height: number }, alt = 'Navii mascot avatars', imagePath?: string) {
  const url = escape(site + path);
  const card = galleryCards.get(path);
  const preview = siteCards.get(path.slice(1));
  const file = card?.file ?? (preview ? path.slice(1) + '.png' : null);
  const artwork = typeof cover === 'string' ? { file: cover, width: 1920, height: 1080 } : cover;
  const image = escape(site + (artwork ? '/resources/' + artwork.file :
    socialImage(imagePath ?? (file ? '/og/' + file : '/og.png'))));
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
<meta property="og:image:width" content="${artwork?.width ?? 1200}">
<meta property="og:image:height" content="${artwork?.height ?? 630}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${label}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${imageAlt}">`;
}
