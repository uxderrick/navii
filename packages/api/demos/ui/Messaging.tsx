'use client';

import { useRef, useState } from 'react';
import { Avatar } from './People.js';
import type { Person } from '../people-picker/PeoplePicker.js';
import './Messaging.css';

type MessagingProps = { users: Person[]; compact?: boolean };

export function ChatBubble({ users, compact, sender = users[0], text = 'The team page is ready for review ✨',
  time = '10:42 AM', receipt = 'Read', onLike }: MessagingProps & {
  sender?: Person; text?: string; time?: string; receipt?: string; onLike?: (liked: boolean) => void;
}) {
  const [liked, setLiked] = useState(false);
  if (!sender) return null;
  return <div className="nmsg-card nmsg-bubble" data-compact={compact}>
    <div className="nmsg-row">
      <Avatar user={sender} size={compact ? 28 : 38}/>
      <strong title={sender.email}>{sender.name}</strong>
      <small>{time}</small>
    </div>
    <div className="nmsg-text">{text}</div>
    <div className="nmsg-row">
      <small>{receipt}</small>
      <button type="button" aria-label="Like message" aria-pressed={liked}
        onClick={() => { setLiked(!liked); onLike?.(!liked); }}>{liked ? '♥' : '♡'}</button>
    </div>
  </div>;
}

type Outgoing = { text: string; attachment: File | null };

export function MessageComposer({ users, compact, onSend }: MessagingProps & {
  onSend?: (message: Outgoing) => void;
}) {
  const [text, setText] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [menu, setMenu] = useState<'people' | 'emoji' | null>(null);
  const [last, setLast] = useState('');
  const editor = useRef<HTMLTextAreaElement>(null);
  const upload = useRef<HTMLInputElement>(null);

  function insert(value: string) {
    const field = editor.current!;
    const start = field.selectionStart;
    setText(text.slice(0, start) + value + text.slice(field.selectionEnd));
    setMenu(null);
    field.focus();
    requestAnimationFrame(() => editor.current?.setSelectionRange(start + value.length, start + value.length));
  }
  return <form className="nmsg-card" data-compact={compact} onKeyDown={event => {
    if (event.key === 'Escape' && menu) { setMenu(null); editor.current?.focus(); }
  }} onSubmit={event => {
    event.preventDefault();
    if (!text.trim() && !attachment) return;
    onSend?.({ text: text.trim(), attachment });
    setLast([text.trim(), attachment?.name].filter(Boolean).join(' · '));
    setText('');
    setAttachment(null);
    setMenu(null);
    editor.current?.focus();
  }}>
    <div role="status" className="nmsg-sent">{last}</div>
    <textarea ref={editor} rows={compact ? 2 : 3} placeholder="Write a message…" aria-label="Message"
      value={text} onChange={event => setText(event.target.value)} onFocus={() => setMenu(null)}/>
    {attachment && <button type="button" aria-label={'Remove ' + attachment.name}
      onClick={() => setAttachment(null)}>{attachment.name} ×</button>}
    <div className="nmsg-row">
      <button type="button" aria-label="Mention someone" disabled={!users.length} aria-expanded={menu === 'people'}
        onClick={() => setMenu(menu === 'people' ? null : 'people')}>@</button>
      <button type="button" aria-label="Add emoji" aria-expanded={menu === 'emoji'}
        onClick={() => setMenu(menu === 'emoji' ? null : 'emoji')}>🙂</button>
      <input hidden type="file" ref={upload} aria-label="Attach file" onChange={event => {
        const file = event.target.files?.[0];
        if (file) setAttachment(file);
        event.target.value = '';
      }}/>
      <button type="button" aria-label="Choose attachment" onClick={() => { setMenu(null); upload.current?.click(); }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M19 11l-8 8a5 5 0 0 1-7-7l9-9a4 4 0 1 1 6 6l-9 9a2.5 2.5 0 0 1-3.5-3.5L15 6"/>
        </svg>
      </button>
      <button type="submit" className="nmsg-primary" disabled={!text.trim() && !attachment} aria-label="Send">↑</button>
    </div>
    {menu === 'people' && <div className="nmsg-list">
      {users.map(person => <button type="button" key={person.id} className="nmsg-row"
        onClick={() => insert('@' + person.email.split('@')[0] + ' ')}>
        <Avatar user={person} size={28}/><span>{person.name}<small>{person.email}</small></span>
      </button>)}
    </div>}
    {menu === 'emoji' && <div className="nmsg-row">{['🎉','❤️','👍','👀'].map(emoji =>
      <button type="button" key={emoji} onClick={() => insert(emoji)}>{emoji}</button>)}</div>}
  </form>;
}

type LinkRole = 'Can view' | 'Can edit';

export function ShareDialog({ users, compact, url, initialRoles, onChange }: MessagingProps & {
  url?: string; initialRoles?: Record<string, LinkRole>; onChange?: (person: Person, role: LinkRole) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [roles, setRoles] = useState(initialRoles ?? {});
  const [feedback, setFeedback] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(url ?? window.location.href);
      setFeedback('Copied');
    } catch { setFeedback('Copy failed'); }
  }
  return <div className="nmsg-card nmsg-launch" data-compact={compact}>
    {!compact && <span aria-hidden="true">{users.slice(0, 3).map(person =>
      <Avatar key={person.id} user={person} size={34}/>)}</span>}
    <button type="button" className="nmsg-primary" aria-haspopup="dialog"
      onClick={() => { setFeedback(''); dialog.current?.showModal(); }}>Share</button>
    <dialog ref={dialog} className="nmsg-card" data-compact={compact} aria-label="Share access">
      <div className="nmsg-row">
        <strong>Share access</strong>
        <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>×</button>
      </div>
      <div className="nmsg-list">
        {!users.length && <small>No members</small>}
        {users.map(person => {
          const role = roles[person.id] ?? 'Can view';
          return <div key={person.id} className="nmsg-row">
            {!compact && <Avatar user={person} size={32}/>}
            <span>{person.name}<small>{person.email}</small></span>
            <button type="button" aria-label={role + ' · ' + person.email} aria-pressed={role === 'Can edit'}
              onClick={() => {
                const next = role === 'Can edit' ? 'Can view' : 'Can edit';
                setRoles({ ...roles, [person.id]: next });
                onChange?.(person, next);
              }}>{role}</button>
          </div>;
        })}
      </div>
      <button type="button" className="nmsg-primary" aria-live="polite" onClick={copy}>{feedback || 'Copy link'}</button>
    </dialog>
  </div>;
}
