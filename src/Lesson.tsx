import { useEffect, useRef, useState } from 'react'
import { careerById, localDay, scoredCount, stats } from '../shared/progress.ts'
import { careers } from '../shared/careers.ts'
import type { Exercise, Lesson } from '../shared/types.ts'
import { finishLesson, setProfile, useStore } from './store.ts'
import { lineStyle } from './App.tsx'

/** Returns a shuffled list of indexes, never in the original order. */
function shuffled(n: number) {
  const a = Array.from({ length: n }, (_, i) => i)
  do for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  while (n > 1 && a.every((v, i) => v === i))
  return a
}

const size = (e: Exercise) => e.type === 'choice' ? e.options.length : e.type === 'order' || e.type === 'sort' ? e.items.length : 0

/** One exercise. `answer` holds option, part or item indexes, or a bucket per item. */
function Question({ ex, onDone }: { ex: Exercise; onDone: (right: boolean) => void }) {
  const [mix] = useState(() => shuffled(size(ex)))
  const [answer, setAnswer] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  const head = useRef<HTMLHeadingElement>(null)
  useEffect(() => head.current?.focus(), [])

  if (ex.type === 'learn') return <>
    <div className="q learn"><h1 ref={head} tabIndex={-1}>{ex.title}</h1><p>{ex.body}</p></div>
    <footer><div><button className="btn line" onClick={() => onDone(true)}>Got it</button></div></footer>
  </>

  const right =
    ex.type === 'choice' ? answer[0] === 0
    : ex.type === 'spot' ? answer[0] === ex.answer
    : ex.type === 'order' ? answer.every((v, i) => v === i)
    : ex.items.every((it, i) => it[1] === answer[i])
  const ready = ex.type === 'order' ? answer.length === ex.items.length
    : ex.type === 'sort' ? ex.items.every((_, i) => answer[i] !== undefined)
    : answer.length === 1
  const mark = (isRight: boolean, picked: boolean) => !checked ? (picked ? 'picked' : '') : isRight ? 'right' : picked ? 'wrong' : ''

  return <>
    <div className="q">
      <h1 ref={head} tabIndex={-1}>{ex.q}</h1>
      {ex.type === 'choice' && <div className="options">
        {ex.context && <p>{ex.context}</p>}
        {mix.map(i => <button key={i} disabled={checked} aria-pressed={answer[0] === i} className={mark(i === 0, answer[0] === i)} onClick={() => setAnswer([i])}>{ex.options[i]}</button>)}
      </div>}
      {ex.type === 'spot' && <div className="sheet">
        {ex.parts.map((p, i) => <button key={i} disabled={checked} aria-pressed={answer[0] === i} className={mark(i === ex.answer, answer[0] === i)} onClick={() => setAnswer([i])}>{p}</button>)}
      </div>}
      {ex.type === 'order' && <div className="options">
        {!checked && <p>Tap them in order. Tap again to take one back.</p>}
        {(checked ? ex.items.map((_, i) => i) : mix).map(i => {
          const at = answer.indexOf(i)
          return <button key={i} disabled={checked} aria-pressed={at >= 0} className={'num ' + mark(at === i, at >= 0)}
            onClick={() => setAnswer(at >= 0 ? answer.filter(v => v !== i) : [...answer, i])}>
            <i>{checked ? i + 1 : at >= 0 ? at + 1 : ''}</i>{ex.items[i]}{checked && at !== i && <small>You put this {at + 1}</small>}
          </button>
        })}
      </div>}
      {ex.type === 'sort' && <div className="sort">
        {mix.map(i => <fieldset key={i} disabled={checked}><legend>{ex.items[i][0]}</legend>
          {ex.buckets.map((b, k) => <button key={b} aria-pressed={answer[i] === k} className={mark(ex.items[i][1] === k, answer[i] === k)}
            onClick={() => setAnswer(a => { const n = [...a]; n[i] = k; return n })}>{b}</button>)}
        </fieldset>)}
      </div>}
    </div>
    <footer className={checked ? (right ? 'good' : 'bad') : ''}>
      <div>
        <p role="status">{checked && <><b>{right ? 'Right.' : 'Not quite.'}</b> {ex.why}</>}</p>
        <button className="btn line" disabled={!ready} onClick={() => checked ? onDone(right) : setChecked(true)}>{checked ? 'Next' : 'Check'}</button>
      </div>
    </footer>
  </>
}

export function LessonPage({ lesson }: { lesson: Lesson }) {
  const { progress } = useStore()
  const owner = careers.find(c => c.taster.id === lesson.id || c.specialist.id === lesson.id)
  const mine = careerById(progress.profile.careerId)
  const career = owner ?? mine
  const [queue, setQueue] = useState(() => lesson.exercises.map((_, i) => i))
  const [step, setStep] = useState(0)
  const [missed, setMissed] = useState<Set<number>>(new Set())
  const [before] = useState(() => stats(progress.attempts, localDay()))
  const total = scoredCount(lesson)
  const exit = owner && owner.id !== mine?.id ? '#career-' + owner.id : mine ? '#path' : '#explore'

  const done = (right: boolean) => {
    const i = queue[step]
    const misses = right ? missed : new Set(missed).add(i)
    const q = right ? queue : [...queue, i] // Missed questions come back at the end.
    setMissed(misses)
    setQueue(q)
    if (step + 1 === q.length) finishLesson(lesson.id, total - misses.size)
    setStep(step + 1)
  }

  if (step >= queue.length) {
    const now = stats(progress.attempts, localDay())
    const undecided = owner && lesson.id === owner.taster.id && owner.id !== mine?.id
    return (
      <div className="finish" style={lineStyle(career)}>
        <div>
          <h1>{undecided ? 'So, could you see yourself doing this?' : `${lesson.title}: done`}</h1>
          <dl>
            <div><dt>XP earned</dt><dd>+{now.xp - before.xp}</dd></div>
            <div><dt>Right first time</dt><dd>{total - missed.size}/{total}</dd></div>
            <div><dt>Day streak</dt><dd>{now.streak}</dd></div>
          </dl>
          <div className="row">
            {undecided
              ? <><button className="btn ink" onClick={() => { setProfile({ careerId: owner.id }); location.hash = 'path' }}>Choose this path</button><a className="btn ghost" href="#explore">Try another job</a></>
              : <a className="btn ink" href={exit}>Continue</a>}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="lesson" style={lineStyle(career)}>
      <header>
        <a href={exit}>Leave</a>
        <div className="bar" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={step}><i style={{ width: `${(step / queue.length) * 100}%` }} /></div>
      </header>
      <Question key={step} ex={lesson.exercises[queue[step]]} onDone={done} />
    </div>
  )
}
