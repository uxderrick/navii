import { build, createAvatar, selectAvatar } from '@usenavii/core';

export function face(seed, options = {}) {
  const { body, palette, eyes, mouth, accessory } = selectAvatar(seed || 'demo', options);
  return { seed, body, paletteId: palette.id, eyes, mouth, accessory };
}

// Both the visual editor and exported snippets use this one set of parameters.
export function avatar(s) {
  const { body, eyes, mouth, accessory, paletteId, background, size, animated, job } = s;
  const seed = s.seed || 'demo';
  const parts = { body, eyes, mouth, accessory };
  const output = { size, ...(animated ? { animated: true } : {}) };
  const query = new URLSearchParams({ size: String(size) });
  if (animated) query.set('animated', '1');
  if (s.pack) {
    const options = { ...output, packs: [s.pack] };
    query.set('packs', s.pack);
    for (const [param, value] of Object.entries({ background, mood: s.packMood })) {
      if (value && value !== 'auto') {
        options[param] = value;
        query.set(param, value);
      }
    }
    return {
      svg: createAvatar(seed, options), options, seed,
      path: '/avatar/' + encodeURIComponent(seed).replaceAll('%25', '%2525') + '.svg?' + query,
    };
  }
  if (job) {
    // Setting even the default palette explicitly skips a seeded draw and changes scale and hue.
    const options = { ...output, job, professionParts: { classic: true, ...parts } };
    if (paletteId !== face(seed).paletteId) {
      options.paletteId = paletteId;
      query.set('palette', paletteId);
    }
    if (background && background !== 'auto') {
      options.background = background;
      query.set('background', background);
    }
    for (const [key, value] of Object.entries({
      job,
      identity: 'classic',

      ...parts,
    }))
      query.set(key, value);
    return {
      svg: createAvatar(seed, options),
      path: '/avatar/' + encodeURIComponent(seed).replaceAll('%25', '%2525') + '.svg?' + query,
      options,
      seed,
    };
  }
  const spec = {
    ...parts,
    palette: paletteId,
    background: background === 'auto' ? selectAvatar(seed).background : background,
  };
  for (const key of [
    'topper',
    'antenna',
    'outfit',
    'hueShift',
    'bodyScale',
    'eyeGapShift',
    'mouthCurveScale',
    'antennaTilt',
  ]) {
    if (s[key] !== undefined) spec[key] = s[key];
  }
  for (const [key, value] of Object.entries(spec)) query.set(key, String(value));
  return { svg: build(spec, output), path: '/build/render?' + query, spec, options: output };
}
