import type { Person, Selection, Variant } from './PeoplePicker.js';
import { users } from './sample.js';

export type Simulation = 'none' | 'slow' | 'broken';

export const initial: Record<Variant, Selection[]> = {
  single: [], multiple: users.slice(0,2), mention: users.slice(2,3),
  stack: users.slice(0,4), permissions: users.slice(0,1),
};

export function exampleFiles(variant: Variant, value: Selection[], dark: boolean, simulation: Simulation) {
  const directory: Person[] = simulation === 'broken'
    ? users.map(user => ({ ...user, photo: 'data:image/png;base64,AAAA' })) : users;
  const sample = 'export const users: Person[] = ' + JSON.stringify(directory, null, 2) + ';';
  const slow = simulation === 'slow';
  const example = `'use client';
import { useState } from 'react';
import { PeoplePicker, type Selection${slow ? ', filterPeople' : ''} } from './PeoplePicker';
import { users } from './sample';

export default function Example() {
  const [value, setValue] = useState<Selection[]>(${JSON.stringify(value, null, 2)});
  return <PeoplePicker users={users} value={value}
    onChange={setValue} variant="${variant}" currentUserId="ama"
    inline${variant === 'single' && value.length ? '' : ' defaultOpen'}${dark ? ' dark' : ''}${slow ? `
    search={async (query, signal) => {
      await new Promise(resolve => setTimeout(resolve, 420));
      signal.throwIfAborted();
      return filterPeople(users, query);
    }}` : ''} />;
}`;
  return { 'Example.tsx': example, 'sample.ts': "import type { Person } from './PeoplePicker';\n" + sample };
}
