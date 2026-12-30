import { useState } from 'react';
import { PeoplePicker, type Person } from '../people-picker/PeoplePicker.js';
import { AvatarGroup, TeamDirectory } from '../ui/People.js';
import { ProfileCard } from '../ui/Identity.js';
import { ReviewerPicker } from '../ui/Choosing.js';
import { CommentThread } from '../ui/Collaboration.js';
import type { examples } from '../../src/landingTemplates.js';

type Props = { example: typeof examples[number]; urls: string[] };

function Picker({ users }: { users: Person[] }) {
  const [selected, setSelected] = useState([users[0]!.id]);
  return <PeoplePicker variant="multiple" users={users} inline defaultOpen
    value={users.filter(user => selected.includes(user.id))}
    onChange={next => setSelected(next.map(person => person.id))}/>;
}

export function Preview({ example, urls }: Props) {
  const users = example.people.map(({ name, job, detail }, index) => ({
    name, job, department: detail, photo: urls[index]!,
    id: name, email: name.toLowerCase().replace(' ', '.') + '@example.com',
  }));
  switch (example.id) {
    case 'picker': return <Picker users={users}/>;
    case 'team': return <TeamDirectory users={users}/>;
    case 'review': return <ReviewerPicker users={users}/>;
    case 'profile': return <ProfileCard users={users}/>;
    case 'group': return <AvatarGroup users={users} limit={3}/>;
    case 'chat': return <CommentThread users={users} key={urls[0]}
      initial={users.map(author => ({ author, text: author.department }))}/>;
    default: throw new Error('Unknown app example');
  }
}
