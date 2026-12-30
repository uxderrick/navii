'use client';

import { useState } from 'react';
import { Avatar } from '../People.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './FlightPage.css';

const occupiedSeats = new Set(['11B','11E','12C','12D','13A','13B','13F','14D','14F','15B','16D','16E']);
const cabinRows = [11,12,13,14,15,16];
const cabinColumns = ['A','B','C','','D','E','F'];

function FlightRoute() {
  return <div className="ncf-route">
    <div><small>Accra</small><strong>ACC</strong><span>10:30</span></div>
    <div className="ncf-path">
      <svg viewBox="0 0 36 36" fill="currentColor" width="33" height="33" aria-hidden="true">
        <path d="M1 10h4l5 5h6L11 2h5l9 13h6q5 0 5 3t-5 3h-6l-9 13h-5l5-13h-6l-5 5H1l3-8z"/>
      </svg>
    </div>
    <div><small>Lagos</small><strong>LOS</strong><span>12:40</span></div>
    <div className="ncf-details">
      <div><small>Flight</small>CA 204</div>
      <div><small>Gate</small>B4</div>
      <div><small>Boarding</small>09:45</div>
    </div>
  </div>;
}

function BoardingCard({ person, seat }: { person: Person; seat: string }) {
  return <div className="ncf-pass">
    <div><Avatar user={person} size={46}/><strong>{person.name}</strong><b>{seat}</b></div>
    <div className="ncf-stub">
      <span>ACC → LOS</span><span>CA 204 · Gate B4</span>
      <div aria-hidden="true"/>
      <small>Sample pass · Not valid for travel</small>
    </div>
  </div>;
}

export function FlightPage({ users }: { users: Person[] }) {
  const passengers = users.slice(0,2);
  const [active,setActive] = useState(0);
  const [seats,setSeats] = useState(['14A','14B']);
  const [confirmed,setConfirmed] = useState(false);
  const passenger = passengers[active];
  return <div className="np-page nc-flight">
    <div className="ncf-heading">
      <strong role="heading" aria-level={1}>{confirmed ? 'Boarding passes' : 'Flight check-in'}</strong>
      <span>Coast Air</span>
    </div>
    <FlightRoute/>
    {passenger && <div className="ncf-content" data-done={confirmed}>
      {confirmed ? <div className="ncf-passes">
        {passengers.map((person,i) => <BoardingCard key={person.id} person={person} seat={seats[i]!}/>)}
      </div> : <>
        <div className="ncf-people">
          <strong>Passengers</strong>
          {passengers.map((person,i) => <button key={person.id} type="button" aria-pressed={active === i} onClick={() => setActive(i)}>
            <Avatar user={person} size={44}/>
            <span>{person.name}<small>Economy · {seats[i]!.endsWith('A') || seats[i]!.endsWith('F') ? 'Window' :
              seats[i]!.endsWith('C') || seats[i]!.endsWith('D') ? 'Aisle' : 'Middle'}</small></span>
            <b>{seats[i]}</b>
          </button>)}
        </div>
        <div className="ncf-seating">
          <strong>Choose a seat</strong>
          <div className="ncf-key"><span>Available</span><span>Selected</span><span>Taken</span></div>
          <div className="ncf-map" role="group" aria-label={'Seat for ' + passenger.name}>
            {cabinColumns.map(column => <small key={column}>{column}</small>)}
            {cabinRows.flatMap(row => cabinColumns.map(column => {
              const seat = row + column;
              if (!column) return <small key={row}>{row}</small>;
              const held = passengers.find((_,i) => i !== active && seats[i] === seat);
              return <button key={seat} data-seat={seat} type="button" disabled={occupiedSeats.has(seat) || !!held}
                aria-pressed={seats[active] === seat} data-held={!!held} aria-label={'Seat ' + seat + (held ? ', ' + held.name : '')}
                onClick={() => setSeats(seats.map((value,i) => i === active ? seat : value))}>
                {seats[active] === seat ? '✓' : held ? held.name.slice(0,1) : ''}
              </button>;
            }))}
          </div>
        </div>
      </>}
      <div className="ncf-cta">
        <div role="status">{confirmed ? 'Demo check-in complete' : passenger.name + ' · Seat ' + seats[active]}</div>
        <button type="button" onClick={() => setConfirmed(!confirmed)}>{confirmed ? 'Edit seats' : 'Confirm seats'}</button>
      </div>
    </div>}
  </div>;
}
