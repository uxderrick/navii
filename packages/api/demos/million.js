import './million/style.css';
import { createStage } from './million/stage.js';
import { readCount } from './million/count.js';

const goal = 1_000_000;
const day = 86_400_000;
const format = new Intl.NumberFormat('en-US');
const $ = (id) => document.getElementById(id);
let latest;
let busy = false;
let redraw = () => {};

function show(failed) {
  const age = latest ? Date.now() - latest.updated : Infinity;
  const value = age < day ? latest.value : undefined;
  const reached = value >= goal;
  const delayed = failed || age > 30 * 60_000;
  document.body.classList.toggle('party', reached);
  $('headline').textContent = reached ? 'We made it!' : 'Road to a million';
  $('digits').textContent = value === undefined ? '' : format.format(value);
  $('caption').textContent =
    value === undefined
      ? 'Count unavailable'
      : delayed
        ? 'avatars served · last known count'
        : 'avatars served';
  $('track').hidden = reached || value === undefined;
  $('bar').style.width = Math.min(100, (100 * (value ?? 0)) / goal) + '%';
  $('gap').textContent =
    value === undefined
      ? 'Retrying automatically'
      : reached
        ? 'Thank you, Navii community!'
        : format.format(goal - value) + ' to go';
  $('timestamp').textContent =
    value === undefined ? 'Waiting for a fresh count.' : 'Updated ' + new Date(latest.updated).toUTCString();
  redraw();
}

async function refresh() {
  if (document.hidden || busy) return;
  busy = true;
  let failed = false;
  try {
    const response = await fetch('/numbers.json', { signal: AbortSignal.timeout(6000) });
    const next = response.ok && readCount(await response.json(), Date.now());
    if (next && (!latest || next.updated >= latest.updated)) latest = next;
    else failed = true;
  } catch {
    failed = true;
  } finally {
    busy = false;
    show(failed);
  }
}

refresh();
setInterval(refresh, 300_000);
document.addEventListener('visibilitychange', refresh);
redraw = createStage();
