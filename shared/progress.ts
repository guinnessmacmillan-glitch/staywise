import type { Attempt, Career, Lesson, Path, Profile, Progress } from './types.ts'
import { careers } from './careers.ts'
import { added, paths } from './course.ts'
import { practice } from './practice.ts'
import { stories as older, type Story } from './stories.ts'

export const stories: Record<string, Story> = { ...older, ...Object.fromEntries(Object.entries(added).map(([id, l]) => [id, l.story])) }

export const emptyProgress = (): Progress => ({ profile: { careerId: null, skipBasics: false, updatedAt: 0 }, attempts: [] })

export const careerById = (id: string | null | undefined) => careers.find(c => c.id === id)

const allLessons: Lesson[] = [...paths.flatMap(p => p.lessons), ...careers.flatMap(c => [c.taster, c.specialist])]

/** Wraps a lesson in its example: the story first, hands-on practice in between, then a question about the story at the end. */
const withStory = (l: Lesson): Lesson => {
  const s = stories[l.id], [make, say] = practice[l.id]
  return { ...l, exercises: [
    { type: 'story', id: l.id },
    ...l.exercises.slice(0, 2),
    make,
    ...l.exercises.slice(2),
    say,
    { type: 'choice', q: `Back to ${s.who}. What made them hard to replace?`, options: s.keep, why: s.why },
  ] }
}
export const lessons = new Map(allLessons.map(l => [l.id, withStory(l)]))
export const scoredCount = (l: Lesson) => l.exercises.filter(e => e.type !== 'learn' && e.type !== 'story').length

export const pathById = (id: string | null | undefined) => paths.find(p => p.id === id)
export const pathOf = (lessonId: string) => paths.find(p => p.lessons.some(l => l.id === lessonId))
export const nextIn = (p: Path, done: Set<string>) => p.lessons.find(l => !done.has(l.id))

/** The paths that teach the skills for each job. Finish both and the job opens. */
export const needs: Record<string, [string, string]> = { automation: ['asking', 'business'], quality: ['asking', 'checking'], coach: ['human', 'asking'], creative: ['human', 'business'], risk: ['checking', 'safe'], field: ['labor', 'checking'] }
/** Paths still to finish before a job opens. Anyone who tried the job before this rule existed keeps it. */
export const missing = (c: Career, done: Set<string>): Path[] => done.has(c.taster.id) ? [] : needs[c.id].map(id => pathById(id)!).filter(p => nextIn(p, done))
export const opened = (before: Set<string>, now: Set<string>) => careers.filter(c => missing(c, before).length && !missing(c, now).length)

/** One slip of the finger is fine in longer words. Case, spaces and punctuation never matter. */
export function typedRight(answers: string[], typed: string) {
  const tidy = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
  const t = tidy(typed)
  return answers.map(tidy).some(a => a === t || (a.length > 4 && /^\D+$/.test(a) && near(a, t)))
}
function near(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0; while (i < a.length && a[i] === b[i]) i++
  let j = 0; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++
  const x = a.slice(i, a.length - j), y = b.slice(i, b.length - j)
  return (x.length <= 1 && y.length <= 1) || (x.length === 2 && x[0] === y[1] && x[1] === y[0])
}

/** Where to carry on: the path of the latest lesson if it is unfinished, else the first unfinished path. */
export function current(attempts: Attempt[], done: Set<string>): Path | undefined {
  const last = [...attempts].sort(byTime).reverse().map(a => pathOf(a.lessonId)).find(p => p)
  return last && nextIn(last, done) ? last : paths.find(p => nextIn(p, done))
}

export const localDay = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const previousDay = (day: string) => new Date(Date.parse(day + 'T00:00:00Z') - 864e5).toISOString().slice(0, 10)

export const REPLAY_XP = 5
const byTime = (a: Attempt, b: Attempt) => a.at - b.at || a.id.localeCompare(b.id)

/** First finish: 10 XP plus 1 per first-try answer. Replays: 5 XP. */
export function stats(attempts: Attempt[], today: string) {
  const done = new Set<string>()
  const days = new Set<string>()
  let xp = 0
  let todayXp = 0
  for (const a of [...attempts].sort(byTime)) {
    const earned = done.has(a.lessonId) ? REPLAY_XP : 10 + a.correct
    done.add(a.lessonId)
    days.add(a.day)
    xp += earned
    if (a.day === today) todayXp += earned
  }
  // Yesterday's streak stays alive until today is over.
  let streak = 0
  for (let d = days.has(today) ? today : previousDay(today); days.has(d); d = previousDay(d)) streak++
  return { xp, todayXp, streak, done, days }
}

export const newerProfile = (a: Profile, b: Profile) => (b.updatedAt > a.updatedAt ? b : a)

export function merge(a: Progress, b: Progress): Progress {
  const all = new Map([...a.attempts, ...b.attempts].map(x => [x.id, x]))
  return { profile: newerProfile(a.profile, b.profile), attempts: [...all.values()].sort(byTime) }
}

/** Checks progress from an untrusted source. Returns null if it isn't the right shape. */
export function parseProgress(x: unknown): Progress | null {
  const p = x as Progress | null
  if (!p || typeof p !== 'object' || !p.profile || !Array.isArray(p.attempts) || p.attempts.length > 20000) return null
  const { careerId, skipBasics, updatedAt } = p.profile
  if ((careerId !== null && !careerById(careerId)) || typeof skipBasics !== 'boolean' || !Number.isSafeInteger(updatedAt)) return null
  const attempts: Attempt[] = []
  for (const a of p.attempts) {
    if (!a || typeof a.id !== 'string' || !/^[\w-]{8,64}$/.test(a.id) || typeof a.lessonId !== 'string') return null
    const lesson = lessons.get(a.lessonId)
    if (!lesson) continue // A lesson that has since been retired.
    if (!Number.isInteger(a.correct) || a.correct < 0 || a.correct > scoredCount(lesson)) return null
    if (typeof a.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(a.day) || !Number.isFinite(Date.parse(a.day + 'T00:00:00Z')) || !Number.isSafeInteger(a.at)) return null
    attempts.push({ id: a.id, lessonId: a.lessonId, correct: a.correct, day: a.day, at: a.at })
  }
  return { profile: { careerId, skipBasics, updatedAt }, attempts }
}
