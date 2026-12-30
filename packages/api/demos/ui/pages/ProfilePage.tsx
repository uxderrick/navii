'use client';

import { useRef, useState } from 'react';
import { AvatarUploader } from '../Account.js';
import { Avatar } from '../People.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './ProfilePage.css';

const profileCovers = {
  Coast: ['#b8ddff','#fff6cf','#8bb8ee','#5596d8','#245986','#14395e'],
  Sunset: ['#ffceba','#fff1ac','#e69790','#bc7390','#724775','#412d57'],
  Twilight: ['#8a8de6','#fff2cf','#726ccd','#615bb3','#3a397f','#252254'],
};
const profileStates = { Available: '#169564', Busy: '#df424a', Away: '#e79510', Offline: '#9196a1' };
const profileTabs = {
  'Personal info': 'M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2M16 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  Availability: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
  Visibility: 'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
};
type ProfileDraft = Person & {
  location: string; bio: string; cover: keyof typeof profileCovers;
  availability: keyof typeof profileStates; message: string;
  showLocation: boolean; showEmail: boolean; showStatus: boolean;
};
type ProfilePageProps = {
  users: Person[];
  onSave?: (person: ProfileDraft, availability: string) => void;
};
type ProfilePanelProps = { draft: ProfileDraft; change: (values: Partial<ProfileDraft>) => void };

function ProfileGlyph({ path }: { path: string }) {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path}/></svg>;
}

function ProfileCoast({ cover }: { cover: ProfileDraft['cover'] }) {
  const [sky, sun, horizon, water, land, shade] = profileCovers[cover];
  return <svg viewBox="0 0 360 144" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <path fill={sky} d="M0 0h360v144H0z"/>
    <circle cx="147" cy="59" r="39" fill={sun} opacity=".22"/>
    <circle cx="147" cy="59" r="29" fill={sun}/>
    <path fill="white" opacity=".72" d="M-5 46q12-16 26-13 15-29 43-6 16-4 25 11 13 0 25 8zm176 19q7-8 17-8 10-17 26-6 12-3 23 14z"/>
    <path stroke={shade} strokeWidth="1.8" strokeLinecap="round" fill="none" d="M189 25q5 0 8 4 2-6 8-7m6 16q4 0 6 3 2-4 6-5"/>
    <path fill={horizon} d="M0 52l36 9 19 13 39 4 39 15 41-4 38-12 20 1 54-14 74 6v74H0z"/>
    <path fill={water} d="M0 93h360v51H0z"/>
    <path fill={sun} opacity=".78" d="M119 93h59l-19 3 10 2-24 1-10 2 23 2-41 2 21-5-11-2 8-2zM75 112h46l-17 2zm78-2h16l-21 2z"/>
    <path fill={land} d="M0 64l49 18 17 13 29 6H0zm360-3-44 16-61 5-17 16-34 8-13 11h169z"/>
    <g transform="translate(259,32)">
      <path fill="#fff9ea" d="M-5 16H7l5 37h-22zM-5 6H7v9H-5z"/>
      <path fill="#f35d44" d="M-7 6 1 0l8 6zm0 25 1-8H8l1 8zm-2 14 1-8h18l1 8z"/>
      <path fill={shade} d="M-8 14H10v3H-8zM0 8h3v5H0zM-1 48h4v5h-4z"/>
    </g>
    <path fill={shade} d="M360 71l-31 9-9-24-6 19-3-9-9 21-21 2-21 17-29 6-46 20-27 12h202z"/>
    <path d="M319 111q-29 4-48 21m77-36-22 9M22 89l18 3m134 28h14" stroke="white" opacity=".35" strokeWidth="2" fill="none"/>
  </svg>;
}

function ProfilePreview({ draft, change }: ProfilePanelProps) {
  const [editing, setEditing] = useState(false);
  const details = [
    [draft.department, 'M3 21V4h12v17M15 9h6v12M1 21h22M7 9h4m-4 4h4m-4 4h4'],
    [draft.showLocation && draft.location, 'M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0'],
    [draft.showEmail && draft.email, 'M2 5h20v14H2zM2 6l10 7L22 6'],
  ] as const;
  return <aside className="np-profile-preview" aria-label="Profile preview">
    <strong>Profile preview</strong>
    <div className="np-profile-card">
      <div className="np-profile-cover">
        <ProfileCoast cover={draft.cover}/>
        <button type="button" aria-expanded={editing} onClick={() => setEditing(!editing)}>
          <ProfileGlyph path="m15 5 4 4M3 21l5-1L21 7l-4-4L4 16z"/>{editing ? 'Done' : 'Edit cover'}
        </button>
      </div>
      <div className="np-profile-body">
        <Avatar user={draft} size={86}/>
        {editing && <div className="np-profile-options" role="group" aria-label="Cover">
          {(Object.keys(profileCovers) as ProfileDraft['cover'][]).map(cover =>
            <button key={cover} type="button" aria-pressed={draft.cover === cover} onClick={() => change({ cover })}>
              <ProfileCoast cover={cover}/>{cover}
            </button>)}
        </div>}
        <strong>{draft.name || 'Display name'}</strong>
        <span>{draft.job}</span>
        {draft.showStatus && <div className="np-profile-line">
          <i style={{background: profileStates[draft.availability]}}/>{draft.availability}{draft.message && ' · ' + draft.message}
        </div>}
        {draft.bio && <div className="np-profile-bio">{draft.bio}</div>}
        {details.some(([value]) => value) && <div className="np-profile-details">
          {details.map(([value, path]) => value && <div className="np-profile-line" key={path}>
            <ProfileGlyph path={path}/>{value}
          </div>)}
        </div>}
      </div>
    </div>
  </aside>;
}

function ProfilePersonal({ draft, change }: ProfilePanelProps) {
  const fields = [
    ['name', 'Display name'], ['email', 'Email'], ['job', 'Job title'], ['department', 'Department'], ['location', 'Location'],
  ] as const;
  return <>
    <div className="np-profile-photo">
      <AvatarUploader compact users={[draft]} onSave={photo => change({ photo })}/>
      <small>PNG, JPG or WebP up to 10 MB</small>
    </div>
    <div className="np-profile-fields">
      {fields.map(([key, label]) => <label key={key}>{label}
        <input type={key === 'email' ? 'email' : 'text'} required={key === 'name' || key === 'email'}
          pattern={key === 'name' ? '.*\\S.*' : undefined} value={draft[key] ?? ''}
          onChange={event => change({ [key]: event.target.value })}/>
      </label>)}
      <label><span>Bio <small>{draft.bio.length}/160</small></span>
        <textarea rows={3} maxLength={160} value={draft.bio} onChange={event => change({ bio: event.target.value })}/>
      </label>
    </div>
  </>;
}

function ProfileAvailability({ draft, change }: ProfilePanelProps) {
  return <div className="np-profile-settings">
    <strong>Availability</strong>
    {(Object.keys(profileStates) as ProfileDraft['availability'][]).map(availability =>
      <button key={availability} type="button" aria-pressed={draft.availability === availability} onClick={() => change({ availability })}>
        <i style={{ background: profileStates[availability] }}/>{availability}
        {draft.availability === availability && <ProfileGlyph path="m4 12 5 5L20 6"/>}
      </button>)}
    <label>Status message
      <input maxLength={64} placeholder="In a meeting until 2 PM" value={draft.message} onChange={event => change({message: event.target.value})}/>
    </label>
    {!draft.showStatus && <small>Your status is hidden. Change this in Visibility.</small>}
  </div>;
}

function ProfileVisibility({ draft, change }: ProfilePanelProps) {
  return <div className="np-profile-settings">
    <strong>Show on my profile</strong>
    {([['showLocation','Location'], ['showEmail','Email'], ['showStatus','Availability and status']] as const).map(([key, label]) =>
      <button key={key} type="button" role="switch" aria-checked={draft[key]} onClick={() => change({ [key]: !draft[key] })}>
        {label}<span/>
      </button>)}
  </div>;
}

function ProfilePageEditor({ user, save }: { user: Person; save: ProfilePageProps['onSave'] }) {
  const form = useRef<HTMLFormElement>(null);
  const [profile, setProfile] = useState<ProfileDraft>({
    cover: 'Coast', location: 'Accra, Ghana', bio: 'I work on design systems and the little details that make our products feel human.',
    availability: 'Available', message: '', showLocation: true, showEmail: true, showStatus: true, ...user,
  });
  const [draft, setDraft] = useState(profile);
  const [panel, setPanel] = useState<keyof typeof profileTabs>('Personal info');
  const [saved, setSaved] = useState(false);
  const [revision, setRevision] = useState(0);
  function change(values: Partial<ProfileDraft>) {
    setSaved(false);
    setDraft(current => ({ ...current, ...values }));
  }

  return <>
    <strong className="np-profile-heading" role="heading" aria-level={1}>Profile settings</strong>
    <div className="np-profile-tabs" role="group" aria-label="Profile settings">
      {(Object.keys(profileTabs) as (keyof typeof profileTabs)[]).map(tab =>
        <button type="button" key={tab} aria-pressed={panel === tab} onClick={() => {
          if (form.current?.reportValidity()) setPanel(tab);
        }}><ProfileGlyph path={profileTabs[tab]}/>{tab}</button>)}
    </div>
    <div className="np-profile-grid">
      <form aria-label="Profile settings" ref={form} onSubmit={event => {
        event.preventDefault();
        const next = { ...draft, name: draft.name.trim(), email: draft.email.trim(),
          job: draft.job?.trim() ?? '', department: draft.department.trim(), location: draft.location.trim() };
        setProfile(next);
        setDraft(next);
        save?.(next, next.availability);
        setSaved(true);
      }}>
        <div hidden={panel !== 'Personal info'}><ProfilePersonal key={revision} draft={draft} change={change}/></div>
        {panel === 'Availability' && <ProfileAvailability draft={draft} change={change}/>}
        {panel === 'Visibility' && <ProfileVisibility draft={draft} change={change}/>}
        <div className="np-profile-actions">
          <span role="status">{saved && 'Changes saved'}</span>
          <button type="button" onClick={() => { setDraft(profile); setRevision(revision + 1); setSaved(false); }}>Discard</button>
          <button type="submit">Save changes</button>
        </div>
      </form>
      <ProfilePreview draft={draft} change={change}/>
    </div>
  </>;
}

export function ProfilePage({ users, onSave }: ProfilePageProps) {
  const user = users[0];
  return <div className="np-page np-profile">
    {user ? <ProfilePageEditor key={user.id} user={user} save={onSave}/> : 'No profile selected'}
  </div>;
}
