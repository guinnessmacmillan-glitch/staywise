export type Exercise =
  /** The made-up example that opens a lesson. Not scored. */
  | { type: 'story'; id: string }
  /** A short teaching card. Not scored. */
  | { type: 'learn'; title: string; body: string; source?: [name: string, url: string] }
  /** The FIRST option is the correct one; the app shuffles them. */
  | { type: 'choice'; q: string; context?: string; options: string[]; why: string }
  /** Tap the part of a piece of AI output that has the problem. */
  | { type: 'spot'; q: string; parts: string[]; answer: number; why: string }
  /** Items are written in the correct order; the app shuffles them. */
  | { type: 'order'; q: string; items: string[]; why: string }
  /** Each item belongs in bucket 0 or 1. */
  | { type: 'sort'; q: string; buckets: [string, string]; items: [string, 0 | 1][]; why: string }
  /** Pair each left side with its right side. */
  | { type: 'match'; q: string; pairs: [string, string][]; why: string }
  /** Build a sentence from tiles. `extra` tiles do not belong in it. */
  | { type: 'build'; q: string; words: string[]; extra: string[]; why: string }
  /** Type the missing word. The first answer is the one shown; small typos are forgiven. */
  | { type: 'type'; q: string; before: string; after: string; answers: string[]; why: string }
  /** Write a short answer. Each need is something a plain word check can look for, so the learner has the last say. */
  | { type: 'write'; q: string; needs: [label: string, test: RegExp][]; sample: string; why: string }

export interface Lesson { id: string; title: string; exercises: Exercise[] }
export interface Unit { id: string; title: string; about: string; lessons: Lesson[] }
export interface Path { id: string; name: string; about: string; guide: string; lessons: Lesson[] }

export interface Career {
  id: string
  name: string
  short: string
  pitch: string
  day: string[]
  aiDoes: string[]
  youDo: string[]
  skills: string[]
  start: string[]
  honest: string
  taster: Lesson
  specialist: Lesson
}

/** One finished run through a lesson. XP, streak and progress all derive from these. */
export interface Attempt {
  id: string
  lessonId: string
  /** Exercises answered correctly on the first try. */
  correct: number
  /** Learner's local calendar day, YYYY-MM-DD. */
  day: string
  at: number
}

/** Kept for accounts made before the ten paths. Nothing reads careerId or skipBasics any more. */
export interface Profile { careerId: string | null; skipBasics: boolean; updatedAt: number }
export interface Progress { profile: Profile; attempts: Attempt[] }
