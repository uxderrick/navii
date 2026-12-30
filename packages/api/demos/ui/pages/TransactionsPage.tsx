'use client';

import { useEffect, useRef, useState } from 'react';
import { BusinessDialog, BusinessPerson, BusinessSearch, BusinessTabs, BusinessTitle } from './BusinessKit.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './TransactionsPage.css';

const transferReasons = ['Photography','Catering','Petty cash','Payroll','Consulting','Refund','Supplies','Artwork','Workshop','Delivery'];
const transferStates = ['Completed','Pending','Completed','Completed','Scheduled','Failed','Completed','Completed','Scheduled','Completed'];
const transferAmounts = [320,440,150,2500,480,95,900,780,640,125];
function moneyText(amount: number) {
  return 'GH₵ ' + amount.toLocaleString('en-US', { minimumFractionDigits:2, maximumFractionDigits:2 });
}

function BalanceChart({ incoming, outgoing }: { incoming: number; outgoing: number }) {
  const series = [[730,380],[920,410],[1850,720],[1630,924],[2210,1530],[1980,670],[2470,1380],[2770,1510],
    [1910,1170],[2530,1380],[3130,890],[incoming,outgoing]];
  const peak = Math.max(1,...series.flat());
  const [hover, setHover] = useState(11);
  const [received, spent] = series[hover]!;
  const chart = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = chart.current!;
    // Keep the selected week visible when the preview switches device widths.
    const resize = new ResizeObserver(() => {
      const selected = row.querySelector('button[aria-pressed="true"]');
      if (!selected) return;
      const bounds = row.getBoundingClientRect();
      const week = selected.getBoundingClientRect();
      if (week.right > bounds.right) row.scrollLeft += week.right - bounds.right;
      else if (week.left < bounds.left) row.scrollLeft += week.left - bounds.left;
    });
    resize.observe(row);
    return () => resize.disconnect();
  }, []);
  return <div className="nb-card nx-summary">
    <div><span>Available balance</span><strong>{moneyText(12480 + incoming - outgoing)}</strong>
      <small>Studio North · 2048</small>
    </div>
    <div ref={chart} className="nx-bars" role="group" aria-label="Weekly activity">
      {series.map(([credit, debit], i) => <button type="button" key={i} aria-pressed={i === hover}
        aria-label={i === 11 ? 'This week' : 11 - i + (i === 10 ? ' week ago' : ' weeks ago')}
        onFocus={() => setHover(i)} onClick={() => setHover(i)} onMouseEnter={() => setHover(i)}>
        <i style={{ height:credit! / peak * 100 + '%' }}/><i style={{ height:debit! / peak * 100 + '%' }}/>
      </button>)}
    </div>
    <div className="nx-key" aria-live="polite">
      <small>{hover === 11 ? 'This week' : 11 - hover + (hover === 10 ? ' week ago' : ' weeks ago')}</small>
      <div>In <b>{moneyText(received!)}</b></div><div>Out <b>{moneyText(spent!)}</b></div>
    </div>
  </div>;
}

export function TransactionsPage({ users }: { users: Person[] }) {
  const [tab, setTab] = useState('All activity');
  const [query, setQuery] = useState('');
  const [reference, setReference] = useState('');
  const payments = users.map((person, i) => ({
    person, id:'NV-' + (1048 - i), reason:transferReasons[i % 10]!, amount:transferAmounts[i % 10]!,
    status:transferStates[i % 10]!, direction:i % 3 === 0 ? 'Incoming' : 'Outgoing',
  }));
  const selected = payments.find(item => item.id === reference);
  const matches = payments.filter(item => (tab === 'All activity' || item.direction === tab || item.status === tab) &&
    [item.person.name,item.person.email,item.id,item.reason,item.status].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  function total(direction: string) {
    return payments.filter(item => item.status === 'Completed' && item.direction === direction)
      .reduce((sum,item) => sum + item.amount,0);
  }
  const statement = ['Reference,Description,Direction,Amount (GHS),Status',
    ...matches.map(item => [item.id,item.reason,item.direction,item.amount,item.status].join(','))].join('\r\n');
  return <div className="np-page nb-kit nx-transfers">
    <BusinessTitle brand="Studio North" section="Payments" title="Transactions">
      <a download="transactions.csv" href={'data:text/csv;charset=utf-8,' + encodeURIComponent(statement)}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6"/>
        </svg>Export CSV
      </a>
    </BusinessTitle>
    <BusinessTabs options={['All activity','Incoming','Outgoing','Scheduled']} active={tab} choose={setTab}/>
    <BalanceChart incoming={total('Incoming')} outgoing={total('Outgoing')}/>
    <div className="nb-card">
      <div className="nb-tools"><strong>{tab === 'Scheduled' ? 'Scheduled payments' : 'Recent activity'}</strong>
        <BusinessSearch label="Search transactions" value={query} change={setQuery}/>
      </div>
      <div className="nb-row nb-labels"><span>Contact</span><span>Reference</span><span>Amount</span><span>Status</span><span/></div>
      {matches.map(item => <button type="button" className="nb-row" key={item.id} aria-label={item.id} onClick={() => setReference(item.id)}>
        <BusinessPerson person={item.person} detail={item.reason}/><span>{item.id}</span>
        <span data-in={item.direction === 'Incoming'}>{item.direction === 'Incoming' ? '+' : '−'} {moneyText(item.amount)}</span>
        <span className="nb-status" data-state={item.status}>{item.status}</span><span aria-hidden="true">›</span>
      </button>)}
      {!matches.length && <div className="nb-empty" role="status">No matching transactions</div>}
    </div>
    {selected && <BusinessDialog title="Transaction details" close={() => setReference('')}>
      <BusinessPerson person={selected.person} detail={selected.person.email}/>
      <div className="nx-total">{moneyText(selected.amount)}<small>{selected.direction}</small></div>
      <div>
        <div className="nb-pair">Reference<b>{selected.id}</b></div>
        <div className="nb-pair">Description<b>{selected.reason}</b></div>
        <div className="nb-pair">Account<b>Studio North · 2048</b></div>
        <div className="nb-pair">Status<span className="nb-status" data-state={selected.status}>{selected.status}</span></div>
      </div>
      <button type="button" className="nb-primary" onClick={() => setReference('')}>Done</button>
    </BusinessDialog>}
  </div>;
}
