import { randomUUID } from 'node:crypto'
import { createInterface } from 'node:readline'
import { pathToFileURL } from 'node:url'

const messages = new Set([
  'uncaught exception', 'unhandled rejection', 'mascot fitting failed',
  'apple-touch-icon raster failed', 'og.png raster failed', 'blog og raster failed',
  'build png raster failed', 'random png raster failed', 'png raster failed'
])
const hosts = new Set(['api.navii.dev', 'api.navii.dev:443', 'navii.dev', 'navii-api.uxderrick.com'])
const sources = new Set(['gateway', 'navii-api', 'navii-api-standby'])
const id = () => randomUUID().replaceAll('-', '')

// Never spread log fields into an event. Even exception messages can include seeds.
export function classify(source, line) {
  if (!sources.has(source)) return
  let row
  try { row = JSON.parse(line) } catch { return }
  if (source !== 'gateway') {
    if (row?.level !== 'error') return
    return messages.has(row.msg) ? row.msg : 'application error'
  }
  if (!hosts.has(row?.request?.host)) return
  if (!Number.isInteger(row.status) || row.status < 500 || row.status > 599) return
  const path = String(row.request.uri).split('?')[0]
  const route = path.startsWith('/avatar/') ? 'avatar'
    : path === '/healthz' ? 'health' : path === '/' ? 'homepage' : 'other'
  return route + ' HTTP ' + row.status
}

export function event(source, reason, synthetic = false) {
  const label = synthetic ? 'Synthetic verification' : 'Navii'
  return {
    event_id: id(), environment: 'production', platform: 'node', level: 'error',
    message: label + ' - ' + reason,
    fingerprint: [label, source === 'gateway' ? 'gateway' : 'api', reason],
    tags: { source, synthetic: String(synthetic) }
  }
}

export function checkIn(start, invocation, result) {
  if (!/^[a-f0-9]{32}$/.test(invocation)) throw Error('Invalid systemd invocation')
  return {
    check_in_id: invocation, monitor_slug: 'navii-numbers', environment: 'production',
    status: start ? 'in_progress' : result === 'success' ? 'ok' : 'error',
    monitor_config: {
      schedule: { type: 'crontab', value: '*/15 * * * *' },
      timezone: 'UTC', checkin_margin: 3, max_runtime: 5,
      failure_issue_threshold: 1, recovery_threshold: 1
    }
  }
}

export async function deliver(payload, dsn, send = fetch) {
  const u = new URL(dsn)
  if (!/^https:\/\/[a-f0-9]{32}@o[0-9]+\.ingest\.us\.sentry\.io\/[0-9]+$/.test(dsn))
    throw Error('Invalid ingest destination')
  const type = payload.check_in_id ? 'check_in' : 'event'
  const body = [{ dsn, event_id: payload.event_id ?? id() }, { type }, payload]
    .map(item => JSON.stringify(item)).join('\n') + '\n'
  const response = await send('https://' + u.host + '/api' + u.pathname + '/envelope/', {
    method: 'POST', headers: { 'content-type': 'application/x-sentry-envelope' },
    body, redirect: 'error', signal: AbortSignal.timeout(3000)
  })
  if (!response.ok) throw Error('Ingest rejected')
  await response.body?.cancel()
}

export function limiter() {
  const recent = new Map()
  return (reason, now) => {
    for (const [key, time] of recent) if (now - time >= 60000) recent.delete(key)
    if (recent.has(reason) || recent.size >= 10) return false
    recent.set(reason, now)
    return true
  }
}

async function main(mode, dsn) {
  if (mode === 'start' || mode === 'finish') {
    const { INVOCATION_ID, SERVICE_RESULT } = process.env
    return deliver(checkIn(mode === 'start', INVOCATION_ID, SERVICE_RESULT), dsn)
  }
  if (mode === 'verify') {
    const reason = classify('navii-api', '{"level":"error","msg":"png raster failed"}')
    const test = event('navii-api', reason, true)
    await deliver(test, dsn)
    console.log('Synthetic event', test.event_id)
    return
  }
  if (!sources.has(mode)) throw Error('Unknown source')
  const allow = limiter()
  for await (const line of createInterface({ input: process.stdin })) {
    const reason = classify(mode, line)
    if (!reason || !allow(reason, Date.now())) continue
    deliver(event(mode, reason), dsn).catch(() => console.error('Sentry delivery failed'))
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv[2], process.env.SENTRY_DSN).catch(() => {
    console.error('Sentry monitor failed')
    process.exitCode = 1
  })
}
