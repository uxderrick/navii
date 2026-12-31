import { selectAvatar, type AvatarOptions } from '@usenavii/core';

export function toolOptions(params: URLSearchParams): AvatarOptions {
  const job = params.get('job');
  const pack = params.get('packs');
  if (job) return { job, professionParts: { classic: true } };
  return pack ? { packs: [pack] } : {};
}

export function toolAvatar(name: string, options: AvatarOptions) {
  const spec = selectAvatar(name, options);
  // Setting the background before selection also changes the seeded features.
  if (!options.packs) spec.background = 'none';
  return spec;
}

export function toolSnippet(name: string, options: AvatarOptions) {
  const properties = Object.entries(options).map(([key, value]) =>
    `  ${key}: ${JSON.stringify(value)}`).join(',\n');
  const settings = properties ? `, {\n${properties}\n}` : '';
  const background = options.packs ? '' : "\nface.background = 'none';";
  return `import { selectAvatar, renderAvatar }
  from '@usenavii/core';

const face = selectAvatar(${JSON.stringify(name)}${settings});${background}
const svg = renderAvatar(face);`;
}
