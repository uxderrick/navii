export function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// JavaScript callers can supply strings despite the public TypeScript signature.
export function svgSize(size: number | undefined, fallback: number): number {
  return typeof size === 'number' && Number.isFinite(size) && size > 0 ? size : fallback;
}
