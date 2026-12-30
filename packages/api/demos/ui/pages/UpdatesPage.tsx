'use client';

import { useState } from 'react';
import { Avatar, AvatarGroup } from '../People.js';
import { CommentThread } from '../Collaboration.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './UpdatesPage.css';

const fernUpdates = [
  { task: 'Review the launch page', person: 4, action: 'requested a review', time: '2m', text: 'The last two sections are ready. Can you check the mobile layout?' },
  { task: 'Pricing FAQs', person: 2, action: 'mentioned you', time: '8m', text: 'Can we add a note about the free plan to our FAQ?' },
  { task: 'Signup form', person: 1, action: 'replied to you', time: '14m', text: 'I updated the email validation. The error now appears below the field.' },
  { task: 'Brand colors', person: 3, action: 'mentioned you', time: '41m', text: 'The contrast checks passed. Which palette should I export?' },
  { task: 'Analytics', person: 7, action: 'requested a review', time: '1h', text: 'Would you review the updated event names in the dashboard?' },
  { task: 'Launch email', person: 5, action: 'replied to you', time: '3h', text: 'The campaign is scheduled for Friday at 10:00.' },
];
const fernFilters = ['All', 'Mentions', 'Reviews', 'Saved'];

export function UpdatesPage({ users }: { users: Person[] }) {
  const [filter, setFilter] = useState('All');
  const [read, setRead] = useState([3, 4, 5]);
  const [saved, setSaved] = useState<number[]>([]);
  const [current, setCurrent] = useState<number>();
  const [responses, setResponses] = useState<Record<number, string[]>>({});
  const matches = fernUpdates.map((_, index) => index).filter(index => {
    const entry = fernUpdates[index]!;
    if (filter === 'Mentions') return entry.action === 'mentioned you';
    if (filter === 'Reviews') return entry.action === 'requested a review';
    return filter !== 'Saved' || saved.includes(index);
  });
  const active = current !== undefined && matches.includes(current) ? current : matches[0];
  const update = active !== undefined ? fernUpdates[active] : undefined;
  const self = users[0];
  if (!self) return <div className="np-page nup-page">No notifications</div>;
  const author = (id: number) => users[id] ?? self;
  function toggle(ids: number[], index: number) {
    return ids.includes(index) ? ids.filter(id => id !== index) : [...ids, index];
  }
  return <div className="np-page nup-page">
    <div className="nup-head"><strong>Notifications</strong><span role="status">{fernUpdates.length - read.length} unread</span>
      <button type="button" disabled={read.length === fernUpdates.length} onClick={() => setRead(fernUpdates.map((_, i) => i))}>Mark all read</button>
    </div>
    <div className="nup-grid" data-open={current !== undefined && current === active}>
      <div className="nup-list">
        <div className="nup-tabs">{fernFilters.map(label =>
          <button type="button" key={label} aria-pressed={filter === label} onClick={() => { setFilter(label); setCurrent(undefined); }}>{label}</button>)}
        </div>
        {matches.map(index => {
          const item = fernUpdates[index]!;
          const user = author(item.person);
          return <button className="nup-entry" key={item.task} type="button" aria-label={'Open ' + item.task}
            aria-pressed={index === active} onClick={() => {
              setCurrent(index);
              if (!read.includes(index)) setRead([...read, index]);
            }}>
            <Avatar user={user} size={39}/>
            <span><strong>{user.name}</strong>{item.action}<small>{item.task} · {item.time}</small></span>
            {!read.includes(index) && <i aria-label="Unread"/>}
          </button>;
        })}
        {!matches.length && <p role="status">No saved notifications</p>}
      </div>
      {update && active !== undefined && <div className="nup-detail">
        <button className="nup-back" type="button" onClick={() => setCurrent(undefined)}>← Notifications</button>
        <div className="nup-context">Website launch <span>/</span> {update.task}</div>
        <strong>{update.task}</strong>
        <div className="nup-actions">
          <button type="button" aria-pressed={saved.includes(active)} onClick={() => setSaved(toggle(saved, active))}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill={saved.includes(active) ? 'currentColor' : 'none'}
              stroke="currentColor" strokeWidth="1.6"><path d="M4 3h12v14l-6-4-6 4z"/></svg>{saved.includes(active) ? 'Saved' : 'Save'}
          </button>
          <button type="button" onClick={() => setRead(toggle(read, active))}>{read.includes(active) ? 'Mark unread' : 'Mark read'}</button>
        </div>
        <div className="nup-review">
          <Avatar user={author(update.person)} size={42}/>
          <span><strong>{author(update.person).name}</strong> {update.action}<small>{update.time} ago</small></span>
        </div>
        <p>{update.text}</p>
        <div className="nup-thread">
          <strong>Thread · {(responses[active]?.length ?? 0) + 1}</strong>
          <CommentThread key={active} users={users} author={self}
            initial={[{ author: author(update.person), text: 'I’ve shared the latest version with the launch team.' },
              ...(responses[active] ?? []).map(text => ({ author: self, text }))]}
            onReply={reply => setResponses({ ...responses, [active]: [...(responses[active] ?? []), reply.text] })}/>
        </div>
        <div className="nup-team"><AvatarGroup users={users.slice(0, 5)} limit={5}/>Launch team</div>
      </div>}
    </div>
  </div>;
}
