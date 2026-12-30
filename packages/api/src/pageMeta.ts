import { site } from './registry.js';

function escape(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
}

export function pageMeta(path: string, title: string, summary: string, cover?: string, alt = 'Navii mascot avatars') {
  const url = escape(site + path);
  const image = escape(site + (cover ? '/resources/' + cover : '/og.png'));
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
<meta property="og:image:alt" content="${escape(alt)}">
<meta property="og:image:width" content="${cover ? 1920 : 1200}">
<meta property="og:image:height" content="${cover ? 1080 : 630}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${label}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${escape(alt)}">`;
}
