'use client';

import { useState } from 'react';
import { BusinessDialog, BusinessPerson, BusinessSearch, BusinessTabs, BusinessTitle } from './BusinessKit.js';
import { AvatarGroup } from '../People.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './GradesPage.css';

const gradeSubjects = ['Science','Reading','Mathematics'];
type GradeEntry = { student: Person; scores: number[]; attendance: string; group: string };
function gradeMean(values: number[]) {
  return values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) + '%' : '—';
}

function GradeEditor({ entry, save }: { entry: GradeEntry; save: (entry: GradeEntry) => void }) {
  const [attendance, setAttendance] = useState(entry.attendance);
  const [scores, setScores] = useState(entry.scores.map(String));
  return <form className="nb-stack" onSubmit={event => {
    event.preventDefault();
    save({ ...entry, scores:scores.map(Number), attendance });
  }}>
    <BusinessPerson person={entry.student} detail={entry.student.email}/>
    <div className="ng-grade"><small>Overall grade</small>{scores.every(value => value && Number(value) >= 0 && Number(value) <= 100) ?
      gradeMean(scores.map(Number)) : '—'}</div>
    <div>{gradeSubjects.map((subject, i) => <label className="nb-pair" key={subject}>{subject}
      <input type="number" required min="0" max="100" step="1" value={scores[i]} onChange={event =>
        setScores(scores.map((score, index) => index === i ? event.target.value : score))}/>
    </label>)}</div>
    <div className="ng-attendance" role="group" aria-label="Attendance">
      {['Present','Late','Absent'].map(option => <button type="button" key={option} aria-pressed={attendance === option}
        onClick={() => setAttendance(option)}>{option}</button>)}
    </div>
    <button className="nb-primary" type="submit">Save changes</button>
  </form>;
}

export function GradesPage({ users }: { users: Person[] }) {
  const [entries, setEntries] = useState<GradeEntry[]>(() => users.map((student, i) => ({
    student, group:i % 2 ? 'Group B' : 'Group A',
    scores:[92 - i * 7 % 19, 86 + i * 5 % 13, 96 - i * 3 % 21],
    attendance:i === 1 ? 'Late' : i === 3 ? 'Absent' : 'Present',
  })));
  const [group, setGroup] = useState('Class 6B');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<GradeEntry>();
  const [saved, setSaved] = useState('');
  const students = entries.filter(item => group === 'Class 6B' || item.group === group);
  const matches = students.filter(item => [item.student.name, item.student.email, item.attendance].join(' ')
    .toLowerCase().includes(query.toLowerCase().trim()));
  return <div className="np-page nb-kit ng-grades">
    <BusinessTitle brand="Oakfield School" section="Class 6B" title="Gradebook">
      <AvatarGroup users={students.map(item => item.student)} limit={3}/>
    </BusinessTitle>
    <BusinessTabs options={['Class 6B','Group A','Group B']} active={group} choose={setGroup}/>
    <div className="nb-card ng-summary">
      <div>Attendance<strong>{students.filter(item => item.attendance !== 'Absent').length} / {students.length}</strong>
        <small>Students in class</small></div>
      {gradeSubjects.map((label, index) => {
        const mean = gradeMean(students.map(item => item.scores[index]!));
        return <div key={label}>{label}<strong>{mean}</strong><div><span style={{ width:mean === '—' ? 0 : mean }}/></div></div>;
      })}
    </div>
    <div className="nb-card">
      <div className="nb-tools"><strong>Weekly grades</strong><span role="status">{saved}</span>
        <BusinessSearch label="Search students" value={query} change={setQuery}/>
      </div>
      <div className="nb-row nb-labels"><span>Student</span>{gradeSubjects.map(subject =>
        <span key={subject}>{subject}</span>)}<span>Attendance</span><span/></div>
      {matches.map(entry => <button type="button" key={entry.student.id} className="nb-row"
        aria-label={'Edit ' + entry.student.name + (users.filter(user => user.name === entry.student.name).length > 1 ? ', ' + entry.student.email : '')}
        onClick={() => { setEditing(entry); setSaved(''); }}>
        <BusinessPerson person={entry.student} detail={entry.group + ' · ' + entry.student.id}/>
        {entry.scores.map((score, index) => <span key={index}><small>{gradeSubjects[index]}</small>{score}%</span>)}
        <span className="nb-status" data-state={entry.attendance}>{entry.attendance}</span>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m3 16 14-14 5 5L8 21l-6 1zM14 5l5 5"/></svg>
      </button>)}
      {!matches.length && <div role="status" className="nb-empty">No matching students</div>}
    </div>
    {editing && <BusinessDialog title="Weekly report" close={() => setEditing(undefined)}>
      <GradeEditor entry={editing} save={next => {
        setEntries(entries.map(entry => entry === editing ? next : entry));
        setEditing(undefined);
        setSaved(next.student.name + ' · ' + gradeMean(next.scores));
      }}/>
    </BusinessDialog>}
  </div>;
}
