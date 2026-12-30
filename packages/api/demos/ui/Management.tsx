'use client';

import { useState } from 'react';
import { Avatar, AvatarGroup } from './People.js';
import type { Person } from '../people-picker/PeoplePicker.js';
import './Management.css';

type ManagementProps = { users: Person[]; compact?: boolean };

function MemberLabel({ person, compact }: { person: Person; compact: boolean }) {
  return <span className="nm-member">
    <span aria-hidden="true"><Avatar user={person} size={compact ? 30 : 42}/></span>
    <span>{person.name}<small>{person.email}</small></span>
  </span>;
}

export function TeamCard({ users, compact, name = 'Studio', activity }: ManagementProps & {
  name?: string; activity?: string[];
}) {
  const [show, setShow] = useState(false);
  const updates = activity ?? users.slice(0, 2).map((person, i) =>
    person.name + (i ? ' joined the team' : ' shared a design'));
  return <div className="nm-card" data-compact={!!compact}>
    <div className="nm-title"><strong>{name}</strong><small>{users.length} {users.length === 1 ? 'member' : 'members'}</small></div>
    <AvatarGroup users={users} limit={compact ? 2 : 3}/>
    <button type="button" className="nm-action nm-activity" aria-expanded={show}
      onClick={() => setShow(!show)}>{show ? 'Hide activity' : 'Recent activity'}</button>
    {show && <div className="nm-updates">
      {updates.length ? updates.map((text, i) => <div key={i}>{text}</div>) : 'No recent activity'}
    </div>}
  </div>;
}

export function PendingInvitations({ users, compact, onResend, onRevoke }: ManagementProps & {
  onResend?: (person: Person) => void; onRevoke?: (person: Person) => void;
}) {
  const [revoked, setRevoked] = useState<string[]>([]);
  const [resent, setResent] = useState<string[]>([]);
  const [confirm, setConfirm] = useState<string>();
  const pending = users.filter(person => !revoked.includes(person.id));
  return <div className="nm-card" data-compact={!!compact}>
    <strong role="status">{pending.length ? 'Pending (' + pending.length + ')' : 'No pending invitations'}</strong>
    <div className="nm-list">
      {pending.map(person => <div key={person.id} className="nm-invite" role="group" aria-label={person.email}>
        <MemberLabel person={person} compact={!!compact}/>
        {confirm === person.id ? <div className="nm-actions">
          <button type="button" className="nm-action" onClick={() => setConfirm(undefined)}>Cancel</button>
          <button type="button" className="nm-action nm-danger" onClick={() => {
            setRevoked([...revoked, person.id]);
            setConfirm(undefined);
            onRevoke?.(person);
          }}>Confirm revoke</button>
        </div> : <div className="nm-actions">
          <button type="button" className="nm-action" disabled={resent.includes(person.id)} onClick={() => {
            setResent([...resent, person.id]);
            onResend?.(person);
          }}>{resent.includes(person.id) ? 'Resent' : 'Resend'}</button>
          <button type="button" className="nm-action nm-danger" onClick={() => setConfirm(person.id)}>Revoke</button>
        </div>}
      </div>)}
    </div>
  </div>;
}

type MemberRole = 'Viewer' | 'Editor' | 'Admin';
type MemberStatus = 'Active' | 'Suspended' | 'Removed';
type AccessProps = {
  person: Person; compact: boolean; initialRole?: MemberRole; initialStatus?: MemberStatus;
  onChange?: (person: Person, role: MemberRole, status: MemberStatus) => void;
};

function MemberAccess({ person, compact, initialRole = 'Editor', initialStatus = 'Active', onChange }: AccessProps) {
  const [role, setRole] = useState(initialRole);
  const [status, setStatus] = useState(initialStatus);
  const [confirm, setConfirm] = useState(false);
  function change(nextRole: MemberRole, nextStatus: MemberStatus) {
    setRole(nextRole);
    setStatus(nextStatus);
    setConfirm(false);
    onChange?.(person, nextRole, nextStatus);
  }
  return <div className="nm-card" data-compact={compact}>
    <MemberLabel person={person} compact={compact}/>
    <small role="status">{confirm ? 'Remove this member from the team?' : status + ' · ' + role}</small>
    {status !== 'Removed' && (confirm ? <div className="nm-actions">
      <button className="nm-action" type="button" onClick={() => setConfirm(false)}>Cancel</button>
      <button className="nm-action nm-danger" type="button" onClick={() => change(role, 'Removed')}>Confirm removal</button>
    </div> : <>
      <div className="nm-actions" role="group" aria-label="Member role">
        {(['Viewer', 'Editor', 'Admin'] as const).map(option => <button key={option} className="nm-action"
          type="button" aria-pressed={option === role} onClick={() => change(option, status)}>{option}</button>)}
      </div>
      <div className="nm-actions">
        <button type="button" className="nm-action" onClick={() => change(role, status === 'Active' ? 'Suspended' : 'Active')}>
          {status === 'Active' ? 'Suspend' : 'Restore'}
        </button>
        <button className="nm-action nm-danger" type="button" onClick={() => setConfirm(true)}>Remove</button>
      </div>
    </>)}
  </div>;
}

export function MemberManagement({ users, compact, ...props }: ManagementProps & Omit<AccessProps, 'person' | 'compact'>) {
  const person = users[0];
  return person ? <MemberAccess key={person.id} person={person} compact={!!compact} {...props}/> : null;
}
