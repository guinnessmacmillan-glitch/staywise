import { useSyncExternalStore } from 'react'
import { emptyProgress, localDay, merge, parseProgress } from '../shared/progress.ts'
import type { Profile, Progress } from '../shared/types.ts'

/** The preview build is one file with no server, so accounts are off. */
export const hasAccounts = import.meta.env.MODE !== 'preview'
const KEY = 'staywise:v1'

interface State { progress: Progress; email: string | null; unsaved: boolean }

function read(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    const progress = parseProgress(s?.progress)
    if (progress) return { progress, email: typeof s.email === 'string' ? s.email : null, unsaved: !!s.unsaved }
  } catch { /* Private mode or damaged data: start fresh. */ }
  return { progress: emptyProgress(), email: null, unsaved: false }
}

let state = read()
const listeners = new Set<() => void>()
function set(next: Partial<State>) {
  state = { ...state, ...next }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* Still works until the tab closes. */ }
  listeners.forEach(l => l())
}
export const useStore = () => useSyncExternalStore(l => (listeners.add(l), () => listeners.delete(l)), () => state)

async function api(method: string, path: string, body?: unknown) {
  let r: Response
  try {
    r = await fetch('/api' + path, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) })
  } catch { throw Object.assign(new Error('No connection. Check your internet and try again.'), { status: 0 }) }
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw Object.assign(new Error(data.error ?? 'The server is not answering. Try again soon.'), { status: r.status })
  return data
}

async function sync() {
  if (!state.email) return
  const owner = state.email
  try {
    const r = await api('PUT', '/progress', state.progress)
    // Merge again: a lesson may have been finished while this was in flight.
    if (state.email === owner && r.email === owner) set({ progress: merge(state.progress, r.progress), unsaved: false })
  } catch { if (state.email === owner) set({ unsaved: true }) }
}

function change(progress: Progress) { set({ progress, unsaved: !!state.email }); void sync() }

export const setProfile = (p: Partial<Profile>) =>
  change({ ...state.progress, profile: { ...state.progress.profile, ...p, updatedAt: Date.now() } })

export const finishLesson = (lessonId: string, correct: number) => {
  const id = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('')
  change({ ...state.progress, attempts: [...state.progress.attempts, { id, lessonId, correct, day: localDay(), at: Date.now() }] })
}

export async function enter(kind: 'signup' | 'login', email: string, password: string, over13: boolean) {
  const r = await api('POST', '/' + kind, { email, password, over13 })
  // Guest progress moves into the account. Another account's leftovers do not.
  const mine = !state.email || state.email === r.email ? state.progress : emptyProgress()
  set({ email: r.email, progress: merge(mine, r.progress) })
  await sync()
}
export async function leave() {
  await api('POST', '/logout', {})
  set({ email: null, progress: emptyProgress(), unsaved: false })
}
export async function deleteAccount(password: string) {
  await api('DELETE', '/account', { password })
  set({ email: null, progress: emptyProgress(), unsaved: false })
}

if (hasAccounts) {
  void sync()
  addEventListener('online', () => void sync())
}
