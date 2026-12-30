'use client';

import { useState } from 'react';
import { Avatar } from '../People.js';
import { ProfileCard } from '../Identity.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './OrgPage.css';

function FernNode({ person, count, view }: { person: Person; count: number; view: () => void }) {
  return <button className="norg-node" type="button" aria-haspopup="dialog" aria-label={'View ' + person.email} onClick={view}>
    <Avatar user={person} size={44}/>
    <span><strong>{person.name}</strong><small>{person.job || person.department}</small></span>
    {count > 0 && <span className="norg-count" aria-label={count + ' direct reports'}>{count}</span>}
  </button>;
}

export function OrgPage({ users }: { users: Person[] }) {
  const [department, setDepartment] = useState('All teams');
  const [zoom, setZoom] = useState(100);
  const [selected, setSelected] = useState<Person>();
  const [hidden, setHidden] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const root = users[0];
  const managers = users.slice(1, 4);
  const selectedIndex = selected ? users.indexOf(selected) : -1;
  const manager = selectedIndex < 1 ? undefined : selectedIndex <= 3 ? root : managers[(selectedIndex - 4) % 3];
  const departments = ['All teams', ...new Set(users.map(person => person.department).filter(Boolean))];
  const filtered = department !== 'All teams' || !!query.trim();
  const matches = users.filter(person =>
    (department === 'All teams' || department === person.department) &&
    [person.name, person.email, person.job, person.department].join(' ').toLowerCase().includes(query.toLowerCase().trim()));
  function node(person: Person, count = 0) {
    return <FernNode key={person.id} person={person} count={count} view={() => setSelected(person)}/>;
  }
  return <div className="np-page norg-page">
    <div className="norg-head">
      <strong>Organisation chart</strong>
      <input type="search" aria-label="Search people" placeholder="Search people" value={query} onChange={e => setQuery(e.target.value)}/>
    </div>
    <div className="norg-teams">{departments.map(name =>
      <button type="button" key={name} aria-pressed={department === name} onClick={() => setDepartment(name)}>{name}</button>)}
    </div>
    <div className="norg-map">
      <div className="norg-actions">
        <strong>{filtered ? matches.length + ' results' : 'Fern Studio · ' + users.length}</strong>
        <div>
          <button type="button" aria-label="Zoom out" disabled={zoom === 70} onClick={() => setZoom(zoom - 10)}>−</button>
          <button type="button" aria-label="Reset zoom" onClick={() => setZoom(100)}>{zoom}%</button>
          <button type="button" aria-label="Zoom in" disabled={zoom === 140} onClick={() => setZoom(zoom + 10)}>＋</button>
        </div>
      </div>
      <div className="norg-scroll" role="region" aria-label="Team map" tabIndex={0}>
        <div className="norg-tree" style={{ zoom: zoom / 100 }}>
          {filtered ? <div className="norg-results">
            {matches.map(person => node(person))}
            {!matches.length && <button type="button" onClick={() => { setDepartment('All teams'); setQuery(''); }}>Clear filters</button>}
          </div> : root && <>
            <div className="norg-root">{node(root, managers.length)}</div>
            <div className="norg-branches">
              {managers.map((manager, index) => {
                const reports = users.slice(4).filter((_, i) => i % 3 === index);
                const collapsed = hidden.includes(manager.id);
                return <div className="norg-branch" key={manager.id}>
                  {node(manager, reports.length)}
                  {reports.length > 0 && <button type="button" className="norg-toggle" aria-expanded={!collapsed}
                    aria-label={'Reports of ' + manager.email} onClick={() => setHidden(collapsed
                      ? hidden.filter(id => id !== manager.id) : [...hidden, manager.id])}>
                    {collapsed ? '＋' : '−'}
                  </button>}
                  {!collapsed && reports.map(person => <div className="norg-leaf" key={person.id}>{node(person)}</div>)}
                </div>;
              })}
            </div>
          </>}
        </div>
      </div>
    </div>
    {selected && <dialog aria-label="Member details" onClose={() => setSelected(undefined)}
      ref={element => { if (element && !element.open) element.showModal(); }}>
      <button type="button" aria-label="Close profile" onClick={e => e.currentTarget.closest('dialog')?.close()}>×</button>
      <ProfileCard key={selected.id} users={[selected]}/>
      {manager && <div className="norg-manager">Reports to
        <button type="button" onClick={() => setSelected(manager)}>{manager.name}</button>
      </div>}
    </dialog>}
  </div>;
}
