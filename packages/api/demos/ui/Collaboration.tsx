'use client';

import { useRef, useState } from 'react';
import { Avatar } from './People.js';
import type { Person } from '../people-picker/PeoplePicker.js';
import './Collaboration.css';

type CollaborationProps = { users: Person[]; compact?: boolean };
type Reply = { author: Person; text: string };

export function CommentThread({ users, compact, author = users[2] ?? users[0], initial, onReply }: CollaborationProps & {
  author?: Person; initial?: Reply[]; onReply?: (reply: Reply) => void;
}) {
  const [messages, setMessages] = useState(() => initial ?? users.slice(0, 2).map((person, i) => ({
    author: person, text: i ? 'Yes! I’ll update the mockup.' : 'Can we try the mint cover?',
  })));
  const [draft, setDraft] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  return <div className="nv-social" data-small={compact}>
    <div ref={log} className="nv-log" role="log" aria-label="Comments" tabIndex={0}>
      {messages.map(({ author: original, text }, i) => {
        const person = users.find(user => user.id === original.id) ?? original;
        return <div className="nv-note" key={i}>
          {!compact && <span aria-hidden="true"><Avatar user={person} size={36}/></span>}
          <span><strong title={person.email}>{person.name}</strong>{text}</span>
        </div>;
      })}
    </div>
    <form onSubmit={event => {
      event.preventDefault();
      if (!author || !draft.trim()) return;
      const reply = { author, text: draft.trim() };
      setMessages(previous => [...previous, reply]);
      setDraft('');
      input.current?.focus();
      requestAnimationFrame(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; });
      onReply?.(reply);
    }}>
      <input ref={input} aria-label="Reply" placeholder="Write a reply…" value={draft}
        disabled={!author} onChange={event => setDraft(event.target.value)}/>
      <button disabled={!author || !draft.trim()} type="submit" aria-label="Post reply">↑</button>
    </form>
  </div>;
}

export function Reactions({ users, compact, message = 'The new cover is live!', counts = { '👏': 5, '❤️': 3, '🔥': 1 }, onReact }: CollaborationProps & {
  message?: string; counts?: Record<string, number>; onReact?: (emoji: string, selected: boolean) => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  return <div className="nv-social" data-small={compact}>
    {!compact && <div className="nv-note">
      {users[0] && <span aria-hidden="true"><Avatar user={users[0]} size={38}/></span>}
      <span><strong>{users[0]?.name}</strong>{message}</span>
    </div>}
    <div className="nv-react" role="group" aria-label="Reactions">
      {Object.entries(counts).map(([emoji, count]) => {
        const active = selected.includes(emoji);
        return <button type="button" key={emoji} aria-pressed={active} onClick={() => {
          setSelected(active ? selected.filter(item => item !== emoji) : [...selected, emoji]);
          onReact?.(emoji, !active);
        }}><span>{emoji}</span>{count + Number(active)}</button>;
      })}
    </div>
  </div>;
}

type Notice = { id: string; author: Person; text: string; read?: boolean };

export function Notifications({ users, compact, items, onRead }: CollaborationProps & {
  items?: Notice[]; onRead?: (id: string, read: boolean) => void;
}) {
  const notices = items ?? users.slice(0, 3).map<Notice>((author, i) => ({
    id: author.id, author, text: ['mentioned you', 'replied to you', 'joined the team'][i]!, read: i === 2,
  }));
  const [changed, setChanged] = useState(() => new Map<string, boolean>());
  const isRead = (item: Notice) => changed.get(item.id) ?? item.read ?? false;
  const unread = notices.filter(item => !isRead(item)).length;
  return <div className="nv-social" data-small={compact}>
    <div className="nv-unread" role="status">Notifications <span>{unread} unread</span></div>
    {notices.map(item => <button key={item.id} type="button" className="nv-note" data-read={isRead(item)}
      aria-label={item.author.name + ' ' + item.text + ', mark as ' + (isRead(item) ? 'unread' : 'read')}
      onClick={() => {
        const read = !isRead(item);
        setChanged(new Map(changed).set(item.id, read));
        onRead?.(item.id, read);
      }}>
      {!compact && <Avatar user={item.author} size={36}/>}
      <span><strong>{item.author.name}</strong>{item.text}</span>
    </button>)}
  </div>;
}

export function Comment({ users, compact, initialText = 'Could we try a warmer background?', onSave }: CollaborationProps & {
  initialText?: string; onSave?: (text: string) => void;
}) {
  const [text, setText] = useState(initialText);
  const [draft, setDraft] = useState<string | null>(null);
  const edit = useRef<HTMLButtonElement>(null);
  const author = users[0];
  if (!author) return null;
  function close() {
    setDraft(null);
    edit.current?.focus();
  }
  return <div className="nv-social" data-small={compact}>
    <div className="nv-note">
      <Avatar user={author} size={compact ? 28 : 40}/>
      <strong>{author.name}</strong>
      <button className="nv-edit" ref={edit} type="button" onClick={() => draft === null ? setDraft(text) : close()}>
        {draft === null ? 'Edit' : 'Cancel'}
      </button>
    </div>
    {draft === null ? <div className="nv-note">{text}</div> : <form onSubmit={event => {
      event.preventDefault();
      if (!draft.trim()) return;
      setText(draft.trim());
      close();
      onSave?.(draft.trim());
    }}>
      <input aria-label="Edit comment" autoFocus value={draft} onChange={e => setDraft(e.target.value)}
        onKeyDown={e => { if (e.key === 'Escape') close(); }}/>
      <button disabled={!draft.trim()} aria-label="Save comment">✓</button>
    </form>}
  </div>;
}

type Activity = { id: string; person: Person; action: string; time: string; mentionsMe?: boolean };

export function ActivityFeed({ users, compact, events }: CollaborationProps & { events?: Activity[] }) {
  const [mentions, setMentions] = useState(false);
  const feed = events ?? users.slice(0, 3).map((person, i) => ({
    id: person.id, person, action: ['shared a draft', 'mentioned you', 'joined Design'][i],
    time: ['2m', '15m', '1h'][i], mentionsMe: i === 1,
  }));
  const visible = feed.filter(event => !mentions || event.mentionsMe);
  return <div className="nv-social" data-small={compact}>
    <div className="nv-react">
      {['All activity', 'Mentions'].map((label, i) => <button type="button" key={label}
        aria-pressed={mentions === !!i} onClick={() => setMentions(!!i)}>{label}</button>)}
    </div>
    <div className="nv-log" aria-live="polite" tabIndex={0}>
      {!visible.length && <div className="nv-note">No activity</div>}
      {visible.map(event => <div key={event.id} className="nv-note">
        <Avatar user={event.person} size={compact ? 26 : 36}/>
        <span><strong>{event.person.name}</strong> {event.action}</span>
        <small>{event.time}</small>
      </div>)}
    </div>
  </div>;
}
