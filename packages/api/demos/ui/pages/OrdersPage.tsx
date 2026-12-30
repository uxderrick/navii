'use client';

import { useState } from 'react';
import { BusinessDialog, BusinessPerson, BusinessSearch, BusinessTabs, BusinessTitle } from './BusinessKit.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './OrdersPage.css';

const deliveryTeam = ['Kojo Lane','Mia Bell','Jo Reed','Sam West'].map((name, i) => ({
  name, job:'Delivery rider', department:'Delivery', email:'rider' + i + '@example.com', id:'rider-' + i,
}));
const orderProducts = ['Linen shirt','Coffee beans','Fruit box','Photo print','Apron','Linen top','Canvas bag','Tea set','Silk scarf','Sketchbook'];
const orderStates = ['To pack','Packed','In transit','Delivered'];
type MarketOrder = {
  customer: Person; number: number; product: string; total: number; status: string; rider: Person | undefined;
};

function OrderEditor({ order, update }: { order: MarketOrder; update: (next: MarketOrder) => void }) {
  const [assign, setAssign] = useState(false);
  const [rider, setRider] = useState(order.rider ?? deliveryTeam[0]!);
  return <>
    <BusinessPerson person={order.customer} detail={order.customer.email}/>
    <div>
      <div className="nb-pair">{order.product}<b>GH₵ {order.total}</b></div>
      <div className="nb-pair">Fulfilment<span className="nb-status" data-state={order.status}>{order.status}</span></div>
    </div>
    {order.rider && !assign && <BusinessPerson person={order.rider} detail="Delivery rider"/>}
    {assign ? <>
      <div className="no-riders" role="group" aria-label="Nearby riders">
        {deliveryTeam.map((person, i) => <button key={person.id} type="button" aria-pressed={rider.id === person.id}
          onClick={() => setRider(person)}>
          <BusinessPerson person={person} detail={i + 1 + ' km away'}/><span aria-hidden="true">{rider.id === person.id ? '✓' : ''}</span>
        </button>)}
      </div>
      <button type="button" className="nb-primary" onClick={() => update({ ...order, rider, status:'In transit' })}>
        {order.rider ? 'Save rider' : 'Dispatch order'}
      </button>
    </> : <>
      {order.status === 'To pack' && <button type="button" className="nb-primary" onClick={() => update({ ...order, status:'Packed' })}>Mark packed</button>}
      {['Packed','In transit'].includes(order.status) && <button type="button" className={order.rider ? '' : 'nb-primary'}
        onClick={() => setAssign(true)}>{order.rider ? 'Change rider' : 'Assign rider'}</button>}
      {order.status === 'In transit' && <button type="button" className="nb-primary" onClick={() => update({ ...order, status:'Delivered' })}>Mark delivered</button>}
    </>}
  </>;
}

export function OrdersPage({ users }: { users: Person[] }) {
  const [orders, setOrders] = useState<MarketOrder[]>(() => users.map((customer, index) => {
    const status = orderStates[(index + 1) % 4]!;
    return { customer, number:1048 - index, product:orderProducts[index % orderProducts.length]!,
      total:[260,90,120,180,110,310][index % 6]!, status, rider:['Delivered','In transit'].includes(status) ? deliveryTeam[index % 4] : undefined };
  }));
  const [tab, setTab] = useState('All orders');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<MarketOrder>();
  const [notice, setNotice] = useState('');
  const matches = orders.filter(order => (tab === 'All orders' || order.status === tab) &&
    [order.customer.name, order.customer.email, order.product, '#' + order.number, order.rider?.name, order.status]
      .join(' ').toLowerCase().includes(query.toLowerCase().trim()));
  return <div className="np-page nb-kit no-orders">
    <BusinessTitle brand="Market Lane" section="Store" title="Order management"/>
    <BusinessTabs options={['All orders',...orderStates]} active={tab} choose={setTab}/>
    <div className="nb-card no-summary">
      {['Orders','Packed','In transit','Delivered'].map((label, i) => {
        const count = orders.filter(order => i === 0 || order.status === label).length;
        return <div key={label}>{label}<strong>{count}</strong>
          <div aria-hidden="true">
            {Array.from({ length:24 }, (_, n) => <i key={n} style={{ height: n === 23 ?
              Math.min(100, count * 10) + '%' : (32 + (n * 19 + i * 11) % 34 + 26 * Math.cos(n * .5 + i)) + '%' }}/>)}
          </div>
        </div>;
      })}
    </div>
    <div className="nb-card">
      <div className="nb-tools"><strong>Orders · {matches.length}</strong><span role="status">{notice}</span>
        <BusinessSearch label="Search orders" value={query} change={setQuery}/>
      </div>
      <div className="nb-row nb-labels"><span>Customer</span><span>Order</span><span>Total</span><span>Fulfilment</span><span>Rider</span><span/></div>
      {matches.map(order => <button className="nb-row" type="button" key={order.number} aria-label={'Order #' + order.number}
        onClick={() => { setSelected(order); setNotice(''); }}>
        <BusinessPerson person={order.customer} detail={order.product}/>
        <span>#{order.number}</span><span>GH₵ {order.total}</span>
        <span className="nb-status" data-state={order.status}>{order.status}</span>
        <span>{order.rider?.name ?? 'Unassigned'}</span><span aria-hidden="true">›</span>
      </button>)}
      {!matches.length && <div className="nb-empty" role="status">No matching orders</div>}
    </div>
    {selected && <BusinessDialog title={'Order #' + selected.number} close={() => setSelected(undefined)}>
      <OrderEditor order={selected} update={next => {
        setOrders(orders.map(order => order === selected ? next : order));
        setSelected(undefined);
        setNotice('#' + next.number + ' · ' + next.status + (next.rider ? ' · ' + next.rider.name : ''));
      }}/>
    </BusinessDialog>}
  </div>;
}
