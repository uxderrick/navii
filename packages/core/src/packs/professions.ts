import type { AccessoryId, EyeStyleId, MouthStyleId } from '../types.js';
import type { Pack } from './types.js';
import { isAdditionalSoftwareTitle } from './softwareTitles.js';
import { matchTechnologyTitle } from './technologyTitles.js';
import { isStudentTitle } from './studentTitles.js';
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
  'teacher': { palette: 'mint', eyes: 'dot', mouth: 'smile', accessory: 'glasses' },
  'lawyer': { palette: 'violet', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'accountant': { palette: 'amber', eyes: 'dot', mouth: 'smile', accessory: 'glasses' },
  'judge': { palette: 'coral', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'real-estate-agent': { palette: 'sky', eyes: 'wink', mouth: 'smile', accessory: 'none' },
  'banker': { palette: 'teal', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'pilot': { palette: 'sky', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'flight-attendant': { palette: 'rose', eyes: 'round', mouth: 'smile', accessory: 'blush' },
  'police-officer': { palette: 'violet', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'firefighter': { palette: 'amber', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'soldier': { palette: 'lime', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'astronaut': { palette: 'aqua', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'scientist': { palette: 'violet', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'architect': { palette: 'coral', eyes: 'dot', mouth: 'smile', accessory: 'glasses' },
  'civil-engineer': { palette: 'sky', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'veterinarian': { palette: 'rose', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'farmer': { palette: 'lime', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'footballer': { palette: 'mint', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'actor': { palette: 'violet', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'journalist': { palette: 'coral', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'content-creator': { palette: 'aqua', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'dj': { palette: 'amber', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'writer': { palette: 'rose', eyes: 'dot', mouth: 'smile', accessory: 'glasses' },
  'barber': { palette: 'mint', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'hairdresser': { palette: 'lavender', eyes: 'wink', mouth: 'smile', accessory: 'none' },
  'tailor': { palette: 'coral', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'delivery-rider': { palette: 'amber', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'cashier': { palette: 'sky', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'student': { palette: 'mint', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'developer-data': { palette: 'violet', eyes: 'dot', mouth: 'smile', accessory: 'glasses' },
  'developer-designer': { palette: 'fuchsia', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'data-engineer': { palette: 'mint', eyes: 'round', mouth: 'smile', accessory: 'none' },
  'qa-engineer': { palette: 'amber', eyes: 'dot', mouth: 'smile', accessory: 'none' },
  'cloud-devops': { palette: 'sky', eyes: 'round', mouth: 'smile', accessory: 'none' },
} as const satisfies Record<string, {
  palette: string; eyes: EyeStyleId; mouth: MouthStyleId; accessory: AccessoryId;
}>;

export type Profession = keyof typeof professions;
export const PROFESSION_IDS = Object.freeze(Object.keys(professions) as Profession[]);

// Keep existing pack-only seeds stable. Explicit titles can select every role.
const seededRoles = PROFESSION_IDS.slice(0, 22);

export const PROFESSION_GROUPS = {
  'Technology': ['developer', 'developer-data', 'developer-designer', 'data-engineer', 'qa-engineer', 'cloud-devops', 'data-analyst', 'it-technician', 'product-manager', 'cybersecurity-analyst'],
  'Health and science': ['doctor', 'nurse', 'dentist', 'surgeon', 'pharmacist', 'veterinarian', 'scientist'],
  'Education, law and business': ['teacher', 'student', 'lawyer', 'judge', 'accountant', 'banker', 'real-estate-agent'],
  'Aviation and public service': ['pilot', 'flight-attendant', 'astronaut', 'police-officer', 'firefighter', 'soldier'],
  'Engineering and trades': ['architect', 'civil-engineer', 'construction-worker', 'electrician', 'mechanic', 'plumber', 'carpenter', 'farmer'],
  'Arts, media and sport': ['artist', 'designer', 'photographer', 'filmmaker', 'musician', 'dj', 'actor', 'journalist', 'writer', 'content-creator', 'footballer'],
  'Services': ['chef', 'customer-support', 'barber', 'hairdresser', 'tailor', 'delivery-rider', 'cashier'],
} as const satisfies Record<string, readonly Profession[]>;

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

export const additionalTitles = {
  'teacher': ['lecturer', 'educator', 'schoolteacher', 'tutor', 'teaching assistant', 'professor'],
  'lawyer': ['attorney', 'barrister', 'solicitor', 'legal counsel', 'public defender', 'prosecutor'],
  'accountant': ['auditor', 'bookkeeper', 'chartered accountant', 'cpa', 'tax preparer', 'accounts officer'],
  'judge': ['magistrate', 'justice of the peace', 'chief justice', 'court justice', 'district judge', 'judicial officer'],
  'real-estate-agent': ['realtor', 'estate agent', 'property agent', 'real estate broker', 'property consultant', 'letting agent'],
  'banker': ['bank teller', 'investment banker', 'bank manager', 'personal banker', 'loan officer', 'bank officer'],
  'pilot': ['aviator', 'airline captain', 'first officer', 'airline pilot', 'commercial pilot', 'helicopter pilot'],
  'flight-attendant': ['cabin crew', 'air hostess', 'flight steward', 'flight stewardess', 'cabin attendant', 'cabin crew member'],
  'police-officer': ['police constable', 'policeman', 'policewoman', 'detective', 'sheriff', 'patrol officer'],
  'firefighter': ['fire fighter', 'fireman', 'firewoman', 'fire officer', 'fire captain', 'fire marshal'],
  'soldier': ['infantryman', 'army officer', 'infantry soldier', 'military officer', 'service member', 'army private'],
  'astronaut': ['cosmonaut', 'taikonaut', 'space explorer', 'mission specialist', 'spacewalker', 'payload specialist'],
  'scientist': ['research scientist', 'laboratory scientist', 'chemist', 'biologist', 'physicist', 'lab researcher'],
  'architect': ['building architect', 'architectural designer', 'landscape architect', 'architectural drafter', 'architectural technologist', 'project architect'],
  'civil-engineer': ['structural engineer', 'site engineer', 'transportation engineer', 'geotechnical engineer', 'bridge engineer', 'highway engineer'],
  'veterinarian': ['vet', 'veterinary doctor', 'veterinary surgeon', 'animal doctor', 'animal health practitioner', 'small animal vet'],
  'farmer': ['crop grower', 'rancher', 'agricultural worker', 'farm worker', 'agriculturist', 'farm manager'],
  'footballer': ['football player', 'soccer player', 'professional footballer', 'goalkeeper', 'soccer goalkeeper', 'football striker'],
  'actor': ['actress', 'stage actor', 'film actor', 'voice actor', 'voice actress', 'thespian'],
  'journalist': ['reporter', 'news anchor', 'correspondent', 'broadcast journalist', 'newsreader', 'newscaster'],
  'content-creator': ['influencer', 'youtuber', 'vlogger', 'streamer', 'podcaster', 'digital creator'],
  'dj': ['disc jockey', 'disk jockey', 'deejay', 'radio dj', 'club dj', 'mobile dj'],
  'writer': ['author', 'novelist', 'copywriter', 'screenwriter', 'poet', 'blogger'],
  'barber': ['barbershop owner', 'master barber', 'mens hair stylist', 'barber stylist', 'barber apprentice', 'barbing specialist'],
  'hairdresser': ['hair stylist', 'hairstylist', 'hair braider', 'hair colorist', 'hair colourist', 'salon stylist'],
  'tailor': ['seamstress', 'dressmaker', 'sewist', 'garment maker', 'sewing machinist', 'alterations specialist'],
  'delivery-rider': ['courier', 'delivery driver', 'dispatch rider', 'bike messenger', 'food delivery rider', 'parcel carrier'],
  'cashier': ['checkout operator', 'checkout clerk', 'retail cashier', 'checkout assistant', 'till operator', 'store cashier'],
} as const satisfies Partial<Record<Profession, readonly string[]>>;

for (const [role, titles] of Object.entries(additionalTitles)) {
  for (const title of titles) aliases.set(title, role as Profession);
}

// Match whole words only. "Developer" alone also describes non-software jobs.
const keywords = new Map<string, Profession>([
  ...PROFESSION_IDS.filter(id => !['developer', 'architect', 'scientist', 'student',
    'developer-data', 'developer-designer', 'data-engineer', 'qa-engineer', 'cloud-devops'].includes(id)).map(id => [id.replaceAll('-', ' '), id] as const),
  ...[...aliases].filter(([term]) => !['support agent', 'builder', 'painter', 'vet', 'streamer', 'first officer'].includes(term)),
  ['frontend', 'developer'], ['backend', 'developer'], ['full stack', 'developer'],
  ['help desk', 'it-technician'], ['technical support', 'it-technician'],
  ['customer service', 'customer-support'], ['customer care', 'customer-support'],
  ['cybersecurity', 'cybersecurity-analyst'], ['information security', 'cybersecurity-analyst'],
  ['data analytics', 'data-analyst'], ['product management', 'product-manager'],
  ['graphic design', 'designer'], ['ux design', 'designer'],
]);

// A technology alone is not a job. Only accept a developer title when the
// entire remaining description consists of known software terms.
const softwareSpecialties = new Set([
  'fullstack', 'web', 'mobile', 'app', 'application', 'desktopapplication', 'ui', 'ux',
  'javascript', 'js', 'typescript', 'java', 'javaee', 'python', 'php',
  'c', 'dotnet', 'swift', 'kotlin', 'ruby', 'rust', 'golang', 'scala',
  'django', 'laravel', 'rails', 'rubyonrails', 'react', 'reactjs', 'reactnative',
  'angular', 'vue', 'vuejs', 'nuxt', 'nextjs', 'nodejs', 'flutter', 'android', 'ios',
  'mern', 'mernstack', 'meanstack', 'wordpress', 'shopify', 'unity', 'gameengine',
  'blockchain', 'smartcontract', 'ai', 'ml', 'machinelearning', 'deeplearning',
  'ar', 'vr', 'devops', 'softwaredevelopment',
]);

const compact = (phrase: string) => phrase.replaceAll(' ', '');

function matchTechnicalTitle(title: string): Profession | undefined {
  if (title === 'it tech' || title === 'technology support analyst') return 'it-technician';
  if (title === 'software development intern' || isAdditionalSoftwareTitle(title)) return 'developer';

  const words = title
    .replace(/ (?:intern|remote|home office)$/, '')
    .replace(/\bwebdeveloper\b/g, 'web developer')
    .replace(/\b(?:dot net|(?:node|next) js|(?:mern|mean) stack|react native|ruby on rails)\b/g, compact)
    .replace(/\b(?:game engine|smart contract|(?:machine|deep) learning|software development|desktop application)\b/g, compact)
    .split(' ');

  if (!softwareSpecialties.has(words[0]!)) return undefined;
  // An application engineer may work in manufacturing. A mobile engineer
  // may service equipment. Require a software qualifier for those titles.
  if (words.length === 2 && words[1] === 'engineer' &&
      (words[0] === 'application' || words[0] === 'mobile')) return undefined;

  // Fullstack, like the existing "full stack" keyword, is also a role.
  let hasRole = false;
  for (const [index, word] of words.entries()) {
    if (word === 'developer' || word === 'engineer' || word === 'dev' || word === 'fullstack') hasRole = true;
    else if (word === 'and' && softwareSpecialties.has(words[index + 1] ?? '')) continue;
    else if (!softwareSpecialties.has(word)) return undefined;
  }
  return hasRole ? 'developer' : undefined;
}

/** Free text never becomes markup. Unknown jobs use the neutral outfit. */
export function chooseProfession(seed: string, job: string): Profession | undefined {
  if (!job) return createRng('professions:' + seed).pick(seededRoles);
  const normalized = job.normalize('NFKC').toLowerCase()
    .replace(/(^|\s)\.net\b/g, '$1dotnet')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const title = normalized
    .replace(/^(?:(?:senior|sr|junior|jr|lead|principal|staff|associate|head|chief(?! justice\b)|freelance) )+/, '')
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
    if (match && match !== role) return matchTechnologyTitle(title);
    match = role;
  }
  // Preserve existing single-role matches before considering new specialties.
  return match ?? matchTechnologyTitle(title) ?? (isStudentTitle(title) ? 'student' : matchTechnicalTitle(title));
}
