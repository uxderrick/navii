import type { Person, Search } from './PeoplePicker.js';
import { filterPeople } from './PeoplePicker.js';

export const users: Person[] = [
  ['Ama Mensah','ama','Design','Designer'],
  ['Alex Kim','alex.kim','Engineering','Developer'],
  ['Mina Park','mina','Marketing','Artist'],
  ['Alex Kim','alex.design','Design','Photographer'],
  ['Kojo Adu','kojo','Data','Data analyst'],
  ['Nora Silva','nora','Product','Product manager'],
  ['Leo Cruz','leo','Support','Customer support'],
  ['Zoe Chen','zoe','Engineering','Developer'],
  ['Sam Okafor','sam','Education','Teacher'],
  ['Eli Ford','eli','Design','Designer'],
].map(([name, id, department, job]) => ({
  id: id!, name: name!, department: department!, job: job!, email: id+'@example.com',
}));

// Simulate latency locally. No search input or directory data leaves the browser.
export const delayedSearch: Search = async (query, signal) => {
  await new Promise<void>(resolve => setTimeout(resolve, 420));
  signal.throwIfAborted();
  return filterPeople(users, query);
};
