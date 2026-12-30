import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { createApp } from '../server/app.ts'
import { emptyProgress, localDay } from '../shared/progress.ts'

const { app, db } = createApp(':memory:')
const server = app.listen(0)
after(() => { server.close(); db.close() })

function client() {
  let cookie = ''
  return async (method: string, path: string, body?: unknown) => {
    const { port } = server.address() as AddressInfo
    const r = await fetch(`http://localhost:${port}/api${path}`, { method, headers: { 'Content-Type': 'application/json', cookie }, body: body === undefined ? undefined : JSON.stringify(body) })
    const set = r.headers.get('set-cookie')
    if (set) cookie = set.split(';')[0]
    return { status: r.status, body: await r.json() as any }
  }
}
const who = { email: 'Learner@example.com', password: 'correct horse', over13: true }
const attempt = { id: 'attempt-0001', lessonId: 'basics-1', correct: 3, day: localDay(), at: Date.now() }

test('account keeps progress across devices', async () => {
  const phone = client(), laptop = client()
  assert.equal((await phone('PUT', '/progress', emptyProgress())).status, 401)
  assert.equal((await phone('POST', '/signup', { ...who, over13: false })).status, 400)
  assert.equal((await phone('POST', '/signup', who)).status, 201)
  assert.equal((await phone('POST', '/signup', who)).status, 409)
  const progress = { profile: { careerId: 'field', skipBasics: false, updatedAt: 5 }, attempts: [attempt] }
  assert.equal((await phone('PUT', '/progress', progress)).status, 200)
  assert.equal((await phone('PUT', '/progress', progress)).body.progress.attempts.length, 1)

  assert.equal((await laptop('POST', '/login', { ...who, password: 'wrong one' })).status, 401)
  const r = await laptop('POST', '/login', { ...who, email: 'learner@example.com' })
  assert.deepEqual(r.body.progress, progress)

  await phone('POST', '/logout', {})
  assert.equal((await phone('GET', '/me')).body.email, null)
  assert.equal((await laptop('DELETE', '/account', { password: 'nope' })).status, 403)
  assert.equal((await laptop('DELETE', '/account', { password: who.password })).status, 200)
  assert.equal((await laptop('GET', '/me')).body.email, null)
  assert.equal(db.prepare('SELECT count(*) AS n FROM attempts').get()!.n, 0)
})

test('one learner cannot see another', async () => {
  const x = client(), y = client()
  await x('POST', '/signup', { ...who, email: 'x@example.com' })
  await y('POST', '/signup', { ...who, email: 'y@example.com' })
  await x('PUT', '/progress', { ...emptyProgress(), attempts: [attempt] })
  assert.equal((await y('GET', '/me')).body.progress.attempts.length, 0)
})

test('future dates are refused and repeated wrong passwords are blocked', async () => {
  const c = client()
  await c('POST', '/signup', { ...who, email: 'z@example.com' })
  assert.equal((await c('PUT', '/progress', { ...emptyProgress(), attempts: [{ ...attempt, day: '2999-01-01' }] })).status, 400)
  let last = 0
  for (let i = 0; i < 11; i++) last = (await c('POST', '/login', { email: 'z@example.com', password: 'bad' })).status
  assert.equal(last, 429)
})
