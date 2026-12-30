'use client';

import { useState } from 'react';
import { Avatar } from '../People.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './SendPage.css';

function cedi(cents: number) {
  return 'GH₵ ' + (cents / 100).toLocaleString('en-US',{ minimumFractionDigits:2, maximumFractionDigits:2 });
}

export function SendPage({ users }: { users: Person[] }) {
  const [stage,setStage] = useState<'amount'|'review'|'sent'>('amount');
  const [selected,setSelected] = useState(0);
  const [query,setQuery] = useState('');
  const [amount,setAmount] = useState('320');
  const [balance,setBalance] = useState(1248000);
  const recipient = users[selected];
  const cents = Math.round(Number(amount) * 100);
  const valid = /^\d{1,8}([.]\d{1,2})?$/.test(amount) && cents > 0;
  const matches = users.map((user,i) => ({user,i})).filter(({user}) =>
    (user.name + ' ' + user.email).toLowerCase().includes(query.trim().toLowerCase()));
  const editing = stage === 'amount';
  const sent = stage === 'sent';
  return <div className="np-page nc-send">
    <div className="ncs-heading"><strong role="heading" aria-level={1}>Send money</strong><span>Demo wallet</span></div>
    <div className="ncs-layout">
      <div className="ncs-contacts">
        <strong>Recipients</strong>
        <input type="search" placeholder="Search by name or email" aria-label="Find recipient" value={query}
          disabled={!editing} onChange={e => setQuery(e.target.value)}/>
        <div>{matches.map(({user,i}) => <button key={user.id} type="button" disabled={!editing} aria-pressed={selected === i}
          onClick={() => setSelected(i)}>
          <Avatar user={user} size={40}/><span>
            {selected === i && <i aria-hidden="true">✓</i>}{user.name}
            <small>{user.email}</small>
          </span>
        </button>)}
        {!matches.length && <span role="status">No matching recipients</span>}</div>
      </div>
      {recipient && <div className="ncs-transfer">
        <div className="ncs-wallet">
          <div><small>Available balance</small><b>{cedi(balance)}</b></div>
          <span>•••• 2048</span>
        </div>
        <div className="ncs-body">
          <strong role="status">{editing ? 'Transfer details' : sent ? 'Demo transfer complete' : 'Review transfer'}</strong>
          <div className="ncs-recipient">
            <Avatar user={recipient} size={54}/>
            <div>{recipient.name}<small>{recipient.email}</small></div>
          </div>
          {editing ? <>
            <label className="ncs-amount">GH₵<input inputMode="decimal" aria-label="Amount" placeholder="0.00" maxLength={11}
              value={amount} onChange={e => setAmount(e.target.value)}/></label>
            {(!valid || cents > balance) && <small role="alert">{valid ? 'Insufficient balance' : 'Enter a positive amount with up to two decimal places.'}</small>}
            <div className="ncs-quick">{[100,250,500].map(value =>
              <button key={value} type="button" aria-pressed={cents === value*100} onClick={() => setAmount(String(value))}>GH₵ {value}</button>)}</div>
          </> : <b className="ncs-amount">{cedi(cents)}</b>}
          <div className="ncs-summary">
            <div>Transfer fee<b>{cedi(0)}</b></div>
            <div>{sent ? 'Amount sent' : 'Recipient gets'}<b>{cedi(valid ? cents : 0)}</b></div>
          </div>
          {sent && <small>No real funds were transferred.</small>}
          <div className="ncs-actions">
            {stage === 'review' && <button type="button" onClick={() => setStage('amount')}>Edit</button>}
            <button type="button" disabled={editing && (!valid || cents > balance)} onClick={() => {
              if (editing) setStage('review');
              else if (sent) { setStage('amount'); setAmount(''); setQuery(''); }
              else { setBalance(balance - cents); setStage('sent'); }
            }}>{editing ? 'Review transfer' : sent ? 'Send again' : 'Confirm transfer'}</button>
          </div>
        </div>
      </div>}
    </div>
  </div>;
}
