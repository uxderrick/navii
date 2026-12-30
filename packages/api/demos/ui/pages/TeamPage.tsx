'use client';

import { useRef, useState } from 'react';
import { TeamRoster, type TeamAccess } from './TeamRoster.js';
import { TeamInsights } from './TeamInsights.js';
import { InviteMembers } from '../Identity.js';
import { MemberManagement, PendingInvitations } from '../Management.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './TeamPage.css';

const teamViews = {
  Members: 'M10 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M1 21a6 6 0 0 1 12 0M15 5a4 4 0 0 1 0 8M17 16q5 0 5 5',
  Invitations: 'M3 5h18v14H3zM3 6l9 7 9-7',
  'Roles & permissions': 'M12 2 3 6v5q0 6 9 11 9-5 9-11V6zM8 12l3 3 5-6',
  Suspended: 'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 20a7 6 0 0 1 13-3M16 10h6',
};
type TeamView = keyof typeof teamViews;

function TeamPermissions() {
  return <table className="nt-permissions">
    <thead><tr><th>Permissions</th><th>Viewer</th><th>Editor</th><th>Admin</th></tr></thead>
    <tbody>{['View projects', 'Comment', 'Edit projects', 'Invite people', 'Manage access'].map((label, i) =>
      <tr key={label}><th>{label}</th>{[1, 3, 5].map(limit =>
        <td key={limit} aria-label={i < limit ? 'Allowed' : 'Unavailable'}>{i < limit ? '✓' : '—'}</td>)}</tr>)}</tbody>
  </table>;
}

function TeamInviteForm({ users, create, cancel }: {
  users: Person[]; create: (emails: string[]) => void; cancel: () => void;
}) {
  const [emails, setEmails] = useState<string[]>([]);
  const [unfinished, setUnfinished] = useState(false);
  return <>
    <div onInput={event => {
      if (event.target instanceof HTMLInputElement) setUnfinished(!!event.target.value);
    }}>
      <InviteMembers users={users} onChange={next => {
        if (next.length > emails.length) setUnfinished(false);
        setEmails(next);
      }}/>
    </div>
    {unfinished && !!emails.length && <small className="np-team-hint">Add the address or clear the field first.</small>}
    <div className="np-team-actions">
      <button type="button" onClick={cancel}>Cancel</button>
      <button type="button" className="np-team-primary" disabled={!emails.length || unfinished}
        onClick={() => create(emails)}>Create invites</button>
    </div>
  </>;
}

export function TeamPage({ users }: { users: Person[] }) {
  const [pending, setPending] = useState<Person[]>([
    { id: 'pending-a', name: 'Zara Ali', email: 'zara@example.com', department: 'Design' },
    { id: 'pending-b', name: 'Theo Silva', email: 'theo@example.com', department: 'Marketing' },
  ]);
  const [view, setView] = useState<TeamView>('Members');
  const [changes, setChanges] = useState<Record<string, TeamAccess>>({});
  const [target, setTarget] = useState<Person | 'invite'>();
  const dialog = useRef<HTMLDialogElement>(null);
  const inviteNumber = useRef(0);
  const members = users.flatMap((user, index) => {
    const access: TeamAccess = changes[user.id] ?? {
      role: index === 0 || index === 5 ? 'Admin' : index % 3 === 0 ? 'Viewer' : 'Editor', status: 'Active',
    };
    return access.status === 'Removed' ? [] : [{ user, access, index }];
  });
  const selected = members.find(({ user }) => target !== 'invite' && user.id === target?.id);
  const active = members.filter(item => item.access.status === 'Active');
  const suspended = members.filter(item => item.access.status === 'Suspended');

  function open(next: Person | 'invite') {
    setTarget(next);
    dialog.current?.showModal();
  }
  function close() {
    dialog.current?.close();
    setTarget(undefined);
  }
  function invite(emails: string[]) {
    setPending([...emails.map(email => ({
      id: 'pending-' + ++inviteNumber.current, name: email.split('@')[0]!, email, department: '',
    })), ...pending]);
    setView('Invitations');
    close();
  }

  return <div className="np-page np-team">
    <div className="np-team-head">
      <strong role="heading" aria-level={1}>Team settings</strong>
      <button type="button" className="np-team-primary" aria-label="Invite members" aria-haspopup="dialog"
        onClick={() => open('invite')}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 20a7 6 0 0 1 13-3M19 7v6m-3-3h6"/>
        </svg>Invite<span> people</span>
      </button>
    </div>
    <div className="np-team-tabs" role="group" aria-label="Team settings">
      {(Object.keys(teamViews) as TeamView[]).map(label =>
        <button key={label} type="button" aria-pressed={view === label} onClick={() => setView(label)}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d={teamViews[label]}/>
          </svg>{label === 'Roles & permissions' ? <>Roles<span> &amp; permissions</span></> : label}
        </button>)}
    </div>
    <TeamInsights active={active.length} seats={users.length + 5} pending={pending.length}
      admins={active.filter(item => item.access.role === 'Admin').length}/>
    {view === 'Roles & permissions' ? <TeamPermissions/> : view === 'Invitations' ?
      <div className="np-team-pending">
        <PendingInvitations users={pending} onRevoke={person => setPending(pending.filter(item => item !== person))}/>
      </div> :
      <TeamRoster key={view} suspended={view === 'Suspended'} members={view === 'Members' ? active : suspended}
        manage={open} update={(items, role) => {
          const next = { ...changes };
          for (const item of items) next[item.user.id] = { ...item.access, role };
          setChanges(next);
        }}/>}
    <dialog className="np-team-dialog" ref={dialog} aria-label={target === 'invite' ? 'Invite members' : 'Manage member'}
      onCancel={() => setTarget(undefined)}>
      {target === 'invite' && <TeamInviteForm users={[...members.map(item => item.user), ...pending]} create={invite} cancel={close}/>}
      {selected && <>
        <strong className="np-team-heading">Manage member</strong>
        <MemberManagement users={[selected.user]} initialRole={selected.access.role} initialStatus={selected.access.status}
          onChange={(person, role, status) => {
            setChanges({ ...changes, [person.id]: { role, status } });
            if (status === 'Removed') close();
          }}/>
        <div className="np-team-actions"><button className="np-team-primary" type="button" onClick={close}>Done</button></div>
      </>}
    </dialog>
  </div>;
}
