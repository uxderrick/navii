'use client';

import { useEffect, useState } from 'react';
import { Avatar } from './People.js';
import type { Person } from '../people-picker/PeoplePicker.js';
import './Availability.css';

type AvailabilityProps = { users: Person[]; compact?: boolean };

function AvailabilityPerson({ person, compact }: { person: Person; compact: boolean }) {
  return <span className="na-person">
    <span aria-hidden="true"><Avatar user={person} size={compact ? 30 : 40}/></span>
    <span>{person.name}<small>{person.email}</small></span>
  </span>;
}

export function ReadReceipts({ users, compact, seenBy }: AvailabilityProps & { seenBy?: Record<string, string> }) {
  const [seen, setSeen] = useState(true);
  const times = seenBy ?? Object.fromEntries(users.slice(0, 3).map((user, i) => [user.id, '9:0' + (i + 1) + ' AM']));
  const read = users.filter(user => Object.hasOwn(times, user.id));
  const visible = seen ? read : users.filter(user => !Object.hasOwn(times, user.id));
  return <div className="na-card" data-compact={!!compact}>
    <div className="na-buttons">
      <button type="button" aria-pressed={seen} onClick={() => setSeen(true)}>Seen · {read.length}</button>
      <button type="button" aria-pressed={!seen} onClick={() => setSeen(false)}>Unread · {users.length - read.length}</button>
    </div>
    <div className="na-list" tabIndex={0} aria-live="polite">
      {visible.map(user => <div key={user.id} className="na-receipt">
        <AvailabilityPerson person={user} compact={!!compact}/>
        {seen && <small>{times[user.id]}</small>}
      </div>)}
      {!visible.length && <small>{seen ? 'No views yet' : 'Everyone has seen this'}</small>}
    </div>
  </div>;
}

function clockLabel(hour: number, military: boolean) {
  return military ? String(hour).padStart(2, '0') + ':00' : (hour % 12 || 12) + (hour < 12 ? ' AM' : ' PM');
}

export function TimezoneCard({ users, compact, timeZone = 'Africa/Accra', hours = [9, 17], now }: AvailabilityProps & {
  timeZone?: string; hours?: [number, number]; now?: number;
}) {
  const [military, setMilitary] = useState(false);
  const [clock, setClock] = useState<number>();
  useEffect(() => {
    if (now !== undefined) return;
    const tick = () => setClock(Date.now());
    tick();
    const timer = window.setInterval(tick, 10000);
    return () => window.clearInterval(timer);
  }, [now]);
  const instant = now ?? clock;
  const person = users[0];
  if (!person) return null;
  const [start, end] = hours;
  const time = instant === undefined ? undefined : new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: military ? 'h23' : 'h12', hour: '2-digit', minute: '2-digit',
  }).format(instant);
  return <div className="na-card" data-compact={!!compact}>
    <AvailabilityPerson person={person} compact={!!compact}/>
    <div className="na-clock">
      <span><strong>{time ?? '–:––'}</strong><small>{timeZone.replaceAll('_', ' ')}</small></span>
      <button type="button" aria-pressed={military} onClick={() => setMilitary(!military)}>24h</button>
    </div>
    <small>Working hours · {clockLabel(start, military)} – {clockLabel(end, military)}</small>
  </div>;
}

type Absence = { start: string; end: string; backup: Person };

export function OutOfOffice({ users, compact, onChange }: AvailabilityProps & {
  onChange?: (absence: Absence | null) => void;
}) {
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [id, setId] = useState<string>();
  const [mode, setMode] = useState<'edit' | 'choose' | 'saved'>('edit');
  const backups = users.filter(user => user.id !== users[0]?.id);
  const backup = backups.find(person => person.id === id) ?? backups[0];
  return <form className="na-card" data-compact={!!compact} onSubmit={event => {
    event.preventDefault();
    if (mode !== 'edit' || !backup || !start || !end || end < start) return;
    setMode('saved');
    onChange?.({ start, end, backup });
  }}>
    {mode === 'saved' && backup ? <>
      <strong role="status">Out of office</strong>
      <span>{start} – {end}</span>
      <small>Covering for you</small>
      <AvailabilityPerson person={backup} compact={!!compact}/>
      <button type="button" onClick={() => { setMode('edit'); onChange?.(null); }}>Cancel absence</button>
    </> : mode === 'choose' ? <>
      <strong>Choose a backup</strong>
      <div className="na-list">
        {backups.map(person => <button type="button" key={person.id} aria-pressed={backup?.id === person.id}
          onClick={() => { setId(person.id); setMode('edit'); }}>
          <AvailabilityPerson person={person} compact={true}/>
        </button>)}
      </div>
      <button type="button" onClick={() => setMode('edit')}>Cancel</button>
    </> : <>
      <div className="na-dates">
        <label>From<input type="date" required value={start} onChange={event => setStart(event.target.value)}/></label>
        <label>Through<input type="date" required min={start} value={end} onChange={event => setEnd(event.target.value)}/></label>
      </div>
      {end && end < start && <small role="alert">Choose an end date on or after the start.</small>}
      {backup ? <button className="na-backup" type="button" onClick={() => setMode('choose')}>
        <span>Backup</span><AvailabilityPerson person={backup} compact={true}/>
      </button> : <small>No backup available</small>}
      <button className="na-save" type="submit" disabled={!backup}>Save absence</button>
    </>}
  </form>;
}
