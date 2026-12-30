import type { Attempt, Career, Lesson, Profile, Progress, Unit } from './types.ts'
import { careers } from './careers.ts'
import { coreUnits } from './units.ts'
import { stories } from './stories.ts'

export const emptyProgress = (): Progress => ({ profile: { careerId: null, skipBasics: false, updatedAt: 0 }, attempts: [] })

export const careerById = (id: string | null | undefined) => careers.find(c => c.id === id)

const allLessons: Lesson[] = [...coreUnits.flatMap(u => u.lessons), ...careers.flatMap(c => [c.taster, c.specialist])]

/** Wraps a lesson in its example: the story first, then a question about it at the end. */
const withStory = (l: Lesson): Lesson => {
  const s = stories[l.id]
  return { ...l, exercises: [
    { type: 'story', id: l.id },
    ...l.exercises,
    { type: 'choice', q: `Back to ${s.who}. What made them hard to replace?`, options: s.keep, why: s.why },
  ] }
}
export const lessons = new Map(allLessons.map(l => [l.id, withStory(l)]))
export const scoredCount = (l: Lesson) => l.exercises.filter(e => e.type !== 'learn' && e.type !== 'story').length

/** The full path for a career: try the job, learn the shared skills, then specialise. */
export const pathFor = (c: Career): Unit[] => [
  { id: 'taster', title: 'See if it suits you', about: c.pitch, lessons: [c.taster] },
  ...coreUnits,
  { id: 'specialist', title: `Go further: ${c.short.toLowerCase()}`, about: 'Put it together on harder problems from the job.', lessons: [c.specialist] },
]

/** Next unfinished lesson on the path, or undefined when the path is complete. */
export function nextLesson(c: Career, done: Set<string>, skipBasics: boolean) {
  return pathFor(c).filter(u => !(skipBasics && u.id === 'basics')).flatMap(u => u.lessons).find(l => !done.has(l.id))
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
