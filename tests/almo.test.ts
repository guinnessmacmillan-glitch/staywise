import test from 'node:test'
import assert from 'node:assert/strict'
import { chanceRight, gear, learned, rank, tipFor } from '../shared/almo.ts'
import { careers } from '../shared/careers.ts'
import { lessons } from '../shared/progress.ts'

test('Almo has a note for every lesson and gear for every career', () => {
  assert.deepEqual(Object.keys(learned).sort(), [...lessons.keys()].sort())
  assert.deepEqual(Object.keys(gear).sort(), careers.map(c => c.id).sort())
})

test('Almo is honest about being right or wrong', () => {
  for (const ex of [...lessons.values()].flatMap(l => l.exercises)) for (const chance of [0, 1]) for (let i = 0; i < 10; i++) {
    const t = tipFor(ex, chance)
    if (!t) { assert.ok(ex.type === 'learn' || ex.type === 'story' || ex.type === 'spot'); continue }
    assert.equal(t.right, chance === 1)
    if (ex.type === 'sort') assert.equal(ex.items[t.pick][1] === t.bucket, t.right)
    else assert.equal(t.pick === 0, t.right)
  }
})

test('Almo grows with teaching but always needs checking', () => {
  assert.deepEqual([0, 2, 3, 6, 11, 21].map(n => rank(n).name), ['Trainee', 'Trainee', 'Helper', 'Assistant', 'Teammate', 'Teammate'])
  assert.equal(rank(1).next, 2)
  assert.equal(rank(21).next, 0)
  assert.ok(chanceRight(21) > chanceRight(0) && chanceRight(500) < 0.5)
})
