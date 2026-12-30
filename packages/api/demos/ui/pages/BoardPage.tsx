'use client';

import { useState } from 'react';
import { Avatar, AvatarGroup } from '../People.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './BoardPage.css';

const boardStages = ['To do', 'In progress', 'Review', 'Done'];
const boardPriorities = ['Low', 'Medium', 'High'];
type BoardItem = { id: number; title: string; stage: number; owner: number; priority: number; date: string };
const launchItems: BoardItem[] = [
  ['Write pricing FAQs', 0, 2, 1, '2027-01-10'],
  ['Improve page load times', 0, 1, 2, '2027-01-12'],
  ['Prepare launch email', 0, 5, 0, '2027-01-14'],
  ['Test the signup form', 1, 6, 2, '2027-01-09'],
  ['Check tablet breakpoints', 1, 7, 1, '2027-01-10'],
  ['Review the launch page', 2, 0, 2, '2027-01-08'],
  ['Approve the new tagline', 2, 2, 0, '2027-01-08'],
  ['Choose brand colors', 3, 0, 1, '2027-01-04'],
  ['Set up analytics', 3, 4, 0, '2027-01-05'],
  ['Export product photos', 3, 3, 1, '2027-01-05'],
].map(([title, stage, owner, priority, date], index) => ({
  id: index + 22, title: String(title), stage: Number(stage), owner: Number(owner), priority: Number(priority), date: String(date),
}));

function BoardEditor({ item, users, save, close }: {
  item: BoardItem; users: Person[]; save: (next: BoardItem) => void; close: () => void;
}) {
  const [draft, setDraft] = useState(item);
  const creating = !item.id;
  return <dialog ref={element => { if (element && !element.open) element.showModal(); }}
    aria-label="Task editor" onCancel={close}>
    <form onSubmit={e => { e.preventDefault(); if (draft.title.trim()) save({ ...draft, title: draft.title.trim() }); }}>
      <strong>{creating ? 'New task' : 'Edit task'}</strong>
      <label>Task title<input required maxLength={90} value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })}/></label>
      <div>Status<div className="nboard-options">{boardStages.map((stage, i) =>
        <button key={stage} type="button" aria-pressed={i === draft.stage} onClick={() => setDraft({ ...draft, stage: i })}>{stage}</button>)}</div></div>
      <div>Assignee<div className="nboard-options">{users.map((person, i) =>
        <button type="button" key={person.id} aria-label={person.email} title={person.email} aria-pressed={i === draft.owner}
          onClick={() => setDraft({ ...draft, owner: i })}><Avatar user={person} size={30}/></button>)}</div>
        <small>{users[draft.owner]?.email ?? 'Unassigned'}</small>
      </div>
      <div>Priority<div className="nboard-options">{boardPriorities.map((level, i) =>
        <button key={level} type="button" aria-pressed={i === draft.priority} onClick={() => setDraft({ ...draft, priority: i })}>{level}</button>)}</div></div>
      <label>Due date<input type="date" value={draft.date} onChange={e => setDraft({ ...draft, date: e.target.value })}/></label>
      <div className="nboard-options"><button type="button" onClick={close}>Cancel</button>
        <button className="nboard-primary" disabled={!draft.title.trim()} type="submit">{creating ? 'Create task' : 'Save changes'}</button>
      </div>
    </form>
  </dialog>;
}

function BoardCard({ item, owner, edit }: { item: BoardItem; owner: Person | undefined; edit: () => void }) {
  return <button className="nboard-card" data-task={item.id} type="button" aria-label={'Edit ' + item.title} draggable
    onDragStart={e => e.dataTransfer.setData('application/x-ferntask', String(item.id))} onClick={edit}>
    <span className="nboard-line">FER-{item.id}{owner && <Avatar user={owner} size={29}/>}</span>
    <span className="nboard-tags"><span data-level={item.stage === 3 ? 3 : item.priority}>
      {item.stage === 3 ? 'Done' : boardPriorities[item.priority]}</span>{owner?.department}</span>
    <strong>{item.title}</strong>
    <span className="nboard-line">
      <svg width="15" height="15" viewBox="0 0 20 20" stroke="currentColor" fill="none" strokeWidth="1.5" aria-hidden="true">
        <rect x="3" y="4" width="14" height="13" rx="2"/><path d="M3 8h14M7 2v4m6-4v4"/>
      </svg>
      {item.date ? new Date(item.date + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'No due date'}
    </span>
  </button>;
}

export function BoardPage({ users }: { users: Person[] }) {
  const [items, setItems] = useState(launchItems);
  const [draft, setDraft] = useState<BoardItem>();
  const [query, setQuery] = useState('');
  const [list, setList] = useState(false);
  const [high, setHigh] = useState(false);
  const [stageFilter, setStageFilter] = useState(-1);
  const visible = items.filter(item => (!high || item.priority === 2) &&
    [item.title, 'FER-' + item.id, users[item.owner]?.name, users[item.owner]?.email].join(' ').toLowerCase().includes(query.toLowerCase().trim()));
  const completed = items.filter(item => item.stage === 3).length;
  function start(stage: number) { setDraft({ id: 0, title: '', stage, date: '', owner: 0, priority: 1 }); }
  function save(next: BoardItem) {
    setItems(next.id ? items.map(item => item.id === next.id ? next : item) : [{ ...next, id: items.length + 22 }, ...items]);
    setDraft(undefined);
    setStageFilter(next.stage);
    setHigh(false);
    setQuery('');
  }
  return <div className="np-page nboard-board">
    <div className="nboard-heading"><strong>Website launch</strong><AvatarGroup users={users} limit={4}/>
      <button type="button" className="nboard-primary" aria-label="New task" onClick={() => start(0)}>＋ New task</button>
    </div>
    <div className="nboard-tabs">{['Board','List'].map((view, i) => <button key={view} type="button" aria-pressed={list === !!i} onClick={() => setList(!!i)}>
      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d={i ? 'M2 4h2m3 0h11M2 10h2m3 0h11M2 16h2m3 0h11' : 'M2 3h16v14H2zM7 3v14M13 3v14'}/>
      </svg>{view}
    </button>)}</div>
    <div className="nboard-tools"><strong>{visible.length} tasks</strong><span>{completed} of {items.length} completed</span>
      <progress aria-label="Project progress" value={completed} max={items.length}/>
      <input type="search" aria-label="Search tasks" placeholder="Search tasks" value={query} onChange={e => { setQuery(e.target.value); setStageFilter(-1); }}/>
      <button type="button" aria-pressed={high} onClick={() => { setHigh(!high); setStageFilter(-1); }}>High priority</button>
    </div>
    <div className="nboard-stages" role="group" aria-label="Task status">
      {['All', 'To do', 'Doing', 'Review', 'Done'].map((label, i) =>
        <button type="button" key={label} aria-pressed={i - 1 === stageFilter} onClick={() => setStageFilter(i - 1)}>{label}</button>)}
    </div>
    {!visible.length && <p role="status">No matching tasks</p>}
    <div className="nboard-columns" data-list={list}>
      {boardStages.map((stage, i) => {
        const tasks = visible.filter(item => item.stage === i);
        return <div key={stage} className="nboard-column" data-hidden={stageFilter !== -1 && stageFilter !== i} onDragOver={e => e.preventDefault()} onDrop={e => {
          e.preventDefault();
          const id = Number(e.dataTransfer.getData('application/x-ferntask'));
          setItems(items.map(item => item.id === id ? { ...item, stage: i } : item));
        }}>
          <div className="nboard-label"><i style={{ background: ['#6e717c','#1767fc','#9639d7','#00885e'][i] }}/>{stage}
            <span>{tasks.length}</span><button type="button" aria-label={'Add to ' + stage} onClick={() => start(i)}>＋</button>
          </div>
          {tasks.map(item => <BoardCard key={item.id} item={item} owner={users[item.owner]} edit={() => setDraft(item)}/>)}
        </div>;
      })}
    </div>
    {draft && <BoardEditor item={draft} users={users} save={save} close={() => setDraft(undefined)}/>}
  </div>;
}
