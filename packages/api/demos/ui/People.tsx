'use client';

import { useContext, useRef, useState } from 'react';
import { Navii, selectAvatar } from '@usenavii/react';
import { Avatar as Root, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { AvatarMotion, filterPeople, type Person } from '../people-picker/PeoplePicker.js';
import './People.css';

export function EmailAddress({ email }: { email: string }) {
  const split = email.lastIndexOf('@') + 1;
  return <small title={email}>{email.slice(0, split)}<wbr/>{email.slice(split)}</small>;
}

export function Avatar({ user, size = 64, square = false }: {
  user: Person; size?: number; square?: boolean;
}) {
  const animated = useContext(AvatarMotion);
  const options = user.job ? { job: user.job } : {};
  const { bodyFrom } = selectAvatar(user.id, options).palette;
  return <Root className="nv-face" data-animated={animated} role="img" aria-label={user.name} title={user.name}
    style={{ width: size, height: 'auto', aspectRatio: 1, borderRadius: square ? '24%' : '50%' }}>
    {user.photo && <AvatarImage key={user.photo} src={user.photo} alt="" />}
    <AvatarFallback style={{ background: `color-mix(in srgb, ${bodyFrom} 40%, white)`, borderRadius: 'inherit' }}>
      <Navii as="img" animated={animated} seed={user.id} size={size} {...options} />
    </AvatarFallback>
  </Root>;
}

export function AvatarGroup({ users, limit = 4 }: { users: Person[]; limit?: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const visible = users.slice(0, Math.max(0, limit));
  const more = users.length - visible.length;

  return <div className="nv-group" role="group" aria-label="Members">
    {visible.map(user => <Avatar key={user.id} user={user} size={48} />)}
    {more > 0 && <>
      <button type="button" className="nv-more" aria-haspopup="dialog"
        aria-label={`+${more} more, view all ${users.length} members`}
        onClick={() => { setOpen(true); dialog.current?.showModal(); }}>+{more}</button>
      <dialog className="nv-members" ref={dialog} aria-label="All members" onClose={() => setOpen(false)}
        onKeyDown={event => {
          if (event.key === 'Escape') { event.preventDefault(); dialog.current?.close(); }
        }}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div>
          <header>Members ({users.length})
            <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>×</button>
          </header>
          {open && <TeamDirectory users={users} compact />}
        </div>
      </dialog>
    </>}
  </div>;
}

export function TeamDirectory({ users, compact = false }: { users: Person[]; compact?: boolean }) {
  const [query, setQuery] = useState('');
  const results = filterPeople(users, query);

  return <div className="nv-directory" data-compact={compact}>
    <label>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
      </svg>
      <input type="search" placeholder="Search team" aria-label="Search team"
        value={query} onChange={event => setQuery(event.target.value)} />
      <span role="status" aria-label="Matches">{results.length}</span>
    </label>
    <ul tabIndex={0} aria-label="Team members" key={query}>
      {results.map(user => <li key={user.id}>
        <span aria-hidden="true"><Avatar user={user} size={compact ? 28 : 38} /></span>
        <span>{user.name}<small>{user.email}</small></span>
        {!compact && <span>{user.department}</span>}
      </li>)}
      {!results.length && <li>{users.length ? 'No matches' : 'No members yet'}</li>}
    </ul>
  </div>;
}
