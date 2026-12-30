import express, { type Request, type Response } from 'express'
import { DatabaseSync } from 'node:sqlite'
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto'
import { merge, parseProgress, emptyProgress } from '../shared/progress.ts'
import type { Attempt, Progress } from '../shared/types.ts'

const COOKIE = 'staywise_session'
const SESSION_MS = 90 * 864e5
const WINDOW_MS = 15 * 60e3
const MAX_FAILURES = 10

const hash = (pw: string, salt: Buffer) => new Promise<Buffer>((ok, no) =>
  scrypt(pw, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? no(e) : ok(k))))
const tokenHash = (t: string) => createHash('sha256').update(t).digest('hex')

interface UserRow { id: string; email: string; salt: Uint8Array; pw: Uint8Array; profile: string }

export function createApp(dbPath: string, opts: { secure?: boolean; staticDir?: string } = {}) {
  const db = new DatabaseSync(dbPath)
  db.exec(`
    PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, salt BLOB NOT NULL, pw BLOB NOT NULL, profile TEXT NOT NULL, created INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS attempts (user TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, id TEXT NOT NULL, lesson TEXT NOT NULL, correct INTEGER NOT NULL, day TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (user, id));
  `)

  const load = (u: UserRow): Progress => ({
    profile: JSON.parse(u.profile),
    attempts: db.prepare('SELECT id, lesson AS lessonId, correct, day, at FROM attempts WHERE user = ? ORDER BY at').all(u.id) as unknown as Attempt[],
  })
  const save = (userId: string, p: Progress) => {
    db.exec('BEGIN')
    try {
      db.prepare('UPDATE users SET profile = ? WHERE id = ?').run(JSON.stringify(p.profile), userId)
      const add = db.prepare('INSERT OR IGNORE INTO attempts (user, id, lesson, correct, day, at) VALUES (?, ?, ?, ?, ?, ?)')
      for (const a of p.attempts) add.run(userId, a.id, a.lessonId, a.correct, a.day, a.at)
      db.exec('COMMIT')
    } catch (e) { db.exec('ROLLBACK'); throw e }
  }

  const cookieOf = (req: Request) => req.headers.cookie?.split(/; */).find(c => c.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1)
  const cookieOpts = { httpOnly: true, sameSite: 'lax' as const, secure: !!opts.secure, path: '/' }
  const signIn = (res: Response, userId: string) => {
    db.prepare('DELETE FROM sessions WHERE expires < ?').run(Date.now())
    const token = randomBytes(32).toString('base64url')
    db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(tokenHash(token), userId, Date.now() + SESSION_MS)
    res.cookie(COOKIE, token, { ...cookieOpts, maxAge: SESSION_MS })
  }
  const userOf = (req: Request) => {
    const t = cookieOf(req)
    return t ? db.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user WHERE s.token = ? AND s.expires > ?').get(tokenHash(t), Date.now()) as unknown as UserRow | undefined : undefined
  }

  // In memory: enough for one server. Move to shared storage before running several.
  const failures = new Map<string, { n: number; reset: number }>()
  const blocked = (key: string) => {
    const f = failures.get(key)
    if (f && f.reset < Date.now()) failures.delete(key)
    return (failures.get(key)?.n ?? 0) >= MAX_FAILURES
  }
  const fail = (key: string) => {
    if (failures.size > 10000) for (const [k, v] of failures) if (v.reset < Date.now()) failures.delete(k)
    const f = failures.get(key) ?? { n: 0, reset: Date.now() + WINDOW_MS }
    f.n++
    failures.set(key, f)
  }

  const credentials = (body: any) => {
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body?.password === 'string' ? body.password : ''
    return { email, password }
  }

  const app = express()
  app.disable('x-powered-by')
  // Requests that change data must be JSON, which other sites cannot send without CORS approval.
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    if (req.method !== 'GET' && !req.is('application/json')) return void res.status(415).json({ error: 'Send JSON.' })
    next()
  })
  app.use(express.json({ limit: '4mb' }))

  app.post('/api/signup', async (req, res) => {
    const { email, password } = credentials(req.body)
    const key = 'signup:' + req.ip
    if (blocked(key)) return void res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' })
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return void res.status(400).json({ error: 'Enter a valid email address.' })
    if (password.length < 8 || password.length > 200) return void res.status(400).json({ error: 'Use a password of 8 to 200 characters.' })
    if (req.body.over13 !== true) return void res.status(400).json({ error: 'You need to be 13 or older to make an account. You can still learn as a guest.' })
    fail(key) // Counts every sign-up, to slow down bulk account creation.
    const salt = randomBytes(16)
    const id = randomUUID()
    const pw = await hash(password, salt)
    const r = db.prepare('INSERT OR IGNORE INTO users VALUES (?, ?, ?, ?, ?, ?)').run(id, email, salt, pw, JSON.stringify(emptyProgress().profile), Date.now())
    if (!r.changes) return void res.status(409).json({ error: 'That email already has an account. Log in instead.' })
    signIn(res, id)
    res.status(201).json({ email, progress: emptyProgress() })
  })

  const dummySalt = randomBytes(16)
  const passwordOk = async (u: UserRow | undefined, password: string) => {
    // Hash even when there is no such user, so response time does not reveal it.
    const got = await hash(password.slice(0, 200), u ? Buffer.from(u.salt) : dummySalt)
    return !!u && timingSafeEqual(got, u.pw)
  }

  app.post('/api/login', async (req, res) => {
    const { email, password } = credentials(req.body)
    const key = `login:${req.ip}:${email}`
    if (blocked(key)) return void res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' })
    const u = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as unknown as UserRow | undefined
    if (!(await passwordOk(u, password))) {
      fail(key)
      return void res.status(401).json({ error: 'That email and password do not match.' })
    }
    failures.delete(key)
    signIn(res, u!.id)
    res.json({ email, progress: load(u!) })
  })

  app.post('/api/logout', (req, res) => {
    const t = cookieOf(req)
    if (t) db.prepare('DELETE FROM sessions WHERE token = ?').run(tokenHash(t))
    res.clearCookie(COOKIE, cookieOpts).json({ ok: true })
  })

  app.get('/api/me', (req, res) => {
    const u = userOf(req)
    res.json(u ? { email: u.email, progress: load(u) } : { email: null })
  })

  app.put('/api/progress', (req, res) => {
    const u = userOf(req)
    if (!u) return void res.status(401).json({ error: 'Log in to save your progress.' })
    const sent = parseProgress(req.body)
    // Allow a day ahead, because some time zones are ahead of the server.
    const limit = Date.now() + 864e5
    if (!sent || sent.profile.updatedAt > limit || sent.attempts.some(a => a.at > limit || Date.parse(a.day + 'T00:00:00Z') > limit))
      return void res.status(400).json({ error: 'That progress could not be read.' })
    const merged = merge(load(u), sent)
    save(u.id, merged)
    res.json({ email: u.email, progress: merged })
  })

  app.delete('/api/account', async (req, res) => {
    const u = userOf(req)
    if (!u) return void res.status(401).json({ error: 'Log in first.' })
    const key = 'delete:' + u.id
    if (blocked(key)) return void res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' })
    if (!(await passwordOk(u, credentials(req.body).password))) {
      fail(key)
      return void res.status(403).json({ error: 'That password is not right.' })
    }
    db.prepare('DELETE FROM users WHERE id = ?').run(u.id)
    res.clearCookie(COOKIE, cookieOpts).json({ ok: true })
  })

  app.use('/api', (_req, res) => void res.status(404).json({ error: 'Not found.' }))
  if (opts.staticDir) app.use(express.static(opts.staticDir))
  app.use((err: any, _req: Request, res: Response, _next: unknown) => {
    const status = err?.status >= 400 && err.status < 500 ? err.status : 500
    if (status === 500) console.error(err)
    res.status(status).json({ error: status === 500 ? 'Something went wrong on our side.' : 'That request could not be read.' })
  })
  return { app, db }
}
