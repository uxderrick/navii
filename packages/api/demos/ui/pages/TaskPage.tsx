'use client';

import { useState } from 'react';
import { Avatar } from '../People.js';
import { CommentThread } from '../Collaboration.js';
import { ReviewerPicker } from '../Choosing.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './TaskPage.css';

function LaunchChecklist() {
  const steps = ['Confirm final headline', 'Test the pricing link', 'Check mobile spacing'];
  const [done, setDone] = useState([0, 1]);
  return <div className="nft-block">
    <strong>Checklist <span>{done.length} / {steps.length}</span></strong>
    <progress aria-label="Checklist progress" value={done.length} max={steps.length}/>
    {steps.map((title, i) => <label key={title}><input type="checkbox" checked={done.includes(i)}
      onChange={e => setDone(e.target.checked ? [...done, i] : done.filter(item => item !== i))}/>{title}</label>)}
  </div>;
}

function LaunchFiles() {
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState(false);
  return <div className="nft-block">
    <strong>Attachments <span>{1 + files.length}</span></strong>
    <button className="nft-file" type="button" aria-expanded={notes} onClick={() => setNotes(!notes)}>
      <span>TXT</span>Launch brief.txt <small>{notes ? 'Close' : 'Preview'}</small>
    </button>
    {notes && <p>Launch date · January 15<br/>Lead with the free plan. Keep the product tour above the fold and include a link to pricing.</p>}
    {files.map((file, i) => <button className="nft-file" type="button" key={i} aria-label={'Remove ' + file.name}
      onClick={() => setFiles(files.filter((_, index) => index !== i))}>
      <span>File</span>{file.name}<small>Remove</small>
    </button>)}
    <label className="nft-add">＋ Attach files<input type="file" multiple onChange={e => {
      setFiles([...files, ...Array.from(e.target.files ?? [])]);
      e.target.value = '';
    }}/></label>
  </div>;
}

export function TaskPage({ users }: { users: Person[] }) {
  const [complete, setComplete] = useState(false);
  const [comments, setComments] = useState(0);
  const initial = users.slice(1, 3).map((author, i) => ({ author,
    text: i ? 'The headline is updated. Can you check it on your phone?' : 'The new layout is ready for a final pass.' }));
  return <div className="np-page nft-task">
    <div className="nft-top">Website launch <span>/</span> FER-27
      <button type="button" aria-pressed={complete} onClick={() => setComplete(!complete)}>{complete ? 'Reopen task' : 'Mark complete'}</button>
    </div>
    <div className="nft-layout">
      <div className="nft-summary">
        <strong role="heading" aria-level={1}>Review the launch page</strong>
        <p>Check the new homepage on desktop and mobile before we send it to engineering. Flag anything that could block the launch.</p>
      </div>
      <div className="nft-meta">
        <strong>Details</strong>
        <div>Status <b data-done={complete}>{complete ? 'Done' : 'In review'}</b></div>
        <div>Priority <b>High</b></div>
        <div>Due date <span>Jan 8, 2027</span></div>
        {users[0] && <div>Assignee <span><Avatar user={users[0]} size={30}/>{users[0].name}</span></div>}
        <strong>Reviewers</strong>
        <ReviewerPicker users={users.slice(1)}/>
      </div>
      <div>
        <LaunchChecklist/>
        <LaunchFiles/>
        <div className="nft-block">
          <strong>Comments <span>{initial.length + comments}</span></strong>
          <CommentThread users={users} initial={initial} onReply={() => setComments(count => count + 1)}
            {...(users[0] ? { author: users[0] } : {})}/>
        </div>
      </div>
    </div>
  </div>;
}
