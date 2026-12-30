'use client';

import { useRef, useState } from 'react';
import { Avatar } from './People.js';
import type { Person } from '../people-picker/PeoplePicker.js';
import './Profiles.css';

type ProfileProps = { users: Person[]; compact?: boolean };

export function UserBadge({ users, compact, user = users[0] }: ProfileProps & { user?: Person }) {
  const [expanded, setExpanded] = useState(false);
  if (!user) return null;
  return <button type="button" className="nu-profile nu-badge" data-compact={!!compact}
    aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
    <span aria-hidden="true"><Avatar user={user} size={compact ? 28 : 38}/></span>
    <span>{user.name}{expanded && <small>{user.email}</small>}</span>
    {!compact && !expanded && <span className="nu-team">{user.department}</span>}
  </button>;
}

type HeaderProps = ProfileProps & {
  user?: Person;
  followed?: boolean;
  onFollowChange?: (user: Person, following: boolean) => void;
};

export function ProfileHeader({ users, compact, user = users[0], followed, onFollowChange }: HeaderProps) {
  const [following, setFollowing] = useState<Set<string>>(new Set());
  if (!user) return null;
  const person = user;
  const active = followed ?? following.has(person.id);

  function toggle() {
    const next = new Set(following);
    if (active) next.delete(person.id);
    else next.add(person.id);
    setFollowing(next);
    onFollowChange?.(person, !active);
  }

  return <div className="nu-profile nu-header" data-compact={!!compact}>
    <span aria-hidden="true"><Avatar user={person} size={compact ? 52 : 84}/></span>
    <div className="nu-summary">
      <div><strong>{person.name}</strong>
        <small>{[person.job, person.department].filter(Boolean).join(' · ')}</small>
      </div>
      <button type="button" aria-label={'Follow ' + person.name} aria-pressed={active} onClick={toggle}>
        {active ? 'Following' : '+ Follow'}
      </button>
    </div>
  </div>;
}

type ChartProps = ProfileProps & {
  managerById?: Readonly<Record<string, string>>;
  rootId?: string;
  onNavigate?: (manager: Person) => void;
};

function ChartMember({ user, compact }: { user: Person; compact: boolean }) {
  return <>
    <span aria-hidden="true"><Avatar user={user} size={compact ? 28 : 38}/></span>
    <span title={user.email}>{user.name}<small>{user.job || user.department}</small></span>
  </>;
}

export function OrganisationChart({ users, compact = false, managerById, rootId, onNavigate }: ChartProps) {
  const [current, setCurrent] = useState<string>();
  const heading = useRef<HTMLDivElement>(null);
  const byId = new Map(users.map(user => [user.id, user]));
  const root = byId.get(rootId ?? '') ?? users[0];
  if (!root) return null;

  // Without a reporting map, lay out the sample people in groups of three.
  const teams = new Map<string, Person[]>();
  const managers = new Map<string, Person>();
  const ordered = [root, ...users.filter(user => user.id !== root.id)];
  ordered.forEach((user, index) => {
    if (!index) return;
    const manager = managerById ? byId.get(managerById[user.id] ?? '') : ordered[Math.floor((index - 1) / 3)];
    if (!manager || manager.id === user.id) return;
    managers.set(user.id, manager);
    if (!teams.has(manager.id)) teams.set(manager.id, []);
    teams.get(manager.id)!.push(user);
  });
  const leader = byId.get(current ?? '') ?? root;
  const parent = managers.get(leader.id);
  const reports = teams.get(leader.id) ?? [];

  function show(person: Person) {
    setCurrent(person.id);
    heading.current?.focus();
    onNavigate?.(person);
  }

  return <div className="nu-profile nu-chart" data-compact={compact}>
    {parent && <button className="nu-up" type="button" onClick={() => show(parent)}>↑ {parent.name}</button>}
    <div className="nu-lead" ref={heading} tabIndex={-1} aria-live="polite">
      <ChartMember user={leader} compact={compact}/>
    </div>
    <ul key={leader.id} aria-label={'Direct reports of ' + leader.name}>
      {reports.map(user => {
        const count = teams.get(user.id)?.length;
        return <li key={user.id}>
          {count ? <button type="button" aria-label={user.name + ' · ' + user.email + ' · ' + count + ' direct reports'} onClick={() => show(user)}>
            <ChartMember user={user} compact={compact}/>
            <span className="nu-team" aria-label={count + ' direct reports'}>{count} →</span>
          </button> : <div><ChartMember user={user} compact={compact}/></div>}
        </li>;
      })}
    </ul>
  </div>;
}
