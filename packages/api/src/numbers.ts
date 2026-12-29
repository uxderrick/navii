import { readFile } from 'node:fs/promises';
import { createAvatar } from '@usenavii/core';

const day = 86_400_000;
const art = ['artist', 'developer', 'astronaut'].map((job) =>
  'data:image/svg+xml,' + encodeURIComponent(createAvatar(job, { job, size: 128, background: 'none' })),
);

export const numbersStyles = `
  #numbers { text-align: center; }
  #numbers dl { display: grid; grid-template-columns: repeat(3, 1fr); margin: 38px 0 0; gap: 24px; }
  #numbers dl > div { display: grid; justify-items: center; gap: 4px; }
  #numbers dt { font-weight: 600; font-size: 18px; }
  #numbers dd { margin: 0; color: var(--muted); font-size: 14px; }
  #numbers .count { grid-row: 1; color: var(--ink); font-weight: 650; line-height: 1.1;
    font-size: clamp(36px, 4.5vw, 58px); letter-spacing: -.055em; }
  #numbers .digits { display: grid; font-variant-numeric: tabular-nums; }
  #numbers .digits span { grid-area: 1 / 1; }
  #numbers .digits span:first-child:not(:last-child) { opacity: 0; }
  #numbers img { display: block; margin: 0 auto 16px; transform: rotate(-7deg);
    background: #ffe6b5; border-radius: 50%; }
  #numbers div:nth-child(2) img { background: #eae2ff; transform: rotate(6deg); }
  #numbers div:last-child img { background: #d1f3e4; }
  @media (max-width: 680px) {
    #numbers dl { grid-template-columns: 1fr; width: fit-content; margin: 28px auto 0; gap: 28px; }
    #numbers dl > div { position: relative; padding-left: 96px; justify-items: start; gap: 0; }
    #numbers img { position: absolute; top: 6px; left: 0; width: 74px; height: 74px; }
    #numbers dt { font-size: 16px; }
  }
`;

// The original text reserves space and stays available to assistive technology.
const counterScript = `
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const section = document.getElementById('numbers');
  const digits = [...section.querySelectorAll('.digits')];
  const rule = document.getElementById('numbers-rule');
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
        el.closest('dd').nextElementSibling.textContent = period;
      });
      updated = snapshot.updated;
    } catch {
      // Retain the last known totals until they expire.
    } finally {
      section.hidden = rule.hidden = Date.now() - updated >= 86400000;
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
      <dd class="count"><img src="${art[index]}" width="88" height="88" alt="">
        <span class="digits" data-total="${value}"><span>${value.toLocaleString('en-US')}</span></span>
      </dd>
      <dd>${date}</dd>
    </div>`).join('')}</dl>
  </section>
  <script>${counterScript}</script>
  <hr class="rule" id="numbers-rule" />`;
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
