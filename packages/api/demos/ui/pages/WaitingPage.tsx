'use client';

import { useState } from 'react';
import { BusinessDialog, BusinessPerson, BusinessSearch, BusinessTabs, BusinessTitle } from './BusinessKit.js';
import { Avatar } from '../People.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './WaitingPage.css';

const waitingDoctors = [
  { name:'Dr. Mira Cole', department:'General care', id:'mira', job:'doctor', email:'mira@example.com' },
  { name:'Dr. Kai Moss', department:'Pediatrics', id:'kai', job:'doctor', email:'kai@example.com' },
  { name:'Dr. Lia Grey', department:'Dental', id:'lia', job:'dentist', email:'lia@example.com' },
];
type QueueEntry = { patient: Person; room: number; ticket: number; status: 'Waiting' | 'In visit' | 'Seen' };

export function WaitingPage({ users }: { users: Person[] }) {
  const [queue, setQueue] = useState<QueueEntry[]>(() => users.slice(0,7).map((patient,i) => ({
    patient, room:i % 3, ticket:101 + i, status:i === 1 ? 'In visit' : i === 2 ? 'Seen' : 'Waiting',
  })));
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('All patients');
  const [room, setRoom] = useState<number>();
  const matches = queue.filter(entry => (tab === 'All patients' || tab === entry.status) &&
    [entry.patient.name, entry.patient.email, entry.ticket, waitingDoctors[entry.room]!.name]
      .join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const arrivals = users.filter(user => !queue.some(item => item.patient.id === user.id));
  function update(entry: QueueEntry, status: QueueEntry['status']) {
    setQueue(queue.map(item => item === entry ? { ...item, status } : item));
    setQuery('');
    setTab('All patients');
  }
  return <div className="np-page nb-kit nw-waiting">
    <BusinessTitle brand="Willow Clinic" title="Waiting room" section="Reception">
      <button className="nb-primary" type="button" disabled={!arrivals.length} onClick={() => setRoom(0)}>+ Check in</button>
    </BusinessTitle>
    <div className="nw-rooms">
      {waitingDoctors.map((doctor, i) => {
        const entries = queue.filter(item => item.room === i);
        const active = entries.find(item => item.status === 'In visit');
        const lined = entries.filter(item => item.status === 'Waiting');
        const next = lined[0];
        const patient = active ?? next;
        return <div key={doctor.id} data-occupied={!!active}>
          <div className="nw-top">Room 0{i + 1}<span>{lined.length} waiting</span></div>
          <BusinessPerson person={doctor} detail={doctor.department}/>
          <div className="nw-next">{patient ? <>
            <Avatar user={patient.patient} size={28}/>
            <span>{active ? 'In visit' : 'Next'} · {patient.patient.name} <small>#{patient.ticket}</small></span>
          </> : 'Room available'}</div>
          <button type="button" className={active ? '' : 'nb-primary'} disabled={!patient}
            onClick={() => patient && update(patient, active ? 'Seen' : 'In visit')}>{active ? 'Finish visit' : 'Call next'}</button>
        </div>;
      })}
    </div>
    <BusinessTabs options={['All patients','Waiting','In visit','Seen']} active={tab} choose={setTab}/>
    <div className="nb-card">
      <div className="nb-tools"><strong>Patient queue · {matches.length}</strong>
        <BusinessSearch label="Find patient or doctor" value={query} change={setQuery}/>
      </div>
      <div className="nb-row nb-labels"><span>Ticket</span><span>Patient</span><span>Doctor</span><span>Room</span><span>Status</span></div>
      {matches.map(({ ticket, patient, room: index, status }) =>
        <div key={ticket} className="nb-row"><span>#{ticket}</span>
          <BusinessPerson person={patient} detail={patient.email}/>
          <span>{waitingDoctors[index]!.name}</span><span>Room 0{index + 1}</span><span className="nb-status" data-state={status}>{status}</span>
        </div>)}
      {!matches.length && <div className="nb-empty" role="status">No matching patients</div>}
    </div>
    {room !== undefined && <BusinessDialog title="Check in a patient" close={() => setRoom(undefined)}>
      <div className="nw-pick">{waitingDoctors.map((doctor, index) =>
        <button type="button" key={doctor.id} aria-pressed={index === room} onClick={() => setRoom(index)}>{doctor.department}</button>)}</div>
      <strong>Scheduled arrivals</strong>
      {arrivals.map(patient => <button key={patient.id} className="nw-arrival" type="button" onClick={() => {
        setQueue([...queue, { patient, room, ticket:101 + queue.length, status:'Waiting' }]);
        setRoom(undefined);
        setTab('All patients');
        setQuery('');
      }}><BusinessPerson person={patient} detail={patient.email}/>+</button>)}
    </BusinessDialog>}
  </div>;
}
