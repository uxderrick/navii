import type { AccessoryId, EyeStyleId, MouthStyleId } from '../types.js';
import type { Pack } from './types.js';
import { createRng } from '../prng.js';

export const professionsPack: Pack = {
  id: 'professions',
  name: 'Professions',
  description: 'Mascots with tools and uniforms for different jobs.',
  emoji: '💼',
  picks: {
    body: ['orb'], antenna: ['none'], topper: ['none'], background: ['none'],
    eyes: ['round', 'dot', 'wide'], mouth: ['smile'], accessory: ['none'],
  },
};

// Keep this order stable for pack-only selections.
export const professions = {
  'developer': { palette: 'violet', eyes: 'dot', mouth: 'smile', accessory: 'glasses' },
  'chef': { palette: 'peach', eyes: 'wink', mouth: 'grin', accessory: 'blush' },
  'construction-worker': { palette: 'sky', eyes: 'round', mouth: 'smile', accessory: 'freckles' },
  'doctor': { palette: 'mint', eyes: 'dot', mouth: 'smile', accessory: 'blush' },
  'customer-support': { palette: 'rose', eyes: 'wide', mouth: 'smile', accessory: 'none' },
  'photographer': { palette: 'amber', eyes: 'wink', mouth: 'smile', accessory: 'freckles' },
  'data-analyst': { palette: 'mint', eyes: 'dot', mouth: 'smile', accessory: 'glasses' },
  'it-technician': { palette: 'amber', eyes: 'wink', mouth: 'grin', accessory: 'freckles' },
  'product-manager': { palette: 'violet', eyes: 'round', mouth: 'smile', accessory: 'blush' },
  'cybersecurity-analyst': { palette: 'sky', eyes: 'dot', mouth: 'smile', accessory: 'glasses' },
  'nurse': { palette: 'rose', eyes: 'round', mouth: 'grin', accessory: 'blush' },
  'dentist': { palette: 'aqua', eyes: 'wink', mouth: 'smile', accessory: 'none' },
  'pharmacist': { palette: 'lavender', eyes: 'dot', mouth: 'smile', accessory: 'glasses' },
  'surgeon': { palette: 'teal', eyes: 'wide', mouth: 'grin', accessory: 'none' },
  'electrician': { palette: 'indigo', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'mechanic': { palette: 'coral', eyes: 'dot', mouth: 'smile', accessory: 'freckles' },
  'plumber': { palette: 'cyan', eyes: 'wink', mouth: 'grin', accessory: 'none' },
  'carpenter': { palette: 'peach', eyes: 'round', mouth: 'smile', accessory: 'freckles' },
  'designer': { palette: 'fuchsia', eyes: 'dot', mouth: 'smile', accessory: 'glasses' },
  'artist': { palette: 'lime', eyes: 'wink', mouth: 'grin', accessory: 'blush' },
  'filmmaker': { palette: 'plum', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'musician': { palette: 'amber', eyes: 'squint', mouth: 'smile', accessory: 'blush' },
} as const satisfies Record<string, {
  palette: string; eyes: EyeStyleId; mouth: MouthStyleId; accessory: AccessoryId;
}>;

export type Profession = keyof typeof professions;
export const PROFESSION_IDS = Object.freeze(Object.keys(professions) as Profession[]);

const aliases = new Map<string, Profession>([
  ['software engineer', 'developer'], ['software developer', 'developer'],
  ['frontend engineer', 'developer'], ['frontend developer', 'developer'],
  ['backend engineer', 'developer'], ['backend developer', 'developer'],
  ['full stack developer', 'developer'], ['full stack engineer', 'developer'],
  ['web developer', 'developer'], ['mobile developer', 'developer'], ['programmer', 'developer'],
  ['cook', 'chef'], ['sous chef', 'chef'], ['pastry chef', 'chef'],
  ['builder', 'construction-worker'], ['physician', 'doctor'], ['general practitioner', 'doctor'],
  ['customer service representative', 'customer-support'], ['support agent', 'customer-support'],
  ['customer support specialist', 'customer-support'], ['customer support agent', 'customer-support'],
  ['wedding photographer', 'photographer'], ['data scientist', 'data-analyst'],
  ['business intelligence analyst', 'data-analyst'], ['it support', 'it-technician'],
  ['help desk technician', 'it-technician'], ['product owner', 'product-manager'],
  ['security analyst', 'cybersecurity-analyst'], ['security engineer', 'cybersecurity-analyst'],
  ['registered nurse', 'nurse'], ['rn', 'nurse'], ['nurse practitioner', 'nurse'],
  ['orthodontist', 'dentist'], ['clinical pharmacist', 'pharmacist'], ['neurosurgeon', 'surgeon'],
  ['auto mechanic', 'mechanic'], ['automotive technician', 'mechanic'],
  ['product designer', 'designer'], ['graphic designer', 'designer'], ['ux designer', 'designer'],
  ['ui designer', 'designer'], ['ui ux designer', 'designer'], ['ux ui designer', 'designer'],
  ['illustrator', 'artist'], ['painter', 'artist'], ['videographer', 'filmmaker'],
  ['film director', 'filmmaker'], ['singer', 'musician'], ['guitarist', 'musician'],
  ['android developer', 'developer'], ['ios developer', 'developer'], ['devops engineer', 'developer'],
  ['line cook', 'chef'], ['executive chef', 'chef'],
  ['bricklayer', 'construction-worker'], ['site foreman', 'construction-worker'],
  ['cardiologist', 'doctor'], ['pediatrician', 'doctor'], ['family physician', 'doctor'],
  ['customer care agent', 'customer-support'], ['call center representative', 'customer-support'], ['customer service advisor', 'customer-support'],
  ['photojournalist', 'photographer'], ['portrait photographer', 'photographer'],
  ['bi analyst', 'data-analyst'], ['analytics engineer', 'data-analyst'], ['reporting analyst', 'data-analyst'],
  ['desktop support technician', 'it-technician'], ['systems administrator', 'it-technician'], ['network administrator', 'it-technician'],
  ['product lead', 'product-manager'], ['product director', 'product-manager'],
  ['soc analyst', 'cybersecurity-analyst'], ['information security specialist', 'cybersecurity-analyst'], ['penetration tester', 'cybersecurity-analyst'],
  ['icu nurse', 'nurse'], ['licensed practical nurse', 'nurse'],
  ['endodontist', 'dentist'], ['periodontist', 'dentist'],
  ['hospital pharmacist', 'pharmacist'], ['community pharmacist', 'pharmacist'],
  ['orthopedic surgeon', 'surgeon'], ['cardiac surgeon', 'surgeon'],
  ['electrical installer', 'electrician'], ['electrical technician', 'electrician'],
  ['diesel mechanic', 'mechanic'], ['vehicle technician', 'mechanic'],
  ['pipefitter', 'plumber'], ['drainage technician', 'plumber'],
  ['joiner', 'carpenter'], ['cabinetmaker', 'carpenter'],
  ['visual designer', 'designer'], ['interaction designer', 'designer'],
  ['animator', 'artist'], ['sculptor', 'artist'],
  ['cinematographer', 'filmmaker'], ['video editor', 'filmmaker'],
  ['pianist', 'musician'], ['drummer', 'musician'],
]);

// Match whole words only. "Developer" alone also describes non-software jobs.
const keywords = new Map<string, Profession>([
  ...PROFESSION_IDS.filter(id => id !== 'developer').map(id => [id.replaceAll('-', ' '), id] as const),
  ...[...aliases].filter(([term]) => !['support agent', 'builder', 'painter'].includes(term)),
  ['frontend', 'developer'], ['backend', 'developer'], ['full stack', 'developer'],
  ['help desk', 'it-technician'], ['technical support', 'it-technician'],
  ['customer service', 'customer-support'], ['customer care', 'customer-support'],
  ['cybersecurity', 'cybersecurity-analyst'], ['information security', 'cybersecurity-analyst'],
  ['data analytics', 'data-analyst'], ['product management', 'product-manager'],
  ['graphic design', 'designer'], ['ux design', 'designer'],
]);

/** Free text never becomes markup. Unknown jobs use the neutral outfit. */
export function chooseProfession(seed: string, job: string): Profession | undefined {
  if (!job) return createRng('professions:' + seed).pick(PROFESSION_IDS);
  const title = job.normalize('NFKC').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
    .replace(/^(?:(?:senior|sr|junior|jr|lead|principal|staff|associate|head|chief|freelance) )+/, '')
    .replace(/ (?:i|ii|iii|iv|[1-4])$/, '')
    .replace(/\b(front|back) end\b/g, '$1end')
    .replace(/\bcyber security\b/g, 'cybersecurity');
  const exact = PROFESSION_IDS.find(id => id.replaceAll('-', ' ') === title) ?? aliases.get(title);
  if (exact) return exact;

  const words = ` ${title} `;
  let match: Profession | undefined;
  for (const [term, role] of keywords) {
    if (!words.includes(` ${term} `)) continue;
    // Mixed roles should not depend on dictionary order.
    if (match && match !== role) return undefined;
    match = role;
  }
  return match;
}
