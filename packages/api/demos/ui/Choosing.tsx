'use client';

import { useRef, useState } from 'react';
import { Avatar } from './People.js';
import { filterPeople, type Person } from '../people-picker/PeoplePicker.js';
import './Choosing.css';

type ChoosingProps = { users: Person[]; compact?: boolean };

export function TeamPicker({ users, compact, onChange }: ChoosingProps & {
  onChange?: (teams: string[], members: Person[]) => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const teams = [...new Set(users.map(user => user.department))];
  const matches = teams.filter(team => team.toLowerCase().includes(query.trim().toLowerCase()));
  function toggle(team: string) {
    const next = selected.includes(team) ? selected.filter(name => name !== team) : [...selected, team];
    setSelected(next);
    onChange?.(next, users.filter(user => next.includes(user.department)));
  }
  const count = selected.filter(team => teams.includes(team)).length;
  return <div className="nchoose" data-compact={compact}>
    <input type="search" aria-label="Find teams" placeholder="Find teams" value={query} onChange={e => setQuery(e.target.value)}/>
    <div className="nchoose-list">
      {!matches.length && <small role="status">No teams found</small>}
      {matches.map(team => {
        const members = users.filter(user => user.department === team);
        return <button key={team} type="button" aria-pressed={selected.includes(team)} onClick={() => toggle(team)}>
          <span className="nchoose-stack" aria-hidden="true">
            {members.slice(0, compact ? 1 : 3).map(user => <Avatar key={user.id} user={user} size={30}/>)}
          </span>
          <span>{team} · {members.length}</span>
        </button>;
      })}
    </div>
    <output>{count} {count === 1 ? 'team' : 'teams'} selected</output>
  </div>;
}

function ChoicePerson({ user, compact }: { user: Person; compact: boolean }) {
  return <>
    <span aria-hidden="true"><Avatar user={user} size={compact ? 28 : 36}/></span>
    <span>{user.name}<small>{user.email}</small></span>
  </>;
}

export function PeopleCommandMenu({ users, compact = false, onOpen }: ChoosingProps & {
  onOpen?: (person: Person) => void;
}) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<Person>();
  const [message, setMessage] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const matches = filterPeople(users, query);
  function choose(person?: Person) {
    setActive(person);
    setMessage('');
    if (!person) input.current?.focus();
  }
  return <div className="nchoose" data-compact={compact} onKeyDown={event => {
    if (event.key === 'Escape') { setQuery(''); choose(); }
    if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    const buttons = Array.from(event.currentTarget.querySelectorAll('button'));
    if (!buttons.length) return;
    event.preventDefault();
    const index = buttons.findIndex(button => button === event.target);
    const next = event.key === 'ArrowDown' ? index + 1 : index < 0 ? buttons.length - 1 : index - 1;
    buttons[(next + buttons.length) % buttons.length]?.focus();
  }}>
    <input ref={input} type="search" aria-label="Find a person" placeholder="Find a person" value={query}
      onChange={e => { setQuery(e.target.value); choose(); }}
      onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && !active) choose(matches[0]); }}/>
    <div className="nchoose-list">
      {active ? <>
        <button type="button" autoFocus onClick={() => choose()}>← <ChoicePerson user={active} compact={compact}/></button>
        <button type="button" onClick={async () => {
          try { await navigator.clipboard.writeText(active.email); setMessage('Email copied'); }
          catch { setMessage('Copy failed'); }
        }}>Copy email</button>
        <button type="button" onClick={() => {
          setMessage([active.job, active.department].filter(Boolean).join(' · '));
          onOpen?.(active);
        }}>View profile</button>
      </> : matches.map(person => <button type="button" key={person.id} onClick={() => choose(person)}>
        <ChoicePerson user={person} compact={compact}/>
      </button>)}
    </div>
    <output>{!matches.length ? 'No matches' : message}</output>
  </div>;
}

export function ReviewerPicker({ users, compact = false, onRequest }: ChoosingProps & {
  onRequest?: (people: Person[]) => void;
}) {
  const [ids, setIds] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [requested, setRequested] = useState(false);
  const matches = filterPeople(users, query);
  const selected = users.filter(user => ids.includes(user.id));
  return <div className="nchoose" data-compact={compact}>
    {!requested && <input type="search" aria-label="Find reviewers" placeholder="Find reviewers"
      value={query} onChange={e => setQuery(e.target.value)}/>}
    <div className="nchoose-list">
      {requested ? selected.map(user => <div key={user.id}><ChoicePerson user={user} compact={compact}/></div>) :
        matches.map(user => <button key={user.id} type="button" aria-pressed={ids.includes(user.id)}
          onClick={() => setIds(ids.includes(user.id) ? ids.filter(id => id !== user.id) : [...ids, user.id])}>
          <ChoicePerson user={user} compact={compact}/>
        </button>)}
      {!requested && !matches.length && <small role="status">No matches</small>}
    </div>
    <button type="button" disabled={!requested && !selected.length} onClick={() => {
      if (!requested) onRequest?.(selected);
      setQuery('');
      setRequested(!requested);
    }}>{requested ? 'Edit reviewers' : 'Request review (' + selected.length + ')'}</button>
  </div>;
}
