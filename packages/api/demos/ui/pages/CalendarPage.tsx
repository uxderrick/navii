'use client';

import { useState } from 'react';
import { BusinessDialog, BusinessPerson, BusinessSearch, BusinessTitle } from './BusinessKit.js';
import { Avatar } from '../People.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './CalendarPage.css';

const visitDoctors = [
  { name: 'Dr. Mira Cole', department: 'General care', id: 'mira', job: 'doctor', email: 'mira@example.com' },
  { name: 'Dr. Kai Moss', department: 'Pediatrics', id: 'kai', job: 'doctor', email: 'kai@example.com' },
  { name: 'Dr. Lia Grey', department: 'Dental', id: 'lia', job: 'dentist', email: 'lia@example.com' },
];
const visitTimes = ['8 AM','9 AM','10 AM','11 AM','12 PM','1 PM','2 PM','3 PM'];
const visitKinds = ['Check-up', 'Follow-up', 'Consultation'];
type VisitSlot = { day: number; hour: number; doctor: number };
type ClinicVisit = VisitSlot & { patient: Person; kind: string; checked: boolean };

function VisitBooking({ patients, book }: { patients: Person[]; book: (person: Person, kind: string) => void }) {
  const [query, setQuery] = useState('');
  const [patient, setPatient] = useState<Person>();
  const [kind, setKind] = useState(visitKinds[0]!);
  const matches = patients.filter(user => (user.name + ' ' + user.email).toLowerCase().includes(query.toLowerCase().trim()));
  return <>
    <div className="nc-options">{visitKinds.map(item => <button key={item} type="button" aria-pressed={kind === item}
      onClick={() => setKind(item)}>{item}</button>)}</div>
    <BusinessSearch label="Find patient" value={query} change={text => { setPatient(undefined); setQuery(text); }}/>
    <div className="nc-patients">
      {matches.map(user => <button key={user.id} type="button" aria-pressed={patient?.id === user.id}
        onClick={() => setPatient(user)}><BusinessPerson person={user} detail={user.email}/></button>)}
      {!matches.length && <div role="status">No patients found</div>}
    </div>
    <button type="button" className="nb-primary" disabled={!patient} onClick={() => patient && book(patient, kind)}>Confirm visit</button>
  </>;
}

function visitDate(day: number) {
  return new Date(2026, 2, 18 + day).toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric', year:'numeric' });
}

export function CalendarPage({ users }: { users: Person[] }) {
  const [day, setDay] = useState(0);
  const [focus, setFocus] = useState(0);
  const [slot, setSlot] = useState<VisitSlot>();
  const [visits, setVisits] = useState<ClinicVisit[]>(() => users.slice(0, 10).map((patient, index) => ({
    day: 0, hour: [0, 1, 0, 1, 2, 3, 4, 5, 5, 6][index]!, doctor:index % 3, patient,
    kind: visitKinds[Math.floor(index / 2) % 3]!, checked:false,
  })));
  const today = visits.filter(item => item.day === day);
  const selected = today.find(item => item.hour === slot?.hour && item.doctor === slot.doctor);
  const available = users.filter(user => !today.some(item => item.hour === slot?.hour && item.patient.id === user.id));
  const [confirm, setConfirm] = useState(false);
  function close() { setSlot(undefined); setConfirm(false); }
  return <div className="np-page nb-kit nc-calendar">
    <BusinessTitle brand="Willow Clinic" title="Appointment calendar" section="Schedule"/>
    <div className="nc-nav">
      <button type="button" aria-label="Previous day" onClick={() => setDay(day - 1)}>‹</button>
      <strong>{visitDate(day)}</strong>
      <button type="button" aria-label="Next day" onClick={() => setDay(day + 1)}>›</button>
      {day !== 0 && <button type="button" onClick={() => setDay(0)}>Mar 18</button>}
      <span>{today.length} visits · {today.filter(visit => visit.checked).length} checked in</span>
    </div>
    <div className="nc-mobile">{visitDoctors.map((doctor, i) =>
      <button type="button" key={doctor.id} aria-pressed={focus === i} onClick={() => setFocus(i)}>
        <Avatar user={doctor} size={32}/>{doctor.department}
      </button>)}</div>
    <div className="nc-grid">
      <div className="nc-times"><span>Time</span>{visitTimes.map(time => <span key={time}>{time}</span>)}</div>
      {visitDoctors.map((doctor, i) => <div key={doctor.id} data-focus={focus === i}>
        <BusinessPerson person={doctor} detail={doctor.department}/>
        {visitTimes.map((time, hour) => {
          const visit = today.find(item => item.hour === hour && item.doctor === i);
          return <div key={time}>
            <button type="button" aria-label={(visit ? visit.patient.name : 'Book') + ', ' + doctor.name + ', ' + time}
              onClick={() => setSlot({ day, hour, doctor:i })} data-busy={!!visit}>
              {visit ? <><Avatar user={visit.patient} size={30}/><span>{visit.patient.name}
                <small>{visit.checked ? 'Checked in' : visit.kind} · 45 min</small></span></> : '+ Book'}
            </button>
          </div>;
        })}
      </div>)}
    </div>
    {slot && <BusinessDialog title={selected ? 'Visit details' : 'Book a visit'} close={close}>
      <BusinessPerson person={visitDoctors[slot.doctor]!} detail={visitDate(day) + ' · ' + visitTimes[slot.hour] + ' · 45 min'}/>
      {selected ? <>
        <BusinessPerson person={selected.patient} detail={selected.patient.email}/>
        <div className="nb-pair">{selected.kind}<b>{selected.checked ? 'Checked in' : 'Scheduled'}</b></div>
        {confirm ? <>
          <button className="nb-primary" type="button" onClick={() => { setVisits(visits.filter(item => item !== selected)); close(); }}>Confirm cancellation</button>
          <button type="button" onClick={() => setConfirm(false)}>Keep visit</button>
        </> : <>
          <button className="nb-primary" type="button" onClick={() => {
            setVisits(visits.map(item => item === selected ? { ...item, checked:!item.checked } : item)); close();
          }}>{selected.checked ? 'Undo check-in' : 'Check in'}</button>
          <button type="button" onClick={() => setConfirm(true)}>Cancel visit</button>
        </>}
      </> : <VisitBooking patients={available} book={(patient, kind) => {
        setVisits([...visits, { ...slot, patient, kind, checked:false }]); close();
      }}/>}
    </BusinessDialog>}
  </div>;
}
