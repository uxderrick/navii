'use client';

import { useEffect, useState } from 'react';
import { Avatar } from './People.js';
import type { Person } from '../people-picker/PeoplePicker.js';
import './Presence.css';

type PresenceProps = { users: Person[]; compact?: boolean };

function PresenceFace({ user, compact, online }: { user: Person; compact: boolean; online?: boolean }) {
  return <span className="nv-presence-face" aria-hidden="true" data-online={online}>
    <Avatar user={user} size={compact ? 30 : 42}/>
  </span>;
}

export function OnlineStatus({ users, compact = false, onlineIds }: PresenceProps & {
  onlineIds?: string[];
}) {
  const [only, setOnly] = useState(false);
  const active = new Set(onlineIds ?? users.slice(0, 2).map(user => user.id));
  const online = users.filter(user => active.has(user.id));
  return <div className="nv-presence" data-compact={compact}>
    <div className="nv-presence-row">
      <strong role="status">{online.length} online</strong>
      <button type="button" aria-pressed={only} onClick={() => setOnly(!only)}>Online only</button>
    </div>
    <ul aria-label="Team status" tabIndex={0}>
      {(only ? online : users).map(user => <li key={user.id}>
        <PresenceFace user={user} compact={compact} online={active.has(user.id)}/>
        <span>{user.name}<small title={user.email}>{user.email}</small></span>
        <small>{active.has(user.id) ? 'Online' : 'Offline'}</small>
      </li>)}
    </ul>
  </div>;
}

export function TypingIndicator({ users, compact = false, typing, onTypingChange }: PresenceProps & {
  typing?: boolean; onTypingChange?: (typing: boolean) => void;
}) {
  const [preview, setPreview] = useState(true);
  const active = typing ?? preview;
  const user = users[0];
  if (!user) return null;
  return <div className="nv-presence" data-compact={compact}>
    <div className="nv-presence-row" role="status">
      <PresenceFace user={user} compact={compact}/>
      <span>{user.name}<small>{active ? 'Typing…' : 'Idle'}</small></span>
      {active && <span className="nv-typing" aria-hidden="true"><i/><i/><i/></span>}
    </div>
    {(typing === undefined || onTypingChange) && <button type="button" className="nv-typing-toggle"
      onClick={() => {
        setPreview(!active);
        onTypingChange?.(!active);
      }}>{active ? 'Stop typing' : 'Start typing'}</button>}
  </div>;
}

export function LiveCollaborators({ users, compact = false, onFollow }: PresenceProps & {
  onFollow?: (person: Person | null) => void;
}) {
  const [following, setFollowing] = useState<string | null>(null);
  return <div className="nv-presence" data-compact={compact}>
    <strong>{users.length} here now</strong>
    <ul aria-label="Live collaborators">
      {users.map(user => {
        const selected = following === user.id;
        return <li key={user.id}>
          <PresenceFace user={user} compact={compact}/>
          <span>{user.name}<small title={user.email}>{user.email}</small></span>
          <button type="button" aria-pressed={selected} aria-label={'Follow ' + user.email}
            onClick={() => {
              setFollowing(selected ? null : user.id);
              onFollow?.(selected ? null : user);
            }}>{selected ? 'Following' : 'Follow'}</button>
        </li>;
      })}
    </ul>
  </div>;
}

function elapsedTime(minutes: number) {
  if (minutes < 1) return 'Just now';
  const format = new Intl.RelativeTimeFormat('en', { style: 'short' });
  if (minutes < 60) return format.format(-minutes, 'minute');
  if (minutes < 1440) return format.format(-Math.floor(minutes / 60), 'hour');
  return format.format(-Math.floor(minutes / 1440), 'day');
}

export function LastSeen({ users, compact = false, timestamps, now }: PresenceProps & {
  timestamps?: Record<string, number>; now?: number;
}) {
  const [exact, setExact] = useState(false);
  // Use the same initial markup on the server and client.
  const [mounted, setMounted] = useState<number>();
  useEffect(() => { setMounted(Date.now()); }, []);
  const reference = now ?? mounted;
  return <div className="nv-presence" data-compact={compact}>
    <div className="nv-presence-row">
      <strong>Last seen</strong>
      <button type="button" aria-pressed={exact} onClick={() => setExact(!exact)}>Exact times</button>
    </div>
    <ul aria-label="Last seen" tabIndex={0}>
      {users.map((user, index) => {
        const minutes = 1 + index ** 3 * 7;
        const stamp = timestamps ? timestamps[user.id] : (reference ?? 0) - 60000 * minutes;
        const date = new Date(stamp ?? NaN);
        return <li key={user.id}>
          <PresenceFace user={user} compact={compact}/>
          <span>{user.name}<small title={user.email}>{user.email}</small></span>
          {reference === undefined ? <small>{timestamps ? '…' : elapsedTime(minutes)}</small> :
            isNaN(date.getTime()) ? <small>Unknown</small> :
            <time dateTime={date.toISOString()}>{exact
              ? date.toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short' })
              : elapsedTime(Math.floor((reference - date.getTime()) / 60000))}</time>}
        </li>;
      })}
    </ul>
  </div>;
}
