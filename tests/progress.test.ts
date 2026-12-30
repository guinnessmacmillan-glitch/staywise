import test from 'node:test'
import assert from 'node:assert/strict'
import { stats, merge, nextLesson, careerById, parseProgress, emptyProgress } from '../shared/progress.ts'
import type { Attempt } from '../shared/types.ts'

let n = 0
const a = (lessonId: string, day: string, correct = 4): Attempt => ({ id: `attempt-${++n}`, lessonId, correct, day, at: n })

test('first finish earns more than a replay', () => {
  assert.equal(stats([a('basics-1', '2026-03-01'), a('basics-1', '2026-03-01')], '2026-03-01').xp, 19)
})

test('streak counts back from today or yesterday and crosses months', () => {
  const log = [a('basics-1', '2026-02-27'), a('basics-2', '2026-02-28'), a('basics-3', '2026-03-01')]
  assert.equal(stats(log, '2026-03-01').streak, 3)
  assert.equal(stats(log, '2026-03-02').streak, 3)
  assert.equal(stats(log, '2026-03-03').streak, 0)
})

test('merging never counts an attempt twice', () => {
  const x = a('basics-1', '2026-03-01'), y = a('basics-2', '2026-03-01')
  const p = emptyProgress().profile
  assert.equal(merge({ profile: p, attempts: [x] }, { profile: p, attempts: [x, y] }).attempts.length, 2)
})

test('path starts with the taster and can skip the basics', () => {
  const c = careerById('field')!
  assert.equal(nextLesson(c, new Set(), false)!.id, 'field-taster')
  assert.equal(nextLesson(c, new Set(['field-taster']), false)!.id, 'basics-1')
  assert.equal(nextLesson(c, new Set(['field-taster']), true)!.id, 'asking-1')
})

test('bad progress is refused', () => {
  const p = emptyProgress()
  assert.ok(parseProgress(p))
  assert.equal(parseProgress(null), null)
  assert.equal(parseProgress({ ...p, attempts: [a('basics-1', '2026-03-01', 99)] }), null)
  assert.equal(parseProgress({ ...p, attempts: [a('basics-1', '2026-99-99')] }), null)
})
