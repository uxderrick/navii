// Run on the host. The web container only sees the published totals.
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// UTC creation dates from the npm registry for each published @usenavii package.
const releases = {
  core: '2026-05-22', react: '2026-05-22',
  'react-native': '2026-07-24', vue: '2026-07-24', svelte: '2026-07-24',
  angular: '2026-10-22', solid: '2026-10-22', astro: '2026-10-22',
};
const day = 86_400_000;
const date = ms => new Date(ms).toISOString().slice(0, 10);

function count(n) {
  if (!Number.isSafeInteger(n) || n < 0) throw new Error('Invalid count');
  return n;
}

async function json(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error('Upstream returned ' + response.status);
  return response.json();
}

// Do not add a rolling-window snapshot to a lifetime total.
const lifetime = 'lifetime-v1';
const trackingStart = Date.parse('2026-05-23T00:00:00Z');

export function avatarCount(until, previous, run = execFileSync) {
  const reuse = previous?.scope === lifetime && Number.isSafeInteger(previous.avatarUntil)
    && previous.avatarUntil >= trackingStart && previous.avatarUntil <= until;
  const from = reuse ? previous.avatarUntil : trackingStart;
  const base = reuse ? count(previous.avatars) : 0;
  if (until === from) return base;
  const start = new Date(from).toISOString();
  const stop = new Date(count(until)).toISOString();
  const output = run('docker', [
    'exec', '-i', 'umami-db', 'psql', '-XqAt', '-v', 'ON_ERROR_STOP=1', '-U', 'umami', '-d', 'umami',
  ], {
    encoding: 'utf8', timeout: 70000,
    input: `BEGIN READ ONLY;
      SET LOCAL statement_timeout = '60s';
      SET LOCAL max_parallel_workers_per_gather = 0;
      SET LOCAL timezone = 'UTC';
      SELECT count(*)
      FROM website_event e
      ${reuse ? `JOIN LATERAL (
        SELECT 1 FROM event_data d WHERE d.website_event_id = e.event_id
          AND d.website_id = e.website_id
          AND ((d.data_key = 'method' AND d.string_value = 'GET')
            OR (d.data_key = 'status' AND d.number_value = 200))
        HAVING bool_or(d.data_key = 'method') AND bool_or(d.data_key = 'status')
      ) success ON true` : `JOIN (
        SELECT website_event_id FROM event_data
        WHERE website_id = '9976751b-f339-414d-ab83-5cff4c953b8c'
          AND ((data_key = 'method' AND string_value = 'GET')
            OR (data_key = 'status' AND number_value = 200))
        GROUP BY website_event_id
        HAVING bool_or(data_key = 'method') AND bool_or(data_key = 'status')
      ) success ON success.website_event_id = e.event_id`}
      WHERE e.website_id = '9976751b-f339-414d-ab83-5cff4c953b8c'
        AND e.created_at >= '${start}' AND e.created_at < '${stop}'
        AND e.hostname IN ('api.navii.dev', 'api.navii.dev:443', 'navii-api.uxderrick.com')
        AND e.url_path LIKE '/avatar/_%'
      ${reuse ? '' : "HAVING min(e.created_at)::date = DATE '2026-05-23'"};
      ROLLBACK;`,
  }).trim();
  if (!/^\d+$/.test(output)) throw new Error('Incomplete avatar history');
  return count(base + count(Number(output)));
}

export async function collect(updated, get = json, readAvatars = avatarCount, previous) {
  const end = Math.floor(updated / day) * day;
  const avatarUntil = updated - 60_000;
  const github = await get('https://api.github.com/repos/uxderrick/navii');
  const stars = count(github.stargazers_count);
  const api = 'https://api.npmjs.org/downloads/point/';
  const latest = await get(api + 'last-day/@usenavii/core');
  const npmEnd = Date.parse(latest.end + 'T00:00:00Z') + day;
  if (latest.package !== '@usenavii/core' || latest.start !== latest.end
      || (npmEnd !== end && npmEnd !== end - day)) throw new Error('Invalid npm window');

  const prior = previous?.scope === lifetime ? previous : undefined;
  const reuse = Number.isSafeInteger(prior?.npmEnd) && prior.npmEnd % day === 0
    && prior.npmEnd > Date.parse(releases.core) && prior.npmEnd <= npmEnd;
  let downloads = reuse ? count(prior.downloads) : 0;
  for (const [name, released] of Object.entries(releases)) {
    const pkg = '@usenavii/' + name;
    let start = Math.max(Date.parse(released), reuse ? prior.npmEnd : 0);
    while (start < npmEnd) {
      const next = Math.min(start + 365 * day, npmEnd);
      const last = date(next - day);
      const data = await get(`${api}${date(start)}:${last}/${pkg}`);
      if (data.package !== pkg || data.start !== date(start) || data.end !== last) {
        throw new Error('Unexpected npm package or date range');
      }
      downloads += count(data.downloads);
      start = next;
    }
  }
  const avatars = count(await readAvatars(avatarUntil, prior));
  return { scope: lifetime, updated, end, npmEnd, avatarUntil, avatars, downloads: count(downloads), stars };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const directory = new URL('./numbers/', import.meta.url);
  await mkdir(directory, { recursive: true });
  const file = new URL('numbers.json', directory);
  let previous;
  try {
    previous = JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error;
  }
  const data = await collect(Date.now(), json, avatarCount, previous);
  const tmp = new URL('numbers.' + process.pid + '.tmp', directory);
  await writeFile(tmp, JSON.stringify(data), { mode: 0o644 });
  await rename(tmp, file);
}
