'use client';

import { useEffect, useRef, useState } from 'react';
import { Avatar } from '../People.js';
import { ChatBubble, MessageComposer } from '../Messaging.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './InboxPage.css';

const inboxSamples = [
  ['Here’s the new palette for the studio. What do you think?', 'Love the lilac! Can we use it for the covers too?', 'Yes! I’ll bring a few options to the review.', '10:42 AM'],
  ['The mobile build is ready to test.', 'Great, I’ll try it on my phone.', 'I’ve added a few notes for you.', '10:26 AM'],
  ['Which cover should we use for launch?', 'Let’s go with the lilac one.', 'Good choice. I’ll send it to print.', '9:55 AM'],
  ['The new team photos are ready!', 'Thanks! They look great.', 'I’ll upload the originals too.', '9:31 AM'],
  ['Can we review the dashboard together?', 'I’m free after lunch.', 'Does 2 pm work for you?', '9:12 AM'],
  ['I added the research notes to the brief.', 'Thank you, I’ll read them today.', 'Look at the last interview first.', '8:48 AM'],
  ['Did you get the customer feedback?', 'Yes, I shared it with the team.', 'Thanks for the quick turnaround!', '8:32 AM'],
  ['Can I grab a minute before standup?', 'Of course. What’s up?', 'It’s about the new sign-in flow.', '8:25 AM'],
  ['Have you seen the workshop signups?', 'We’re almost at capacity!', 'Should we add a second session?', '8:07 AM'],
  ['Can we sync on the icons?', 'I’ll send a calendar invite.', 'Perfect, see you then.', '8:00 AM'],
] as const;

type InboxReply = { text: string; time: string };

function InboxThread({ users, person, index, visible, replies, send }: {
  users: Person[]; person: Person; index: number; visible: boolean; replies: InboxReply[]; send: (text: string) => void;
}) {
  const log = useRef<HTMLDivElement>(null);
  const [text, answer, followUp, time] = inboxSamples[index % inboxSamples.length]!;
  useEffect(() => {
    if (visible && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [replies.length, visible]);

  return <div className="np-inbox-thread" hidden={!visible}>
    <div className="np-inbox-log" role="log" aria-label={'Conversation with ' + person.email} ref={log} tabIndex={0}>
      <div className="np-inbox-day">Today</div>
      <div className="np-inbox-in">
        <Avatar user={person} size={32}/>
        <div>{text}
          {index === 0 && <span className="np-inbox-palette" role="img" aria-label="Studio palette in ink, violet, lilac, blush and apricot">
            {['#28243f', '#6339e8', '#c5b0ff', '#ffcaca', '#ffb661'].map(color =>
              <span key={color} style={{ backgroundColor: color }}/>)}
          </span>}
        </div>
      </div>
      <div className="np-inbox-out">{answer}</div>
      <ChatBubble users={users} compact sender={person} text={followUp} time={time} receipt=""/>
      {replies.map((reply, i) => <div className="np-inbox-out" key={i}>{reply.text}<small>{reply.time}</small></div>)}
    </div>
    <MessageComposer users={users} compact onSend={({ text, attachment }) => {
      send([text, attachment?.name].filter(Boolean).join(' · '));
    }}/>
  </div>;
}

export function InboxPage({ users }: { users: Person[] }) {
  const [query, setQuery] = useState('');
  const [unread, setUnread] = useState(false);
  // Keep visited composers mounted so switching conversations preserves local drafts.
  const [opened, setOpened] = useState<string[]>(users[0] ? [users[0].id] : []);
  const [detail, setDetail] = useState(false);
  const [messages, setMessages] = useState<Map<string, InboxReply[]>>(new Map());
  const active = users.find(person => person.id === opened.at(-1)) ?? users[0];
  const contacts = users.map((person, index) => ({
    person, sample: inboxSamples[index % inboxSamples.length]!, last: messages.get(person.id)?.at(-1),
    isUnread: index % 3 === 1 && !opened.includes(person.id),
  }));
  const matches = contacts.filter(({ person, isUnread }) => (!unread || isUnread) &&
    [person.name, person.department, person.email].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const back = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const origin = useRef<HTMLButtonElement | null>(null);

  function close() {
    setDetail(false);
    requestAnimationFrame(() => (origin.current?.isConnected ? origin.current : search.current)?.focus());
  }

  return <div className="np-page np-inbox">
    <div className="np-inbox-layout" data-detail={detail}>
      <div className="np-inbox-list">
        <div className="np-inbox-title">
          <strong>Inbox</strong>
          <button type="button" aria-pressed={unread} onClick={() => setUnread(!unread)}>
            Unread <span>{contacts.filter(item => item.isUnread).length}</span>
          </button>
        </div>
        <label className="np-inbox-search">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/>
          </svg>
          <input type="search" ref={search} aria-label="Search conversations" placeholder="Search conversations"
            value={query} onChange={e => setQuery(e.target.value)}/>
        </label>
        <div className="np-inbox-contacts">
          {!matches.length && <span role="status">{unread && !query ? 'You’re all caught up' : 'No conversations found'}</span>}
          {matches.map(({ person, sample, last, isUnread }) => <button type="button" key={person.id}
            aria-label={'Open ' + person.email} aria-pressed={active?.id === person.id} data-unread={isUnread}
            onClick={event => {
              origin.current = event.currentTarget;
              setOpened([...opened.filter(id => id !== person.id), person.id]);
              setDetail(true);
              requestAnimationFrame(() => back.current?.focus());
            }}>
            <Avatar user={person} size={44}/>
            <span className="np-inbox-summary">
              <strong>{person.name}{users.some(other => other.name === person.name && other.id !== person.id) &&
                <span> · {person.department}</span>}</strong>
              <small>{last?.time ?? sample[3]}</small>
              <span>{last ? 'You: ' + last.text : sample[2]}</span>
            </span>
          </button>)}
        </div>
      </div>
      {active && <div className="np-inbox-detail" onKeyDown={event => {
        if (event.key === 'Escape' && back.current?.offsetWidth &&
          !event.currentTarget.querySelector('[aria-expanded=true]')) close();
      }}>
        <div className="np-inbox-top">
          <button className="np-inbox-back" type="button" aria-label="Back to inbox" ref={back} onClick={close}>
            <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>
          </button>
          <Avatar user={active} size={42}/>
          <span><strong>{active.name}</strong><small>{active.email}</small></span>
          <span className="np-inbox-department">{active.department}</span>
        </div>
        {users.map((person, index) => (opened.includes(person.id) || active.id === person.id) &&
          <InboxThread key={person.id} person={person} users={users} visible={active.id === person.id} index={index}
            replies={messages.get(person.id) ?? []} send={text => {
              const time = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
              setMessages(current => new Map(current).set(person.id, [...current.get(person.id) ?? [], { text, time }]));
            }}/>)}
      </div>}
    </div>
  </div>;
}
