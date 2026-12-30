'use client';

import { useRef, useState } from 'react';
import { Avatar } from './People.js';
import type { Person } from '../people-picker/PeoplePicker.js';
import './Identity.css';

type IdentityProps = { users: Person[]; compact?: boolean };

function IdentityRow({ user, size }: { user: Person; size: number }) {
  return <span className="ni-row">
    <span aria-hidden="true"><Avatar user={user} size={size}/></span>
    <span>{user.name}<small>{user.email}</small></span>
  </span>;
}

export function ProfileCard({ users, compact, onCopy }: IdentityProps & { onCopy?: (user: Person) => void }) {
  const [message, setMessage] = useState('');
  const timer = useRef<number | undefined>(undefined);
  const user = users[0];
  if (!user) return null;

  async function copy(person: Person) {
    try {
      await navigator.clipboard.writeText(person.email);
      setMessage('Copied');
    } catch { setMessage('Copy failed'); return; }
    finally {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setMessage(''), 2000);
    }
    onCopy?.(person);
  }
  return <div className="ni-card ni-profile" data-compact={!!compact}>
    <IdentityRow user={user} size={compact ? 42 : 76}/>
    {!compact && <small>{[user.job, user.department].filter(Boolean).join(' · ')}</small>}
    <button className="ni-action" type="button" aria-live="polite" onClick={() => copy(user)}>{message || 'Copy email'}</button>
  </div>;
}

export function AccountSwitcher({ users, compact, onSwitch }: IdentityProps & { onSwitch?: (user: Person) => void }) {
  const [id, setId] = useState<string>();
  const selected = users.find(user => user.id === id) ?? users[0];
  return <div className="ni-card" role="group" aria-label="Switch account" data-compact={!!compact}>
    <strong>Switch account</strong>
    <div className="ni-accounts">
      {users.map(user => <button type="button" key={user.id} aria-pressed={user === selected}
        onClick={() => { setId(user.id); onSwitch?.(user); }}>
        <IdentityRow user={user} size={compact ? 28 : 40}/>
        {user === selected && <span aria-hidden="true">✓</span>}
      </button>)}
      {!selected && <small>No accounts</small>}
    </div>
  </div>;
}

const presenceColors = { Available: '#148353', Away: '#d99115', Busy: '#dc4666', Offline: '#898697' };
type Presence = keyof typeof presenceColors;

export function PresenceSelector({ users, compact, onChange }: IdentityProps & { onChange?: (status: Presence) => void }) {
  const [status, setStatus] = useState<Presence>('Available');
  return <div className="ni-card" data-compact={!!compact}>
    {users[0] && <IdentityRow user={users[0]} size={compact ? 36 : 48}/>}
    <div className="ni-presence" role="group" aria-label="Availability">
      {(Object.keys(presenceColors) as Presence[]).map(value =>
        <button type="button" key={value} aria-pressed={value === status}
          onClick={() => { setStatus(value); onChange?.(value); }}>
          <span style={{ backgroundColor: presenceColors[value] }}/>{value}
        </button>)}
    </div>
  </div>;
}

export function InviteMembers({ users, compact, onChange }: IdentityProps & { onChange?: (emails: string[]) => void }) {
  const [emails, setEmails] = useState<string[]>([]);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);

  function update(next: string[]) {
    setEmails(next);
    setError('');
    input.current?.focus();
    onChange?.(next);
  }
  return <form className="ni-card" data-compact={!!compact} aria-label="Invite members" onSubmit={event => {
    event.preventDefault();
    const email = input.current!.value.trim().toLowerCase();
    if (users.some(user => user.email.toLowerCase() === email)) return setError('Already a member');
    if (emails.includes(email)) return setError('Already added');
    input.current!.value = '';
    update([email, ...emails]);
  }}>
    <div className="ni-title"><strong>Invite members</strong>
      {!compact && users.slice(0, 3).map(user => <Avatar key={user.id} user={user} size={28}/>)}
    </div>
    <div className="ni-field">
      <input ref={input} type="email" aria-label="Email address" placeholder="name@company.com" required
        onChange={() => setError('')} aria-invalid={!!error}/>
      <button className="ni-action" type="submit">Add</button>
    </div>
    {error && <small role="alert">{error}</small>}
    {!!emails.length && <ul aria-label="Pending invites">{emails.map(email =>
      <li key={email}>{email}<button type="button" aria-label={'Remove ' + email}
        onClick={() => update(emails.filter(item => item !== email))}>×</button></li>)}</ul>}
  </form>;
}
