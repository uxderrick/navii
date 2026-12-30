'use client';

import { useRef, useState } from 'react';
import { Avatar, EmailAddress } from '../People.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './TeamRoster.css';

export type TeamAccess = { role: 'Admin' | 'Editor' | 'Viewer'; status: 'Active' | 'Suspended' | 'Removed' };
type TeamMember = { user: Person; access: TeamAccess; index: number };
const teamRoles = ['Admin', 'Editor', 'Viewer'] as const;
const teamActivity = ['Active now', '5 min ago', '12 min ago', 'Active now', '1 hour ago', 'Yesterday', '3 hours ago', 'Yesterday', '2 days ago', '4 days ago'];

function TeamMenu<T extends string>({ label, value, options, choose }: {
  label: string; value: string; options: readonly T[]; choose: (value: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  function close() { setOpen(false); trigger.current?.focus(); }
  return <div className="nt-menu" onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }} onKeyDown={event => { if (event.key === 'Escape') close(); }}>
    <button type="button" ref={trigger} aria-label={label + ', ' + value} aria-expanded={open}
      onClick={event => { event.currentTarget.focus(); setOpen(!open); }}>{value}
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16"><path fill="none" stroke="currentColor" strokeWidth="1.6" d="m4 6 4 4 4-4"/></svg>
    </button>
    {open && <div role="group" aria-label={label}>
      {options.map(option => <button key={option} type="button" aria-pressed={value === option}
        onMouseDown={event => event.preventDefault()} onClick={() => { choose(option); close(); }}>{option}</button>)}
    </div>}
  </div>;
}

export function TeamRoster({ members, suspended, manage, update }: {
  members: TeamMember[]; suspended: boolean; manage: (user: Person) => void;
  update: (members: TeamMember[], role: TeamAccess['role']) => void;
}) {
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('All roles');
  const [team, setTeam] = useState('All teams');
  const [selected, setSelected] = useState<string[]>([]);
  const [order, setOrder] = useState(0);
  const teams = Array.from(new Set(members.map(item => item.user.department).filter(Boolean)));
  const matches = members.filter(({ user, access }) =>
    (role === 'All roles' || role === access.role) && (team === 'All teams' || team === user.department) &&
    [user.name, user.email, user.department, user.job, access.role].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  if (order) matches.sort((a, b) => order * a.user.name.localeCompare(b.user.name));
  const checked = matches.filter(item => selected.includes(item.user.id));
  function reset() { setTeam('All teams'); setRole('All roles'); setQuery(''); setSelected([]); }
  return <div className="nt-roster">
    <div className="nt-tools">
      {checked.length ? <>
        <strong>{checked.length} selected</strong>
        <TeamMenu label="Change selected roles" value="Set role" options={teamRoles}
          choose={value => { update(checked, value); setSelected([]); }}/>
        <button type="button" onClick={() => setSelected([])}>Cancel</button>
      </> : <>
        <strong>{suspended ? 'Suspended' : 'All members'}</strong>
        <TeamMenu label="Filter roles" value={role} options={['All roles', ...teamRoles]} choose={setRole}/>
        <TeamMenu label="Filter teams" value={team} options={['All teams', ...teams]} choose={setTeam}/>
      </>}
      <label>
        <svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.8" aria-hidden="true">
          <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>
        </svg>
        <input type="search" aria-label="Search team" placeholder="Search people" value={query}
          onChange={event => { setQuery(event.target.value); setSelected([]); }}/>
      </label>
    </div>
    <div className="nt-labels">
      <input type="checkbox" aria-label="Select all results" disabled={!matches.length}
        ref={element => { if (element) element.indeterminate = !!checked.length && checked.length < matches.length; }}
        checked={!!matches.length && checked.length === matches.length}
        onChange={event => setSelected(event.target.checked ? matches.map(item => item.user.id) : [])}/>
      <button type="button" aria-label="Sort by name" aria-description={order === 1 ? 'Ascending' : order === -1 ? 'Descending' : 'Unsorted'}
        onClick={() => setOrder(order === 1 ? -1 : order + 1)}>
        Member {order === 1 ? '↑' : order === -1 ? '↓' : '↕'}
      </button>
      <span>Role</span><span className="nt-dept">Team</span><span className="nt-last">Last active</span><span className="nt-auth">Two-factor</span>
    </div>
    <ul aria-label="Team members">
      {matches.map(({ user, access, index }) => {
        const activity = teamActivity[index % teamActivity.length];
        const enabled = index % 4 !== 2;
        return <li key={user.id} className="np-team-row" data-selected={selected.includes(user.id)}>
          <input type="checkbox" aria-label={'Select ' + user.email} checked={selected.includes(user.id)}
            onChange={event => setSelected(event.target.checked ? [...selected, user.id] : selected.filter(id => id !== user.id))}/>
          <div className="nt-person">
            <Avatar user={user} size={36}/>
            <span>{user.name}<EmailAddress email={user.email}/></span>
          </div>
          <TeamMenu label={'Role for ' + user.email} value={access.role} options={teamRoles}
            choose={value => update([{ user, access, index }], value)}/>
          <span className="nt-dept"><span data-team={user.department}>{user.department || '—'}</span></span>
          <span className="nt-last" data-online={!suspended && activity === 'Active now'}>{suspended ? 'Suspended' : activity}</span>
          <span className="nt-auth" data-enabled={enabled}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M12 2 3 6v5q0 6 9 11 9-5 9-11V6z"/><path d={enabled ? 'm8 12 3 3 5-6' : 'M8 12h8'}/>
            </svg>{enabled ? 'Enabled' : 'Disabled'}
          </span>
          <button type="button" aria-haspopup="dialog" aria-label={'Manage ' + user.email} onClick={() => manage(user)}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <circle cx="4" cy="10" r="1.4"/><circle cx="10" cy="10" r="1.4"/><circle cx="16" cy="10" r="1.4"/>
            </svg>
          </button>
        </li>;
      })}
      {!matches.length && <li role="status">
        {members.length ? 'No matching members' : suspended ? 'No suspended members' : 'No active members'}
        {(query || team !== 'All teams' || role !== 'All roles') && <button type="button" onClick={reset}>Clear filters</button>}
      </li>}
    </ul>
  </div>;
}
