'use client';

import { useState } from 'react';
import './TeamInsights.css';

type TeamCounts = { active: number; seats: number; pending: number; admins: number };

function TeamTrend({ label, values, badge, tone }: {
  label: string; values: number[]; badge: string; tone: string;
}) {
  const [cursor, setCursor] = useState<number>();
  const last = values.length - 1;
  const index = cursor ?? last;
  const day = index === last ? 'Today' : index === last - 1 ? 'Yesterday' : `${last - index}d ago`;
  const peak = Math.max(6, ...values);
  const clamp = (n: number) => Math.max(0, Math.min(n, last));
  function inspect(x: number, chart: HTMLElement) {
    const bounds = chart.getBoundingClientRect();
    setCursor(clamp(Math.floor((x - bounds.left) * values.length / bounds.width)));
  }
  return <div className="nt-insight">
    <div>{label}</div>
    <div className="nt-total"><strong>{values[last]}</strong><span data-tone={tone}>{badge}</span></div>
    <div className="nt-history" role="slider" tabIndex={0} aria-label={label + ' history'}
      aria-valuemin={1} aria-valuemax={values.length} aria-valuenow={index + 1}
      aria-valuetext={day + ', ' + values[index]}
      onFocus={() => setCursor(previous => previous ?? last)}
      onBlur={() => setCursor(undefined)}
      onPointerDown={event => {
        event.currentTarget.focus({ preventScroll: true });
        inspect(event.clientX, event.currentTarget);
      }}
      onPointerMove={event => inspect(event.clientX, event.currentTarget)}
      onPointerLeave={event => { if (event.pointerType !== 'touch') setCursor(undefined); }}
      onKeyDown={event => {
        if (event.key === 'Escape') return setCursor(undefined);
        const positions: Record<string, number> = {
          ArrowLeft: index - 1, ArrowRight: index + 1, ArrowUp: index + 1, ArrowDown: index - 1,
          Home: 0, End: last,
        };
        const next = positions[event.key];
        if (typeof next !== 'number') return;
        event.preventDefault();
        setCursor(clamp(next));
      }}>
      {values.map((value, i) => <span key={i} data-current={cursor === i}
        style={{ height: value ? (value / peak * 100) + '%' : '2px' }}/>)}
      {cursor !== undefined && <span className="nt-point" aria-hidden="true"
        style={{ left: `clamp(50px, ${(index + .5) * 100 / values.length}%, 100% - 50px)` }}>
        {day} · {values[index]}
      </span>}
    </div>
  </div>;
}

export function TeamInsights({ active, seats, pending, admins }: TeamCounts) {
  // Keep the demo's prior days fixed as today's roster changes.
  const [initial] = useState({ active, admins, pending });
  const members = Array.from({ length: 27 }, (_, day) =>
    Math.round(initial.active * (day < 4 ? .5 : day < 13 ? .65 : day < 21 ? .8 : 1)));
  const invitations = [1, 1, 0, 0, 1, 2, 1, 0, 1, 1, 1, 1, 2, 2, 3, 2, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 2]
    .map(n => Math.round(n * initial.pending / 2));
  const administrators = members.map((count, i) =>
    Math.min(count, Math.max(0, initial.admins - (i < 19 ? 1 : 0))));
  members.push(active);
  invitations.push(pending);
  administrators.push(admins);
  function delta(values: number[]) {
    const change = (values[27] ?? 0) - (values[0] ?? 0);
    return change > 0 ? '+' + change : String(change);
  }
  return <section className="nt-insights" aria-label="Team overview, last 28 days">
    <TeamTrend label="Active members" values={members} badge={delta(members)} tone="mint"/>
    <TeamTrend label="Open seats" values={members.map(n => Math.max(0, seats - n))} badge={'of ' + seats} tone="gray"/>
    <TeamTrend label="Pending invites" values={invitations} badge={delta(invitations)} tone="amber"/>
    <TeamTrend label="Admins" values={administrators} badge={(active ? Math.round(admins / active * 100) : 0) + '%'} tone="blue"/>
  </section>;
}
