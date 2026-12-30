'use client';

import { createContext, useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Navii } from '@usenavii/react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import './PeoplePicker.css';

export const AvatarMotion = createContext(false);

export function AnimatedAvatars({ enabled = true, children }: { enabled?: boolean; children: React.ReactNode }) {
  const [motion, setMotion] = useState(false);
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setMotion(!reduced.matches);
    sync();
    reduced.addEventListener('change', sync);
    return () => reduced.removeEventListener('change', sync);
  }, []);
  return <AvatarMotion.Provider value={enabled && motion}>{children}</AvatarMotion.Provider>;
}

export type Person = {
  id: string;
  name: string;
  email: string;
  department: string;
  job?: string;
  photo?: string;
};
export type Variant = 'single' | 'multiple' | 'mention' | 'stack' | 'permissions';
export type Selection = Person & { role?: 'Viewer' | 'Editor' };
export type Search = (query: string, signal: AbortSignal) => Promise<Person[]>;

type Props = {
  users: Person[];
  value: Selection[];
  onChange: (next: Selection[]) => void;
  variant?: Variant;
  search?: Search;
  dark?: boolean;
  defaultOpen?: boolean;
  inline?: boolean;
  currentUserId?: string;
};

export function filterPeople(users: Person[], query: string) {
  const words = query.trim().toLowerCase().replace(/^@/, '').split(/\s+/);
  return users.filter(user => {
    const text = [user.name, user.email, user.department].join(' ').toLowerCase();
    return words.every(word => text.includes(word));
  });
}

export function togglePerson(value: Selection[], person: Person, variant: Variant) {
  const exists = value.some(item => item.id === person.id);
  if (exists) return value.filter(item => item.id !== person.id);
  if (variant === 'single') return [person];
  return [...value, person];
}

function Face({ user }: { user: Person }) {
  const animated = useContext(AvatarMotion);
  return <span className="pp-face" aria-hidden="true">
    <Avatar>
      {user.photo && <AvatarImage src={user.photo} alt="" />}
      <AvatarFallback><Navii as="img" animated={animated} seed={user.id} size={34} {...(user.job && { job: user.job })} /></AvatarFallback>
    </Avatar>
  </span>;
}

const labels = {
  single: 'Assignee', multiple: 'Team members', mention: 'Mention teammates',
  stack: 'Collaborators', permissions: 'Share access',
};

export function PeoplePicker({ users, value, onChange, variant = 'single',
  search, dark, inline = false, defaultOpen = false, currentUserId }: Props) {
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [remote, setRemote] = useState<Person[] | 'loading' | 'error'>('loading');
  const multi = variant !== 'single';
  const local = useMemo(() => search ? [] : filterPeople(users, query), [users, query, search]);
  const data = search ? remote : local;
  const results = Array.isArray(data) ? data.slice(0, 50) : [];
  const single = !multi && !open ? value[0] : undefined;
  const duplicateNames = useMemo(() => {
    const seen = new Map<string, string>();
    const duplicates = new Set<string>();
    for (const { name, id } of [...users, ...value]) {
      if (seen.has(name) && seen.get(name) !== id) duplicates.add(name);
      seen.set(name, id);
    }
    return duplicates;
  }, [users, value]);
  const index = Math.min(active, results.length - 1);
  const optionId = (i: number) => uid + '-item-' + i;

  useEffect(() => {
    if (!open || !search) return;
    const request = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const rows = await search(query, request.signal);
        if (!request.signal.aborted) setRemote(rows);
      } catch {
        if (!request.signal.aborted) setRemote('error');
      }
    }, 180);
    return () => { clearTimeout(timer); request.abort(); };
  }, [open, query, search]);

  function update(text: string) {
    setQuery(text);
    setActive(0);
    const list = document.getElementById(uid + '-list');
    if (list) list.scrollTop = 0;
    if (search && text !== query) setRemote('loading');
  }
  function close() { setOpen(false); update(''); }
  function choose(user: Person) {
    onChange(togglePerson(value, user, variant));
    update('');
    input.current?.focus({ preventScroll: true });
    setOpen(multi);
  }
  function navigate(next: number) {
    setActive(next);
    document.getElementById(optionId(next))?.scrollIntoView({ block: 'nearest' });
  }

  useEffect(() => {
    if (inline || !open) return;
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setOpen(false); setQuery(''); setActive(0); setRemote('loading');
      }
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open, inline]);

  return <div ref={root} className="pp" data-dark={dark} onBlur={event => {
    if (!inline && !event.currentTarget.contains(event.relatedTarget)) close();
  }}>
    <label htmlFor={uid}>{labels[variant]}</label>
    {!single && value.length > 0 && <div className={'pp-chosen pp-' + variant}>
      {value.map(user => <div className="pp-chip" key={user.id}>
        <button type="button" title={'Remove ' + user.email} aria-label={'Remove ' + user.email}
          onClick={() => choose(user)}>
          <Face user={user} />
          {variant !== 'stack' && <><span>{variant === 'mention' ? '@' : ''}{user.name}{duplicateNames.has(user.name) || search ? <small>{user.email}</small> : null}</span> ×</>}
        </button>
        {variant === 'permissions' && <button type="button" aria-label={'Editor access for ' + user.email}
          aria-pressed={user.role === 'Editor'} onClick={() => onChange(value.map(item =>
            item.id === user.id ? { ...item, role: item.role === 'Editor' ? 'Viewer' : 'Editor' } : item
          ))}>{user.role ?? 'Viewer'} ⇄</button>}
      </div>)}
    </div>}
    <div className="pp-field" data-assigned={!!single}>
      {single ? <Face user={single}/> : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="10" cy="10" r="7.5"/><path d="m16 16 5 5"/>
      </svg>}
      {single && <span className="pp-identity" aria-hidden="true">{single.name}<small>{single.email}</small></span>}
      <input id={uid} ref={input} role="combobox" autoComplete="off" spellCheck={false}
        aria-autocomplete="list" aria-expanded={open} aria-controls={uid+'-list'}
        aria-activedescendant={open && index >= 0 ? optionId(index) : undefined}
        placeholder={single ? '' : variant === 'mention' ? '@name or email' : 'Search people…'}
        aria-description={single ? 'Assigned to ' + single.name + ', ' + single.email : undefined}
        value={query}
        onClick={() => setOpen(true)} onFocus={() => setOpen(true)}
        onChange={e => { update(e.target.value); setOpen(true); }}
        onKeyDown={e => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === 'Backspace' && !query && value.length) {
            e.preventDefault(); onChange(value.slice(0, -1)); setOpen(true);
          }
          if (e.key === 'Escape' && open) { e.preventDefault(); close(); }
          if (e.key === 'Enter') {
            e.preventDefault();
            const item = results[index];
            if (!open) setOpen(true);
            else if (item) choose(item);
          }
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            setOpen(true);
            const delta = e.key === 'ArrowDown' ? 1 : -1;
            if (results.length) navigate(open ? (index + delta + results.length) % results.length : delta > 0 ? 0 : results.length - 1);
          }
        }}/>
      <button type="button" aria-label={single ? 'Unassign ' + single.email : query ? 'Clear search' : open ? 'Hide people' : 'Show people'}
        onPointerDown={e => e.preventDefault()} onClick={() => {
          if (single) { onChange([]); input.current?.focus(); setOpen(true); }
          else if (query) { update(''); input.current?.focus(); }
          else if (open) close();
          else { input.current?.focus(); setOpen(true); }
        }}>{single || query ? '×' : <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d={open ? 'M3 10l5-5 5 5' : 'M3 6l5 5 5-5'} fill="none" stroke="currentColor" strokeWidth="1.6"/>
        </svg>}</button>
    </div>
    <div className="pp-menu" hidden={!open}>
      <div role="listbox" aria-label={labels[variant]} id={uid+'-list'} aria-multiselectable={multi}>
        {results.map((user,i) => {
          const selected = value.some(v => v.id === user.id);
          return <div key={user.id} role="option" id={optionId(i)} aria-selected={selected}
            data-highlight={index === i} onPointerDown={e => e.preventDefault()}
            onPointerMove={e => { if (e.pointerType === 'mouse') setActive(i); }}
            onClick={() => choose(user)}>
            <Face user={user} />
            <span className="pp-info">{user.name}{currentUserId === user.id && ' (you)'}<small>{user.email}</small></span>
            <span className="pp-dept">{user.department}</span>
            <span className="pp-mark" aria-hidden="true">{selected && '✓'}</span>
          </div>;
        })}
      </div>
      <div role="status">{data === 'loading' ? 'Searching…' : data === 'error' ?
        'Could not load people. Try another search.' : !results.length ? 'No matching people' : data.length > 50 ? 'Showing 50 results. Refine your search.' : ''}</div>
    </div>
  </div>;
}
