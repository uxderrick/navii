import { renderAvatar, renderAvatarInner, selectAvatar, type AvatarOptions } from '@usenavii/core';
import { silhouette } from './raster.js';

// The same 100-unit viewBox is used for every output size. Ignore shadows and
// antialiasing. Keep the limiting dimension at 36px in a 48px image column.
export async function fittedAvatar(seed: string, options: AvatarOptions): Promise<string> {
  const spec = selectAvatar(seed, options);
  if (spec.flat || spec.renderMode === 'workspace-glyph') return renderAvatar(spec, options);

  // Keep the seeded choices. Changing the options before selection can reroll
  // features. Measure only the foreground, with no tile, animation or title.
  // Some antennae extend past the original viewBox and become visible when scaled down.
  const size = 256;
  const units = 160;
  const inset = (units - 100) / 2;
  const parts = renderAvatarInner({ ...spec, background: 'none', bgColor: '' });
  const foreground = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-${inset} -${inset} ${units} ${units}" width="${size}" height="${size}">${parts}</svg>`;
  const pixels = await silhouette(foreground, size);
  let left = size, right = -1, top = size, bottom = -1;
  for (let i = 0; i < size * size; i++) {
    if (pixels[4 * i + 3]! < 150) continue;
    const x = i % size;
    const y = Math.floor(i / size);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  if (right < 0) return renderAvatar(spec, options);
  const extent = Math.max(right - left + 1, bottom - top + 1);
  return renderAvatar({
    ...spec,
    background: options.background ? spec.background : 'ring',
    mascotFrame: {
      x: (left + right + 1) * units / (2 * size) - inset,
      y: (top + bottom + 1) * units / (2 * size) - inset,
      scale: Math.min(1.22, 75 * size / (units * extent)),
    },
  }, options);
}
