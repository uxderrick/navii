'use client';

import { useState, useRef } from 'react';
import { Avatar } from '../People.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './TalentPage.css';

const creativeRoles = [
  ['Photographer', 'Editorial', 'Studio', 'Sunday in Accra', 800, 42],
  ['Artist', 'Illustration', 'Print', 'Forest stories', 640, 28],
  ['Filmmaker', 'Film', 'Fashion', 'After hours', 1200, 36],
  ['Designer', 'Brand', 'Product', 'Form & Field', 550, 16],
  ['Writer', 'Copy', 'Editorial', 'Island journal', 400, 24],
  ['Musician', 'Audio', 'Film', 'Golden hour', 650, 32],
] as const;

function CreativePrint({ index }: { index: number }) {
  const inks = ['#f88955', '#7676dc', '#307062', '#b75281', '#2247ae', '#5a346c'];
  const papers = ['#fff1cc', '#f8dae4', '#c9efb4', '#ffd39e', '#c2ebff', '#efc8f5'];
  return <svg viewBox="0 0 320 136" role="img" aria-label="Project artwork" style={{background: papers[index]}}>
    <g fill={inks[index]}>
      {index % 3 === 0 ? <>
        <circle cx="200" cy="52" r="37"/>
        <path d="M0 136V87Q60 40 148 95T320 80v56" fill="#263452"/>
        <path d="M0 136V111Q30 144 156 98T320 99v37"/>
      </> : index % 3 === 1 ? [65,160,255].map(cx => <g key={cx}>
        {Array.from({ length:10 }, (_, i) => <ellipse key={i} cx={cx} cy="40" rx="13" ry="30" transform={'rotate(' + i*36 + ' ' + cx + ' 68)'}/>)}
        <circle cx={cx} cy="68" r="18" fill="#ffe45b"/>
      </g>) : Array.from({ length:14 }, (_, i) => <ellipse key={i} cx={30 + i*20} cy={68 + 18*Math.sin(i*.6)} rx="9" ry={16 + 35*Math.abs(Math.sin(i*.55))}/>)}
    </g>
  </svg>;
}

export function TalentPage({ users }: { users: Person[] }) {
  const [query, setQuery] = useState('');
  const [saved, setSaved] = useState<string[]>([]);
  const [onlySaved, setOnlySaved] = useState(false);
  const [selected, setSelected] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const people = users.slice(0, creativeRoles.length).map((user,index) => {
    const [job, skill, field, title, fee, projects] = creativeRoles[index]!;
    return { user: { ...user, job }, index, skill, field, title, fee, projects };
  });
  const visible = people.filter(({user,skill,field}) => (!onlySaved || saved.includes(user.id)) &&
    [user.name,user.job,skill,field].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const artist = people[selected];
  function toggle(id: string) {
    setSaved(saved.includes(id) ? saved.filter(value => value !== id) : [...saved, id]);
  }
  return <div className="np-page nc-talent">
    <div className="nct-heading">
      <strong role="heading" aria-level={1}>Creative network</strong>
      <input type="search" aria-label="Search creatives" placeholder="Search by name or skill" value={query} onChange={e => setQuery(e.target.value)}/>
    </div>
    <div className="nct-tabs">
      <button type="button" aria-pressed={!onlySaved} onClick={() => setOnlySaved(false)}>Discover</button>
      <button type="button" aria-pressed={onlySaved} onClick={() => setOnlySaved(true)}>Shortlist<span aria-hidden="true">{saved.length}</span></button>
    </div>
    <div className="nct-grid">
      {visible.map(({user,index,skill,field,fee,projects}) => <div key={user.id} className="nct-card">
        <div className="nct-person">
          <Avatar user={user} size={52}/>
          <div><strong>{user.name}</strong><small>{user.job}</small></div>
          <button type="button" aria-label={'Shortlist ' + user.name + (people.some(other => other.user.id !== user.id && other.user.name === user.name) ? ', ' + user.job : '')} aria-pressed={saved.includes(user.id)} onClick={() => toggle(user.id)}>
            <svg viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" strokeWidth="1.7" fill={saved.includes(user.id) ? 'currentColor' : 'none'} aria-hidden="true">
              <path d="M5 5q0-2 2-2h10q2 0 2 2v16l-7-5-7 5z"/>
            </svg>
          </button>
        </div>
        <CreativePrint index={index}/>
        <div className="nct-stats"><span><b>★</b> {[4.9,4.8,5,4.7,4.9,5][index]}</span><span>{projects} projects</span><strong>GH₵ {fee}</strong></div>
        <div className="nct-skills"><span data-now={index % 3 !== 1}>{index % 3 === 1 ? 'Next week' : 'Available'}</span>{skill} · {field}</div>
        <button type="button" className="nct-action" onClick={() => { setSelected(index); dialog.current?.showModal(); }}>
          View portfolio<span aria-hidden="true">↗</span>
        </button>
      </div>)}
    </div>
    {!visible.length && <div className="nct-empty" role="status">{onlySaved && !saved.length ? 'No shortlisted creatives yet' : 'No matching creatives'}
      <button type="button" onClick={() => { setQuery(''); setOnlySaved(false); }}>Show everyone</button>
    </div>}
    <dialog ref={dialog} aria-label="Portfolio">
      {artist && <div>
        <div className="nct-person"><Avatar user={artist.user} size={48}/><div><strong>{artist.user.name}</strong><small>{artist.user.job}</small></div>
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <CreativePrint index={artist.index}/>
        <strong>{artist.title}</strong>
        <small>{artist.skill} · {artist.field} · From GH₵ {artist.fee}</small>
        <button type="button" className="nct-action" onClick={() => toggle(artist.user.id)}>
          {saved.includes(artist.user.id) ? 'Remove from shortlist' : 'Add to shortlist'}
        </button>
      </div>}
    </dialog>
  </div>;
}
