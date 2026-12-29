// Inputs have already passed through the shared title normalizer. Keep
// spelling corrections local so they cannot trigger broad keyword matches.
const developerRoles = [
  /^(?:ai agent(?: automation)?|web and digital systems|software and (?:devops|fullstack)) developer$/,
  /^certified (?:vue|nuxt|vue nuxt) developer$/,
  /^developer (?:c|python|c python) embedded$/,
  /^(?:fullstack|mern stack) developer (?:next js(?: mongodb)?|mongodb|ai ml interest)$/,
  /^(?:python|shopify|react|software|web|dot net) developer(?: (?:senior|junior) developer)?$/,
  /^webmaster web dev(?:eloper)?$/,
  /^programador(?: junior| senior)?$/,
];

// Accept combinations of explicit software roles only. Each part has to
// match, including any trailing specialty. Unknown roles stay neutral.
const softwareRole = /^(?:python developer|machine learning engineer|react developer|frontend developer|software developer|web app developer)\b/;

export function isAdditionalSoftwareTitle(title: string): boolean {
  const corrected = title
    .replace(/\b(?:devoloper|developper)\b/g, 'developer')
    .replace(/\b(?:sofware|softrware)\b/g, 'software')
    .replace(/\bpythoon\b/g, 'python')
    .replace(/\bfrone end\b/g, 'frontend');

  if (developerRoles.some(pattern => pattern.test(corrected))) return true;

  let rest = corrected.replace(/^computer engineering graduate (?:19|20)\d{2} /, '');
  let roles = 0;
  while (softwareRole.test(rest)) {
    roles++;
    rest = rest.replace(softwareRole, '').trimStart();
    if (rest === '' || rest === 'react native') return roles >= 2;
    rest = rest.replace(/^(?:junior|senior) /, '');
  }
  return false;
}
