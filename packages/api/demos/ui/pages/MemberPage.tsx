'use client';

import { useState } from 'react';
import { AvatarGroup } from '../People.js';
import { ProfileHeader, UserBadge } from '../Profiles.js';
import { ActivityFeed } from '../Collaboration.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './MemberPage.css';

function MemberLandscape() {
  return <svg className="nmem-cover" viewBox="0 0 1080 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <path fill="#ffddc2" d="M0 0h1080v180H0z"/>
    <circle cx="660" cy="81" r="68" fill="#ffefcd"/><circle cx="660" cy="81" r="51" fill="#fff9dd"/>
    <path fill="#f2a290" d="M0 92 109 33l85 29 57-22 146 63 69-11 87 23 56 7 135-26 87-36 66-20 77 14 106-33v159H0z"/>
    <path fill="#cd7282" d="M0 49q156 64 344 64t224 30l81 5 214-53 137-22 80-45v152H0z"/>
    <path fill="#f7bab0" d="M315 121h582v59H315z"/>
    <path fill="#ffefcd" d="M603 121h120l-69 5 44 2-28 4 8 3h-68l39-4-30-2 21-3zm-18 23h105l-77 5z"/>
    <path fill="#704674" d="M0 55 183 99l93-11 67 21 131 14 79 18H0zm1080-14-74 23-47-6-97 42-96 19-55 20h369z"/>
    <path fill="#362c56" d="M0 94q188 61 298 45t228 41H0zm1080 86V98q-72-3-127 18l-92 16-70 29-182 19z"/>
    <path stroke="#704674" strokeWidth="2.4" strokeLinecap="round" fill="none" d="M492 41q9 0 14 8 3-10 13-10m8 22q8 0 11 6 3-8 9-8m197-35q7 0 10 5 3-6 8-6"/>
  </svg>;
}

const fernProjects = [
  { name: 'Website launch', role: 'Design lead', count: 3, tasks: 10, color: '#2768fc' },
  { name: 'Brand refresh', role: 'Contributor', count: 6, tasks: 8, color: '#a346bf' },
  { name: 'Mobile app', role: 'Reviewer', count: 4, tasks: 14, color: '#008669' },
];

export function MemberPage({ users }: { users: Person[] }) {
  const [tab, setTab] = useState('Projects');
  const [message, setMessage] = useState('Copy email');
  const person = users[0];
  if (!person) return <div className="np-page nmem-page">No member selected</div>;
  const events = ['shared the latest homepage', 'mentioned you in Brand refresh', 'reviewed the mobile app', 'joined the launch team']
    .map((action, i) => ({ action, person, id: String(i), mentionsMe: i === 1, time: ['2m','1h','3h','1d'][i]! }));
  return <div className="np-page nmem-page">
    <MemberLandscape/>
    <ProfileHeader users={users}/>
    <div className="nmem-grid">
      <div className="nmem-about">
        <strong>About</strong>
        <p>I work on design systems and the little details that make our products feel human.</p>
        <div><i/>Available</div>
        <div><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M20 10Q20 15 12 22 4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
        </svg>Accra, Ghana</div>
        <button type="button" onClick={async () => {
          try { await navigator.clipboard.writeText(person.email); setMessage('Copied'); }
          catch { setMessage('Copy failed'); }
        }}>{person.email}<span aria-live="polite">{message}</span></button>
        <strong>Works with</strong>
        {users.slice(1, 4).map(user => <UserBadge key={user.id} users={users} user={user}/>)}
      </div>
      <div>
        <div className="nmem-tabs">{['Projects', 'Activity'].map(label =>
          <button key={label} type="button" aria-pressed={tab === label} onClick={() => setTab(label)}>{label}</button>)}
        </div>
        {tab === 'Projects' ? fernProjects.map((project, i) =>
          <div className="nmem-project" key={project.name}>
            <strong><i style={{ background: project.color }}/>{project.name}</strong>
            <AvatarGroup users={users.slice(i, i + 6)} limit={3}/>
            <span>{project.role}</span>
            <div><progress aria-label={project.name} value={project.count} max={project.tasks} style={{ accentColor: project.color }}/>
              {project.count} / {project.tasks} tasks</div>
          </div>) : <ActivityFeed users={users} events={events}/>}
      </div>
    </div>
  </div>;
}
