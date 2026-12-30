'use client';

import { useContext, useEffect, useRef, useState } from 'react';
import { Avatar } from '../People.js';
import { Navii } from '@usenavii/react';
import { AvatarMotion, type Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './DirectoryPage.css';

const directoryIcons = {
  star: 'm12 3 2.9 5.9 6.5 1-4.7 4.6 1.1 6.5-5.8-3.1L6.2 21l1.1-6.5-4.7-4.6 6.5-1z',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  list: 'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
  arrow: 'M6 18 18 6M7 6h11v11',
  add: 'M12 4v16M4 12h16',
  down: 'M6 9l6 6 6-6',
  copy: 'M8 8h13v13H8zM4 16H3V3h13v1',
  close: 'M6 6l12 12M6 18 18 6',
};

function DirectoryIcon({ name }: { name: keyof typeof directoryIcons }) {
  return <svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={directoryIcons[name]}/></svg>;
}

const directoryTints = ['#efe6ff', '#d8f0e4', '#ffedcb', '#fadfe6', '#dfecff', '#ffe2d2', '#ebefc7', '#e3e2ff'];

function DirectoryPortrait({ user, index }: { user: Person; index: number }) {
  const animated = useContext(AvatarMotion);
  return <span className="np-dir-art" style={{ background: directoryTints[index % directoryTints.length] }} aria-hidden="true">
    <Navii seed={user.id} size={240} animated={animated} background="none" {...(user.job ? { job: user.job } : {})}/>
  </span>;
}

function DirectoryTeams({ teams, team, change }: { teams: string[]; team: string; change: (team: string) => void }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  return <div className="np-dir-filter" onBlur={e => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  }} onKeyDown={e => { if (e.key === 'Escape') close(); }}>
    <button type="button" aria-expanded={open} ref={trigger} onClick={e => { e.currentTarget.focus(); setOpen(!open); }}>
      <span>{team || 'All teams'}</span><DirectoryIcon name="down"/>
    </button>
    {open && <div role="group" aria-label="Teams" onMouseDown={e => e.preventDefault()}>
      {['', ...teams].map(value => <button key={value} type="button" aria-pressed={team === value}
        onClick={() => { change(value); close(); }}>{value || 'All teams'}</button>)}
    </div>}
  </div>;
}

function DirectoryAdd({ people, add }: { people: Person[]; add: (person: Person) => void }) {
  const [error, setError] = useState('');
  return <form className="np-dir-form" onSubmit={event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? '').trim();
    const email = value('email').toLowerCase();
    if (people.some(person => person.email.toLowerCase() === email)) {
      setError('This email is already in the directory.');
      return;
    }
    const department = value('department');
    const sameTeam = people.find(person => person.department.toLowerCase() === department.toLowerCase());
    add({ id: 'member-' + crypto.randomUUID(), name: value('name'), email, job: value('job'), department: sameTeam?.department ?? department });
  }}>
    <strong>Add member</strong>
    <label>Full name<input required name="name" pattern=".*\S.*" maxLength={70}/></label>
    <label>Work email<input required name="email" type="email" onChange={() => setError('')}/></label>
    {error && <span role="alert">{error}</span>}
    <label>Job title<input required name="job" pattern=".*\S.*" maxLength={60}/></label>
    <label>Team<input required name="department" pattern=".*\S.*" maxLength={50}/></label>
    <button className="np-dir-primary" type="submit">Add member</button>
  </form>;
}

function DirectoryProfile({ user, index, saved, toggle }: {
  user: Person; index: number; saved: boolean; toggle: () => void;
}) {
  const [message, setMessage] = useState('Copy email');
  async function copy() {
    try {
      await navigator.clipboard.writeText(user.email);
      setMessage('Copied');
    } catch { setMessage('Copy failed'); }
  }
  return <div className="np-dir-profile">
    <DirectoryPortrait user={user} index={index}/>
    <strong>{user.name}</strong>
    <span>{[user.job, user.department].filter(Boolean).join(' · ')}</span>
    <span>{user.email}</span>
    <div>
      <button className="np-dir-primary" type="button" aria-live="polite" onClick={copy}><DirectoryIcon name="copy"/>{message}</button>
      <button className="np-dir-star" type="button" aria-label="Favorite contact" aria-pressed={saved} onClick={toggle}>
        <DirectoryIcon name="star"/>
      </button>
    </div>
  </div>;
}

export function DirectoryPage({ users, onFavorite }: {
  users: Person[]; onFavorite?: (user: Person, saved: boolean) => void;
}) {
  const [query, setQuery] = useState('');
  const [team, setTeam] = useState('');
  const [added, setAdded] = useState<Person[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [savedOnly, setSavedOnly] = useState(false);
  const [list, setList] = useState(false);
  const [selected, setSelected] = useState<Person | 'add'>();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (selected && !dialog.current?.open) dialog.current?.showModal();
  }, [selected]);

  const people = [...users, ...added];
  const teams = Array.from(new Set(people.map(user => user.department).filter(Boolean))).sort();
  const words = query.trim().toLowerCase().replace(/^@/, '').split(/\s+/);
  const matches = people.map((user, index) => ({ user, index })).filter(({ user }) => {
    if (team && user.department !== team || savedOnly && !favorites.includes(user.id)) return false;
    const text = [user.name, user.email, user.department, user.job].join(' ').toLowerCase();
    return words.every(word => text.includes(word));
  });
  function toggle(user: Person) {
    const saved = !favorites.includes(user.id);
    setFavorites(saved ? [...favorites, user.id] : favorites.filter(id => id !== user.id));
    onFavorite?.(user, saved);
  }
  function reset() {
    setTeam('');
    setQuery('');
    setSavedOnly(false);
  }
  return <div className="np-page np-directory">
    <div className="np-dir-head">
      <strong role="heading" aria-level={1}>People <span aria-live="polite">{matches.length}</span></strong>
      <button type="button" className="np-dir-primary" aria-haspopup="dialog" onClick={() => setSelected('add')}>
        <DirectoryIcon name="add"/>Add member
      </button>
    </div>
    <div className="np-dir-tools">
      <label><DirectoryIcon name="search"/>
        <input type="search" aria-label="Search directory" placeholder="Search by name, role or email"
          value={query} onChange={e => setQuery(e.target.value)}/>
      </label>
      <DirectoryTeams teams={teams} team={team} change={setTeam}/>
      <button type="button" className="np-dir-star" aria-label="Favorites" title="Favorites" aria-pressed={savedOnly} onClick={() => setSavedOnly(!savedOnly)}>
        <DirectoryIcon name="star"/>
      </button>
      <div role="group" aria-label="Layout">
        <button type="button" aria-label="Grid view" aria-pressed={!list} onClick={() => setList(false)}><DirectoryIcon name="grid"/></button>
        <button type="button" aria-label="List view" aria-pressed={list} onClick={() => setList(true)}><DirectoryIcon name="list"/></button>
      </div>
    </div>
    <div className="np-dir-grid" data-list={list}>
      {matches.map(({ user, index }) => <div className="np-dir-person" key={user.id}>
        <button type="button" aria-haspopup="dialog" aria-label={'View ' + user.email} onClick={() => setSelected(user)}>
          {list ? <Avatar user={user} size={48}/> : <DirectoryPortrait user={user} index={index}/>}
          <span className="np-dir-name"><strong>{user.name}</strong><small>{user.job || user.department}</small></span>
          {list && <><small className="np-dir-email">{user.email}</small><span className="np-dir-team">{user.department}</span></>}
          <span className="np-dir-arrow"><DirectoryIcon name="arrow"/></span>
        </button>
        <button className="np-dir-star" type="button" aria-label={'Favorite ' + user.email} aria-pressed={favorites.includes(user.id)}
          onClick={() => toggle(user)}><DirectoryIcon name="star"/></button>
      </div>)}
    </div>
    {!matches.length && <div className="np-dir-empty" role="status">
      <strong>{query || team ? 'No people found' : savedOnly ? 'No favorites yet' : 'No people yet'}</strong>
      {(query || team || savedOnly) && <button type="button" onClick={reset}>Show everyone</button>}
    </div>}
    <dialog ref={dialog} aria-label={selected === 'add' ? 'Add member' : 'Contact details'} onClose={() => setSelected(undefined)}
      onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
      <button type="button" className="np-dir-close" aria-label={selected === 'add' ? 'Cancel' : 'Close profile'}
        onClick={() => dialog.current?.close()}><DirectoryIcon name="close"/></button>
      {selected === 'add' ? <DirectoryAdd people={people} add={person => {
        setAdded([...added, person]);
        reset();
        setSelected(person);
      }}/> : selected && <DirectoryProfile user={selected} index={people.indexOf(selected)} saved={favorites.includes(selected.id)}
        toggle={() => toggle(selected)}/>}
    </dialog>
  </div>;
}
