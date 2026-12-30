'use client';

import { useState } from 'react';
import { Avatar } from '../People.js';
import { VisitPlanner } from './ConsumerBase.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './BookingPage.css';

const visitTrades = [
  ['Plumber','Tap repair',80,'4.9',31],['Electrician','Light fitting',90,'4.8',56],
  ['Carpenter','Door repair',100,'4.9',27],['Plumber','Tap repair',95,'4.7',52],
  ['Electrician','Light fitting',85,'4.9',19],['Carpenter','Door repair',120,'5.0',44],
] as const;

export function BookingPage({ users }: { users: Person[] }) {
  const [service, setService] = useState('All services');
  const [selected, setSelected] = useState(0);
  const [lowest, setLowest] = useState(false);
  const [locked, setLocked] = useState(false);
  const people = users.slice(0,visitTrades.length).map((user,i) => {
    const [job,task,fee,rating,reviews] = visitTrades[i]!;
    return { user:{...user,job}, task, fee, rating, reviews, index:i };
  });
  const matches = people.filter(item => service === 'All services' || item.task === service);
  if (lowest) matches.sort((a,b) => a.fee - b.fee);
  const current = people[selected];
  return <div className="np-page nc-booking">
    <div className="ncb-heading"><strong role="heading" aria-level={1}>Find a professional</strong>
      <span><svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none" aria-hidden="true">
        <path d="M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
      </svg>East Legon, Accra</span>
    </div>
    <div className="ncb-layout">
      <div className="ncb-results">
        <div className="ncb-filters">
          {['All services', ...new Set(people.map(item => item.task))].map(label =>
            <button type="button" disabled={locked} key={label} aria-pressed={service === label} onClick={() => {
              setService(label);
              if (label !== 'All services' && label !== current?.task) setSelected(people.find(item => item.task === label)!.index);
            }}>{label}</button>)}
        </div>
        <div className="ncb-sort">{matches.length} professionals
          <button type="button" aria-pressed={lowest} onClick={() => setLowest(!lowest)}>↓ Lowest fee</button>
        </div>
        <div className="ncb-people">
          {matches.map(({ user,task,fee,rating,reviews,index }) =>
            <button type="button" key={user.id} disabled={locked} aria-pressed={index === selected} onClick={() => setSelected(index)}>
              <span className="ncb-person">
                <Avatar user={user} size={52}/>
                <span><strong>{user.name}</strong><small>{user.job}</small></span>
                <i aria-hidden="true">{index === selected ? '✓' : ''}</i>
              </span>
              <span className="ncb-rating"><b>★</b>{rating}<small>({reviews} reviews)</small><small>· {(1.2 + index * .4).toFixed(1)} km</small></span>
              <span className="ncb-fee">{task}<strong>GH₵ {fee}</strong></span>
            </button>)}
        </div>
      </div>
      {current && <VisitPlanner key={current.user.id} user={current.user} title={current.task} location="East Legon"
        kind="visit" fee={current.fee} onLock={setLocked}/>}
    </div>
  </div>;
}
