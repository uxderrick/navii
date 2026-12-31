import { readFile } from 'node:fs/promises';
import { achievements } from './achievementArt.js';

const day = 86_400_000;

export const numbersStyles = `
  #numbers {
    text-align:center; background:#fff4d8; color:#241e2a; border-radius:28px;
    padding:clamp(32px,4vw,52px) clamp(16px,3vw,40px); scroll-margin-top:90px;
  }
  #numbers dl { container-type:inline-size; display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); margin:32px 0 0; gap:16px }
  #numbers dl > div { display:grid; align-content:start; justify-items:center; gap:5px; min-width:0 }
  #numbers dt { font-size:18px; font-weight:500; letter-spacing:-.025em }
  #numbers dd { margin:0; color:#65594e; font-size:14px }
  #numbers .count {
    grid-row:1; color:inherit; font-weight:650; line-height:1.1; max-width:100%;
    font-size:clamp(32px,4.35vw,56px); letter-spacing:-.055em;
  }
  #numbers .digits { display:grid; font-variant-numeric:tabular-nums; overflow-wrap:anywhere }
  #numbers .digits span { grid-area:1 / 1 }
  #numbers .digits span:first-child:not(:last-child) { opacity:0 }
  #numbers svg { display:block; margin:0 auto 14px }
  @media (prefers-reduced-motion:no-preference) {
    #numbers .count:has([aria-hidden].tick) .delivery { animation:crate-bounce .64s ease-out 2 }
    #numbers .count:has([aria-hidden].tick) .glints { animation:star-glint .7s ease-in-out 2 }
    @keyframes crate-bounce { 40% { transform:translateY(-4px) } 75% { transform:translateY(0) } }
    @keyframes star-glint { 50% { opacity:0 } }
  }
  @media (max-width:680px) {
    #numbers { padding:30px 18px 10px; border-radius:22px }
    #numbers dl { grid-template-columns:minmax(0,1fr); max-width:370px; margin:8px auto 0; gap:0 }
    #numbers dl > div {
      --size:clamp(68px,21vw,92px); position:relative; justify-items:start; align-content:center;
      text-align:left; gap:2px; padding:22px 0 22px calc(var(--size) + 16px); min-height:124px;
    }
    #numbers dl > div + div { border-top:1px solid #54351424 }
    #numbers svg { position:absolute; top:50%; transform:translateY(-50%); left:0; width:var(--size); height:auto; margin:0 }
    #numbers .count { font-size:clamp(30px,9vw,40px) }
    @container (width < 14em) {
      #numbers dl > div { justify-items:center; text-align:center; padding-inline:0 }
      #numbers svg { position:static; transform:none }
      #numbers dt,#numbers dd { overflow-wrap:anywhere; max-width:100% }
    }
    #numbers dt { font-size:16px }
    #numbers dd { font-size:13px }
  }
`;

// The original text reserves space and stays available to assistive technology.
const counterScript = `
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const section = document.getElementById('numbers');
  const digits = [...section.querySelectorAll('.digits')];
  let updated = Number(section.dataset.updated);
  let busy = false;
  async function refresh() {
    if (document.hidden || busy) return;
    busy = true;
    try {
      const response = await fetch('/numbers.json', { signal: AbortSignal.timeout(5000) });
      if (!response.ok) return;
      const snapshot = await response.json();
      if (!snapshot || snapshot.updated <= updated) return;
      digits.forEach((el, i) => {
        const [, value, period] = snapshot.metrics[i];
        el.dataset.total = String(value);
        el.firstElementChild.textContent = format.format(value);
        const detail = el.closest('dd').nextElementSibling;
        if (detail) detail.textContent = period;
      });
      updated = snapshot.updated;
    } catch {
      // Retain the last known totals until they expire.
    } finally {
      section.hidden = Date.now() - updated >= 86400000;
      busy = false;
    }
  }
  const format = new Intl.NumberFormat('en-US');
  if (location.protocol !== 'file:') {
    setInterval(refresh, 300000);
    document.addEventListener('visibilitychange', refresh);
  }
  if (motion.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      if (!isIntersecting || intersectionRatio < 0.5) continue;
      observer.unobserve(target);
      const total = Number(target.dataset.total);
      if (!total || motion.matches) continue;
      const display = document.createElement('span');
      display.setAttribute('aria-hidden', 'true');
      display.className = 'tick';
      display.textContent = '0';
      target.append(display);
      const start = performance.now();
      function tick(now) {
        const progress = Math.max(0, (now - start) / 1400);
        if (progress >= 1 || motion.matches) {
          display.remove();
          return;
        }
        const value = Math.floor(total * (1 - (1 - progress) ** 3));
        display.textContent = format.format(value);
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
  }, { threshold: 0.5 });
  digits.forEach(el => observer.observe(el));
})();
`;

function count(n: unknown): n is number {
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
}

export function publicNumbers(data: unknown, now = Date.now()) {
  if (!data || typeof data !== 'object') return null;
  const { scope, avatars, downloads, stars, updated, end, avatarUntil, npmEnd } = data as Record<string, unknown>;
  if (scope !== 'lifetime-v1' || !count(avatars) || !count(downloads) || !count(stars) || !count(updated)
    || !count(end) || (npmEnd !== end && npmEnd !== end - day)
    || !count(avatarUntil) || avatarUntil !== updated - 60_000
    || updated > now || now - updated >= day || end !== Math.floor(updated / day) * day) return null;

  const metrics = [
    ['Avatars served', avatars, 'Since May 23, 2026'],
    ['npm downloads', downloads, 'Across 8 packages'],
    ['GitHub stars', stars, 'Current total'],
  ] as const;
  return { updated, metrics };
}

export function numbersSection(data: unknown, now = Date.now()): string {
  const snapshot = publicNumbers(data, now);
  if (!snapshot) return '';
  const { updated, metrics } = snapshot;
  return `<section id="numbers" data-updated="${updated}" aria-labelledby="numbers-title">
    <h2 id="numbers-title">Navii in numbers</h2>
    <dl>${metrics.map(([label, value, date], index) => `<div>
      <dt>${label}</dt>
      <dd class="count">${achievements[index]}
        <span class="digits" data-total="${value}"><span>${value.toLocaleString('en-US')}</span></span>
      </dd>
      ${index < 2 ? `<dd>${date}</dd>` : ''}
    </div>`).join('')}</dl>
  </section>
  <script>${counterScript}</script>`;
}

// Only the Node server opts in. Keep network requests and file reads outside the request path.
export async function watchNumbers(path: string) {
  let snapshot: unknown;
  async function refresh() {
    try {
      const next: unknown = JSON.parse(await readFile(path, 'utf8'));
      if (publicNumbers(next)) snapshot = next;
    } catch {
      // A missing or unreadable file must not take down the homepage.
    }
  }
  await refresh();
  setInterval(refresh, 60_000).unref();
  return () => snapshot;
}
