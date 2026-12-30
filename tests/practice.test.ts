import test from 'node:test'
import assert from 'node:assert/strict'
import { careers } from '../shared/careers.ts'
import { practice } from '../shared/practice.ts'
import { lessons, missing, needs, opened, pathById, typedRight } from '../shared/progress.ts'

test('every lesson has hands-on practice that can be passed', () => {
  assert.deepEqual(Object.keys(practice).sort(), [...lessons.keys()].sort())
  for (const [id, both] of Object.entries(practice)) for (const e of both) {
    const at = `${id}: ${e.q}`
    assert.ok(e.why.length > 20, at)
    if (e.type === 'match') for (const side of [0, 1]) assert.equal(new Set(e.pairs.map(p => p[side])).size, 4, at)
    if (e.type === 'build') assert.ok(new Set([...e.words, ...e.extra]).size === e.words.length + e.extra.length && e.extra.length > 0, at)
    if (e.type === 'type') assert.ok(e.after !== undefined && e.answers.every(a => typedRight(e.answers, a)), at)
    if (e.type === 'write') { for (const [label, ok] of e.needs) { assert.ok(ok.test(e.sample), `${at} > ${label}`); assert.ok(!ok.test('') && !ok.global, `${at} > ${label}`) } }
  }
})

test('typing forgives a slip but not a wrong word or number', () => {
  assert.ok(typedRight(['predicting'], ' Predcting. '))
  assert.ok(typedRight(['replaced'], 'repalced'))
  assert.ok(typedRight(['130'], '£130'))
  assert.ok(!typedRight(['130'], '13'))
  assert.ok(!typedRight(['left'], 'right'))
  assert.ok(!typedRight(['left'], 'lift'))
  assert.ok(!typedRight(['tasks'], ''))
})

test('a job opens when its skills are learned, and stays open if it was tried before', () => {
  assert.deepEqual(Object.keys(needs).sort(), careers.map(c => c.id).sort())
  const field = careers.find(c => c.id === 'field')!
  const learned = needs.field.flatMap(id => pathById(id)!.lessons.map(l => l.id))
  assert.equal(missing(field, new Set()).length, 2)
  assert.equal(missing(field, new Set(learned.slice(1))).length, 1)
  assert.equal(missing(field, new Set(learned)).length, 0)
  assert.equal(missing(field, new Set(['field-taster'])).length, 0)
  assert.deepEqual(opened(new Set(learned.slice(1)), new Set(learned)).map(c => c.id), ['field'])
})
