import { useLayoutEffect, useState } from 'react';
import { PeoplePicker, type Person } from '../people-picker/PeoplePicker.js';
import { TeamDirectory } from '../ui/People.js';
import { ProfileCard } from '../ui/Identity.js';
import { InboxPage } from '../ui/pages/InboxPage.js';
import { BoardPage } from '../ui/pages/BoardPage.js';
import { CommentThread, Reactions } from '../ui/Collaboration.js';
import type { examples } from '../../src/landingTemplates.js';

type Props = { example: typeof examples[number]; urls: string[]; seed: string };

function Picker({ users }: { users: Person[] }) {
  const [selected, setSelected] = useState([users[0]!.id]);
  useLayoutEffect(() => {
    const chips = document.querySelector('#app-demo .pp-chosen');
    if (chips) chips.scrollTop = chips.scrollHeight;
  }, [selected.length]);
  return <PeoplePicker variant="multiple" users={users} inline defaultOpen
    value={selected.flatMap(id => users.filter(user => user.id === id))}
    onChange={next => setSelected(next.map(person => person.id))}/>;
}

export function previewPeople({ example, urls, seed }: Props) {
  return example.people.map(({ name, job, detail }, index) => {
    const display = index ? name : seed;
    const alias = display.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');
    return {
      name: display, ...(example.id !== 'profile' && { job }), department: detail, photo: urls[index]!,
      id: String(index), email: (index ? alias : 'me.' + (alias || 'navii')) + '@example.com',
    };
  });
}

export function Preview(props: Props) {
  const users = previewPeople(props);
  const { example } = props;
  switch (example.id) {
    case 'inbox': return <InboxPage users={users}/>;
    case 'board': return <BoardPage users={users}/>;
    case 'picker': return <Picker users={users}/>;
    case 'team': return <TeamDirectory users={users}/>;
    case 'profile': return <ProfileCard users={users}/>;
    case 'chat': return <div className="app-thread">
      <CommentThread users={users} author={users[0]!}
        initial={users.map(author => ({ author, text: author.department }))}/>
      <Reactions users={users} compact/>
    </div>;
    default: throw new Error('Unknown app example');
  }
}
