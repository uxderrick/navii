import type { Profession } from './professions.js';

const software = /(?:frontend|full stack(?: web)?|software|web|python|fintech software) (?:developer|dev|engineer)/;
const softwarePrefix = new RegExp('^' + software.source + ' ');
const softwareSuffix = new RegExp(' ' + software.source + '$');

// Only complete titles qualify. Never extract a technology from a skills
// list or silently discard a third job, an aspiration or a former role.
export function matchTechnologyTitle(title: string): Profession | undefined {
  if (title === 'big data engineer') return 'data-engineer';
  if (/^(?:software qa engineer|qa lead sdet|quality assurance engineer)$/.test(title)) return 'qa-engineer';
  if (/^(?:cloud (?:application engineer|engineer|solutions architect)|devops (?:practitioner|engineer)|k8s specialist devops and cloud engineer)$/.test(title)) return 'cloud-devops';

  if (title === 'software data engineer' || title === 'software and data engineer') return 'developer-data';
  if (title === 'python developer data scientist full stack developer') return 'developer-data';

  // Both sides must be explicit roles, in either order.
  const pair = title.replace(/^i am a /, '').replace(/ and /, ' ');
  const rest = softwarePrefix.test(pair) ? pair.replace(softwarePrefix, '') : pair.replace(softwareSuffix, '');
  if (rest === pair) return undefined;
  if (/^data (?:analyst|scientist|engineer)$/.test(rest)) return 'developer-data';
  if (/^(?:(?:ui|ux|uiux|ui ux|product|graphic) )?designer$/.test(rest)) return 'developer-designer';
  return undefined;
}
