'use client';

import { useState } from 'react';
import { Avatar } from '../People.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './ConsumerBase.css';

export function VisitPlanner({ user, title, location, kind, fee, onLock }: {
  user: Person; title: string; location: string; kind: 'viewing' | 'visit'; fee?: number; onLock: (locked: boolean) => void;
}) {
  const [day, setDay] = useState(0);
  const [time, setTime] = useState('10:00');
  const [confirmed, setConfirmed] = useState(false);
  const [dates] = useState(() => {
    const now = new Date();
    return Array.from({ length: 5 }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate()+1+i));
  });
  const date = dates[day]!;
  const formatted = date.toLocaleDateString('en-GB',{ weekday:'short', day:'numeric', month:'short' });
  return <div className="ncv-planner">
    <strong role="heading" aria-level={2}>{confirmed ? 'Booking summary' : 'Book a ' + kind}</strong>
    <div className="ncv-host">
      <Avatar user={user} size={46}/>
      <span>{user.name}<small>{user.job}</small></span>
    </div>
    {!confirmed && <>
      <div className="ncv-sub">{date.toLocaleDateString('en-GB',{month:'long', year:'numeric'})}</div>
      <div className="ncv-days" role="group" aria-label="Date">
        {dates.map((value,i) => <button type="button" key={i} aria-pressed={day === i}
          aria-label={value.toLocaleDateString('en-GB',{ dateStyle:'full' })} onClick={() => setDay(i)}>
          <span>{value.toLocaleDateString('en-GB',{weekday:'short'})}</span>{value.getDate()}
        </button>)}
      </div>
      <div className="ncv-sub">Available times<small>GMT</small></div>
      <div className="ncv-times" role="group" aria-label="Time">
        {['09:00','10:00','11:30','13:30','14:00','15:30'].map(slot =>
          <button type="button" key={slot} aria-pressed={time === slot} onClick={() => setTime(slot)}>{slot}</button>)}
      </div>
    </>}
    <div className="ncv-summary" role="status">
      <div><small>{kind === 'viewing' ? 'Property' : 'Service'}</small><b>{title}</b></div>
      <div><small>Location</small><b>{location}</b></div>
      <div><small>When</small><b>{formatted} · {time}</b></div>
      {fee !== undefined && <div><small>Visit fee</small><b>GH₵ {fee}</b></div>}
      {confirmed && <div className="ncv-success">✓ Demo {kind} confirmed</div>}
    </div>
    <button type="button" className="ncv-primary" onClick={() => { onLock(!confirmed); setConfirmed(!confirmed); }}>
      {confirmed ? 'Change ' : 'Confirm '}{kind}
    </button>
  </div>;
}
