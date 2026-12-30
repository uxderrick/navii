import test from 'node:test'
import assert from 'node:assert/strict'
import { classify, checkIn, deliver, event, limiter } from './monitor.mjs'

const dsn = 'https://' + 'a'.repeat(32) + '@o1.ingest.us.sentry.io/123'
const invocation = 'b'.repeat(32)

test('only Navii 5xx, without request or user fields', () => {
  const log = (status, host = 'api.navii.dev') => JSON.stringify({
    request: { host, uri: '/avatar/PRIVATE.svg?name=PRIVATE', headers: { private: 'PRIVATE' } }, status
  })
  for (const line of ['{}','null','broken',log(200),log(404),log(500,'other.dev'),log(600)])
    assert.equal(classify('gateway', line), undefined)
  assert.equal(classify('gateway', log(502)), 'avatar HTTP 502')
  assert.equal(classify('gateway', log(503)), 'avatar HTTP 503')
})

test('both replicas group errors together and never copy unknown strings', () => {
  const fingerprints = []
  for (const source of ['navii-api','navii-api-standby']) {
    assert.equal(classify(source, '{"level":"info"}'), undefined)
    const reason = classify(source, '{"level":"error","msg":"PRIVATE","stack":"PRIVATE"}')
    assert.equal(reason, 'application error')
    const payload = event(source, reason)
    assert.ok(!JSON.stringify(payload).includes('PRIVATE'))
    fingerprints.push(payload.fingerprint)
    assert.notDeepEqual(payload.fingerprint, event(source, reason, true).fingerprint)
    assert.equal(classify(source,'{"level":"error","msg":"uncaught exception"}'), 'uncaught exception')
  }
  assert.deepEqual(...fingerprints)
})

test('start and completion pair by invocation, only success is ok', () => {
  const start = checkIn(true, invocation)
  assert.equal(start.status, 'in_progress')
  assert.equal(start.monitor_config.schedule.value, '*/15 * * * *')
  for (const result of ['timeout','exit-code',undefined,'success']) {
    const end = checkIn(false, invocation, result)
    assert.equal(end.check_in_id,start.check_in_id)
    assert.equal(end.status,result === 'success' ? 'ok' : 'error')
  }
  assert.throws(() => checkIn(true, 'bad'))
})

test('rate limit per reason and per source resets after a minute', () => {
  const allow = limiter()
  for (let i = 0; i < 10; i++) assert.ok(allow(i,0))
  assert.ok(!allow(0,1) && !allow(10,1) && allow(0,60000))
})

test('bounded envelope delivery, reject redirects, invalid hosts and failed responses', async () => {
  for (const payload of [checkIn(true,invocation), event('gateway','avatar HTTP 503')]) {
    await deliver(payload,dsn,async (url,init) => {
      assert.equal(url,'https://o1.ingest.us.sentry.io/api/123/envelope/')
      assert.equal(init.redirect,'error')
      assert.ok(init.signal instanceof AbortSignal)
      const [,header,data] = init.body.trim().split('\n').map(JSON.parse)
      assert.equal(header.type,payload.event_id ? 'event' : 'check_in')
      assert.deepEqual(data,payload)
      return {ok:true}
    })
    await assert.rejects(deliver(payload,dsn,async () => ({ok:false})),/rejected/)
    await assert.rejects(deliver(payload,dsn.replace('.io/','.io.example/'),assert.fail),/Invalid/)
  }
})
