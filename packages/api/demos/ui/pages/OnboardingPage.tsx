'use client';

import { useState } from 'react';
import { Avatar } from '../People.js';
import { InviteMembers } from '../Identity.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './OnboardingPage.css';

type OnboardingPageProps = {
  users: Person[];
  onCreate?: (workspace: { name: string; emails: string[] }) => void;
};

export function OnboardingPage({ users, onCreate }: OnboardingPageProps) {
  const [step, setStep] = useState<'workspace' | 'invite' | 'review' | 'complete'>('workspace');
  const [name, setName] = useState('');
  const [emails, setEmails] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const index = ['workspace', 'invite', 'review', 'complete'].indexOf(step);
  const team = users.slice(0, 5);
  const workspace = name.trim();

  return <div className="np-page np-onboarding">
    <div className="np-onboarding-grid">
      <div className="np-onboarding-banner">
        <div aria-hidden="true" className="np-onboarding-people">
          <svg viewBox="0 0 400 310" fill="none">
            <path d="M18 186 Q54 96 127 132 T263 140 T384 87" stroke="#af98fe" strokeWidth="2" strokeDasharray="6 7"/>
            <path d="M152 38q0 19 18 19-18 0-18 19 0-19-18-19 18 0 18-19M327 144q0 24 24 24-24 0-24 24 0-24-24-24 24 0 24-24" fill="#7248e8"/>
            <path d="M67 219l-26-10 12 26 3-10z" stroke="white" strokeWidth="3" fill="#fe8c56"/>
            <path d="M233 245q0 14 14 14-14 0-14 14 0-14-14-14 14 0 14-14" fill="white"/>
            <path d="M175 15l5 14m10-16-1 14m15-9-7 11" stroke="#fff" strokeWidth="4" strokeLinecap="round"/>
          </svg>
          {team.map(person => <Avatar key={person.id} user={person} size={170}/>)}
        </div>
        <strong>{workspace || 'Your new workspace'}</strong>
        {users[0] && <small>Created by {users[0].name}</small>}
      </div>
      <div className="np-onboarding-flow">
        <ol className="np-onboarding-progress" aria-label="Setup progress">
          {['Workspace', 'Team', 'Review'].map((label, i) =>
            <li key={label} aria-current={i === index ? 'step' : undefined} data-done={i < index}>
              <span>{i < index ? '✓' : i + 1}</span>{label}
            </li>)}
        </ol>
        <strong role="heading" aria-level={1} aria-live="polite">
          {['Name your workspace', 'Bring your team', 'Review your setup', 'Workspace ready'][index]}
        </strong>
        {step === 'workspace' && <form onSubmit={event => {
          event.preventDefault();
          if (workspace) { setName(workspace); setStep('invite'); }
        }}>
          <label>Workspace name
            <input required value={name} maxLength={48} placeholder="Acme Studio"
              onChange={event => setName(event.target.value)}/>
          </label>
          <button className="np-onboarding-main" disabled={!workspace}>Continue
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 12h16m-7-7 7 7-7 7"/>
            </svg>
          </button>
        </form>}
        <div hidden={step !== 'invite'} onInput={event => {
          if (event.target instanceof HTMLInputElement) setPending(!!event.target.value);
        }}>
          <InviteMembers users={users} compact onChange={next => {
            setEmails(next);
            if (next.length > emails.length) setPending(false);
          }}/>
          <small>{pending ? 'Add the address or clear the field to continue.' : 'Optional. This preview sends no emails.'}</small>
        </div>
        {step === 'review' && <div className="np-onboarding-review">
          <strong>{workspace}</strong>
          <small>{emails.length ? 'Pending invitations (' + emails.length + ')' : 'No invitations'}</small>
          {emails.length > 0 && <ul>{emails.map(email => <li key={email}>{email}</li>)}</ul>}
        </div>}
        {step === 'complete' ? <>
          <span role="status">{workspace} is set up with {emails.length} pending {emails.length === 1 ? 'invitation' : 'invitations'}.</span>
          <button type="button" className="np-onboarding-main" onClick={() => setStep('workspace')}>Edit setup</button>
        </> : step !== 'workspace' && <div className="np-onboarding-actions">
          <button type="button" onClick={() => setStep(step === 'invite' ? 'workspace' : 'invite')}>Back</button>
          <button type="button" className="np-onboarding-main" disabled={pending} onClick={() => {
            if (step === 'invite') { setStep('review'); return; }
            onCreate?.({ name: workspace, emails });
            setStep('complete');
          }}>{step === 'invite' ? 'Review' : 'Create workspace'}</button>
        </div>}
      </div>
    </div>
  </div>;
}
