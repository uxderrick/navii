'use client';

import { useRef, useState } from 'react';
import { Avatar } from './People.js';
import type { Person } from '../people-picker/PeoplePicker.js';
import './Selection.css';

type SelectionProps = { users: Person[]; compact?: boolean };

function Contact({ user }: { user: Person }) {
  return <span className="ns-contact">
    <span aria-hidden="true"><Avatar user={user} size={32}/></span>
    <span>{user.name}<small>{user.email}</small></span>
  </span>;
}

function matchesContact(user: Person, query: string) {
  return (user.name + ' ' + user.email).toLowerCase().includes(query.trim().toLowerCase());
}

function Suggestions({ users, onPick }: { users: Person[]; onPick: (person: Person) => void }) {
  return <div className="ns-results">
    {users.map(person => <button key={person.id} type="button" onClick={() => onPick(person)}>
      <Contact user={person}/><span aria-hidden="true">+</span>
    </button>)}
    {!users.length && <small role="status">No matches</small>}
  </div>;
}

type Recipients = Record<'To' | 'Cc', Person[]>;

export function RecipientPicker({ users, compact, defaultValue, onChange }: SelectionProps & {
  defaultValue?: Recipients; onChange?: (value: Recipients) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState<Recipients>(defaultValue ?? { To: [], Cc: [] });
  const [field, setField] = useState<keyof Recipients>('To');
  const [query, setQuery] = useState('');
  const selected = [...value.To, ...value.Cc];
  const matches = users.filter(user => !selected.some(item => item.id === user.id) && matchesContact(user, query));

  function update(key: keyof Recipients, list: Person[]) {
    const next = { ...value, [key]: list };
    setValue(next);
    setField(key);
    setQuery('');
    input.current?.focus();
    onChange?.(next);
  }

  return <div className="ns-card" data-compact={!!compact}>
    {(['To', 'Cc'] as const).map(key => <div key={key} className="ns-line">
      <button type="button" aria-pressed={field === key}
        onClick={() => { setField(key); input.current?.focus(); }}>{key}</button>
      {value[key].map(user => <button type="button" key={user.id} aria-label={'Remove ' + user.email + ' from ' + key}
        onClick={() => update(key, value[key].filter(item => item.id !== user.id))}>
        {user.email} ×
      </button>)}
    </div>)}
    <input ref={input} type="search" value={query} placeholder={'Add to ' + field} aria-label={'Add to ' + field}
      onChange={event => setQuery(event.target.value)}/>
    <Suggestions key={query} users={matches} onPick={user => update(field, [...value[field], user])}/>
  </div>;
}

export function Mentions({ users, compact, defaultValue = '', onChange, onMention }: SelectionProps & {
  defaultValue?: string; onChange?: (text: string) => void; onMention?: (person: Person) => void;
}) {
  const editor = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(defaultValue);
  const [caret, setCaret] = useState(defaultValue.length);
  const token = text.slice(0, caret).match(/(?:^|\s)@([^\s@]*)$/)?.[1];
  const matches = token === undefined ? [] : users.filter(user => matchesContact(user, token));

  function insert(person?: Person) {
    const start = token === undefined ? caret : caret - token.length - 1;
    const prefix = text.slice(0, start);
    const handle = person ? '@' + person.email.split('@')[0] + ' ' : '@';
    const before = prefix + (prefix && !/\s$/.test(prefix) ? ' ' : '') + handle;
    const next = before + text.slice(caret);
    setText(next);
    setCaret(before.length);
    onChange?.(next);
    if (person) onMention?.(person);
    requestAnimationFrame(() => {
      editor.current?.focus();
      editor.current?.setSelectionRange(before.length, before.length);
    });
  }

  return <div className="ns-card" data-compact={!!compact}>
    <textarea ref={editor} rows={compact ? 2 : 3} aria-label="Message" placeholder="Write a message…" value={text}
      onSelect={event => setCaret(event.currentTarget.selectionStart)}
      onChange={event => {
        setText(event.target.value);
        setCaret(event.target.selectionStart);
        onChange?.(event.target.value);
      }}/>
    <button type="button" className="ns-mention" onClick={() => insert()}>@ Mention</button>
    {token !== undefined && <Suggestions key={token} users={matches} onPick={insert}/>}
  </div>;
}

const teamRoles = {
  Admin: 'Manage members and settings',
  Editor: 'Create and edit projects',
  Viewer: 'View projects only',
};
type TeamRole = keyof typeof teamRoles;

export function RoleSelector({ users, compact, defaultValue = 'Viewer', onChange }: SelectionProps & {
  defaultValue?: TeamRole; onChange?: (role: TeamRole) => void;
}) {
  const [role, setRole] = useState(defaultValue);
  return <div className="ns-card" data-compact={!!compact} role="group" aria-label="Team role">
    {users[0] && <Contact user={users[0]}/>}
    {(Object.keys(teamRoles) as TeamRole[]).map(option =>
      <button key={option} className="ns-role" type="button" aria-pressed={role === option}
        onClick={() => { setRole(option); onChange?.(option); }}>
        <span>{option}{!compact && <small>{teamRoles[option]}</small>}</span>
        <span aria-hidden="true"/>
      </button>)}
  </div>;
}

type Access = { comment: boolean; edit: boolean; invite: boolean };
const accessLabels = { comment: 'Add comments', edit: 'Edit files', invite: 'Invite others' };

export function Permissions({ users, compact, defaultValue, onChange }: SelectionProps & {
  defaultValue?: Access; onChange?: (value: Access) => void;
}) {
  const [access, setAccess] = useState<Access>(defaultValue ?? { comment: true, edit: true, invite: false });
  return <div className="ns-card" data-compact={!!compact} role="group" aria-label="Project permissions">
    {users[0] && <Contact user={users[0]}/>}
    {(Object.keys(accessLabels) as (keyof Access)[]).map(key =>
      <button key={key} type="button" role="switch" aria-checked={access[key]} onClick={() => {
        const next = { ...access, [key]: !access[key] };
        setAccess(next);
        onChange?.(next);
      }}>{accessLabels[key]}<span aria-hidden="true"/></button>)}
  </div>;
}
