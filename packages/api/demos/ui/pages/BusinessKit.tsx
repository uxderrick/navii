'use client';

import { useEffect, useRef } from 'react';
import { Avatar } from '../People.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './BusinessKit.css';

const businessSymbols = {
  'Willow Clinic': 'M3 3v5a6 6 0 0 0 12 0V3M3 3h2m8 0h2M9 14v2a5 5 0 0 0 10 0v-4M21 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  'Oakfield School': 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  'Market Lane': 'M3 10l2-7h14l2 7M4 12v9h16v-9M3 10q3 6 6 0 3 6 6 0 3 6 6 0M9 21v-5h6v5',
  'Studio North': 'M19 8V4H5a2 2 0 0 0 0 4h16v13H5a2 2 0 0 1-2-2V6m18 6h-4a2 2 0 0 0 0 4h4',
};

export function BusinessTitle({ brand, title, section, children }: {
  brand: keyof typeof businessSymbols; title: string; section: string; children?: React.ReactNode;
}) {
  return <>
    <div className="nb-trail">
      <svg width="30" height="30" viewBox="0 0 24 24" stroke="white" fill="none" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <path d={businessSymbols[brand]}/>
      </svg>
      <b>{brand}</b><span aria-hidden="true">›</span>{section}
    </div>
    <div className="nb-title"><strong role="heading" aria-level={1}>{title}</strong>{children}</div>
  </>;
}

export function BusinessTabs({ options, active, choose }: {
  options: string[]; active: string; choose: (label: string) => void;
}) {
  return <div className="nb-tabs" role="group" aria-label="Views">
    {options.map(label => <button type="button" key={label} aria-pressed={label === active}
      onClick={() => choose(label)}>{label}</button>)}
  </div>;
}

export function BusinessSearch({ label, value, change }: { label: string; value: string; change: (value: string) => void }) {
  return <label className="nb-search">
    <svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/>
    </svg>
    <input aria-label={label} type="search" placeholder={label} value={value} onChange={e => change(e.target.value)}/>
  </label>;
}

export function BusinessPerson({ person, detail }: { person: Person; detail: string }) {
  return <span className="nb-person"><span aria-hidden="true"><Avatar user={person} size={36}/></span>
    <span>{person.name}<small>{detail}</small></span>
  </span>;
}

export function BusinessDialog({ title, close, children }: {
  title: string; close: () => void; children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} aria-label={title} className="nb-dialog" onClose={close}
    onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
    <div>
      <div className="nb-heading"><strong>{title}</strong><button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>×</button></div>
      {children}
    </div>
  </dialog>;
}
