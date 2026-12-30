'use client';

import { useState } from 'react';
import { VisitPlanner } from './ConsumerBase.js';
import type { Person } from '../../people-picker/PeoplePicker.js';
import './PageBase.css';
import './PropertyPage.css';

const propertyList = [
  ['Palm Court','East Legon','6,500','74','Sand'],
  ['Maple House','Osu','4,800','62','Rose'],
  ['Cedar Loft','Airport','7,200','82','Sage'],
] as const;

function RentalArt({ plan, index }: { plan: boolean; index: number }) {
  const wall = ['#f6c494','#dc9789','#8dbaa9'][index];
  const ink = ['#855036','#7c3f45','#2b5c52'][index];
  if (plan) return <svg viewBox="0 0 540 296" aria-label="Apartment floor plan" role="img" style={{background:'#f1f4fa'}}>
    <g transform={index === 1 ? 'translate(540 0) scale(-1 1)' : undefined}>
      <rect x="48" y="30" width="444" height="236" fill="white"/>
      <path d="M267 30H48V266H492V30H308M281 30V129m0 40V266M281 175H430m34 0h28M389 175v91" stroke="#293753" strokeWidth="5" fill="none"/>
      <path d="M47 112v74M348 30h96M492 72v64M101 266h94" stroke="#93c2e8" strokeWidth="6"/>
      <g fill={wall} stroke={ink} strokeWidth="1.4">
        <rect x="70" y="63" width="110" height="39" rx="8"/>
        <rect x="70" y="101" width="36" height="36" rx="6"/>
        <rect x="326" y="52" width="84" height="57" rx="5"/>
        <rect x="321" y="226" width="47" height="28" rx="12"/>
        <rect x="104" y="202" width="78" height="33" rx="14"/>
      </g>
      <path d="M78 69H171M121 69V101M331 65h76M369 53v12M403 256h75v-53" stroke={ink} strokeWidth="2" fill="none"/>
    </g>
    <g fill="#283244" textAnchor="middle" fontSize="15" fontWeight="550">
      <text x={index === 1 ? 375 : 165} y="169">Living + dining</text>
      <text x={index === 1 ? 160 : 380} y="143">Bedroom</text>
      <text x={index === 1 ? 208 : 332} y="208">Bath</text>
      <text x={index === 1 ? 100 : 440} y="222">Kitchen</text>
    </g>
  </svg>;
  return <svg viewBox="0 0 540 296" aria-label="Architectural illustration" role="img" style={{background:'#d4ebf6'}}>
    <circle cx={index === 1 ? 160 : 418} cy="66" r="39" fill="#fff5ce"/>
    <path d="M0 160Q48 89 118 153T300 160T540 120V296H0Z" fill="#a5c7b4"/>
    <g transform={index === 1 ? 'translate(540 0) scale(-1 1)' : undefined}>
      <path d="M82 96L276 41L450 112V265H82Z" fill="#fff4de"/>
      <path d="M276 41L450 112V265H276Z" fill={wall}/>
      <path d="M68 103L276 41L464 118" fill="none" stroke={ink} strokeWidth="8"/>
      <path d="M100 265V132H260V265M304 265V157q0-36 27-36t27 36v108M378 265v-85q0-36 25-36t25 36v85" fill="#273d44"/>
      <path d="M151 132v133m58-133v133M100 161h160" fill="none" stroke="#fff3d6" strokeWidth="5"/>
      <path d="M10 296l63-34h390l77 34" fill="#e5c6a1"/>
      <path d="M46 276l9-124m424 111-6-155" fill="none" stroke="#76513e" strokeWidth="11"/>
      {[55,473].map((x,i) => <g key={x} transform={'translate(' + x + ' ' + (i ? 97 : 149) + ')'}>
        <path d="M0 0q-40-65-90 4 33-14 90-4-53-3-57 56L0 0q22 5 58 36Q51-23 0 0" fill="#23634e"/>
        <path d="M0 0q17-63 77-25Q48-31 0 0q5-55-39-64" fill="#37876c"/>
      </g>)}
      <path d="M0 249q13-27 46-3 43-40 89 11 30-15 59 39H0m540-48q-17-35-49-6-44-15-59 16-48-5-59 38h167" fill="#1c5547"/>
    </g>
  </svg>;
}

export function PropertyPage({ users }: { users: Person[] }) {
  const [selected,setSelected] = useState(0);
  const [plan,setPlan] = useState(false);
  const [locked,setLocked] = useState(false);
  const [name,area,rent,size] = propertyList[selected]!;
  const agent = users[selected] ?? users[0];
  return <div className="np-page nc-property">
    <div className="ncp-heading"><strong role="heading" aria-level={1}>Rental listings</strong><span>Accra, Ghana</span></div>
    <div className="ncp-layout">
      <div>
        <div className="ncp-images">
          <RentalArt index={selected} plan={plan}/>
          <div>{['Exterior','Floor plan'].map((label,i) =>
            <button key={label} type="button" aria-pressed={plan === !!i} onClick={() => setPlan(!!i)}>{label}</button>)}</div>
        </div>
        <div className="ncp-title"><strong>{name}</strong><span>GH₵ {rent}<small> / month</small></span></div>
        <div className="ncp-info">{area} · 1 bedroom · 1 bath · {size} m²</div>
        <div className="ncp-list">
          {propertyList.map(([title,location],i) => <button key={title} type="button" aria-pressed={selected === i} disabled={locked} onClick={() => setSelected(i)}>
            <RentalArt index={i} plan={false}/><span>{title}<small>{location}</small></span>
          </button>)}
        </div>
      </div>
      {agent && <VisitPlanner key={name} user={{...agent,job:'Real estate agent'}} title={name} location={area} kind="viewing" onLock={setLocked}/>}
    </div>
  </div>;
}
