import test from 'node:test'
import assert from 'node:assert/strict'
import { careers } from '../shared/careers.ts'
import { paths } from '../shared/course.ts'
import { lessons, scoredCount, stories } from '../shared/progress.ts'
import { shifts } from '../shared/stories.ts'

test('lesson ids are unique', () => {
  assert.equal(paths.length, 10)
  assert.equal(lessons.size, paths.flatMap(p => p.lessons).length + careers.length * 2)
})

test('every exercise can be answered', () => {
  for (const l of lessons.values()) {
    assert.ok(scoredCount(l) >= 3, l.id)
    for (const e of l.exercises) {
      if (e.type === 'story') continue
      const at = `${l.id}: ${'q' in e ? e.q : e.title}`
      if (e.type === 'choice') { assert.ok(e.options.length >= 3, at); assert.equal(new Set(e.options).size, e.options.length, at) }
      if (e.type === 'spot') assert.ok(e.parts[e.answer], at)
      if (e.type === 'order') assert.ok(e.items.length >= 3 && new Set(e.items).size === e.items.length, at)
      if (e.type === 'sort') assert.equal(new Set(e.items.map(i => i[1])).size, 2, at)
      if (e.type !== 'learn') assert.ok(e.why.length > 20, at)
    }
  }
})

test('every lesson has an example and a next step, and every career shows what to grow into', () => {
  assert.deepEqual(Object.keys(stories).sort(), [...lessons.keys()].sort())
  for (const [id, s] of Object.entries(stories)) assert.ok(s.beats.every(b => b.length > 30) && s.move.length > 20 && new Set(s.keep).size === 3, id)
  assert.deepEqual(Object.keys(shifts).sort(), careers.map(c => c.id).sort())
})

test('the longest answer is not a giveaway', () => {
  const picks = [...lessons.values()].flatMap(l => l.exercises).filter(e => e.type === 'choice')
  const longest = picks.filter(e => e.options.slice(1).every(o => o.length < e.options[0].length)).length
  assert.ok(longest / picks.length < 0.6, `${longest} of ${picks.length}`)
})
