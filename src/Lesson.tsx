import { useEffect, useRef, useState } from 'react'
import { localDay, missing, nextIn, opened, pathOf, scoredCount, stats, stories, typedRight } from '../shared/progress.ts'
import { careers } from '../shared/careers.ts'
import { paths } from '../shared/course.ts'
import type { Exercise, Lesson } from '../shared/types.ts'
import { finishLesson, useStore } from './store.ts'
import { Reveal, Says } from './Almo.tsx'
import type { Mood } from './faces.ts'
import { play, setSound, soundOn } from './sound.ts'
import { Perch } from './stage/Stage.tsx'
import type { Cam } from './stage/scene.ts'
import { chanceRight, learned, rank, tipFor, type Tip } from '../shared/almo.ts'

const any = (lines: string[]) => lines[Math.floor(Math.random() * lines.length)]

/** What Almo says once the answer is in. `followed` means the learner took its advice. */
function reaction(type: Exercise['type'], tip: Tip | null, right: boolean, followed: boolean): { mood: Mood; line: string } {
  if (!tip && type !== 'spot') return right ? { mood: 'proud', line: any(['I am writing that one down.', 'Show-off. Do it again.', 'You did that with your own brain?']) } : { mood: 'worried', line: any(['I would have said the same. That should worry you.', 'It comes back later. So do I.']) }
  if (!tip) return right ? { mood: 'proud', line: any(['How did you see that?', 'Good eyes. I have two and missed it.']) } : { mood: 'worried', line: 'I could not find it either.' }
  if (tip.right) return right
    ? { mood: 'proud', line: any(['I got one right! Thanks for checking anyway.', 'See? Sometimes I know things.']) }
    : { mood: 'worried', line: 'I had a point that time. Hard to tell with me, I know.' }
  if (right) return { mood: 'oops', line: any(['I was 100% sure. I was also wrong. Thanks.', 'You caught me.', 'Good thing you checked.', 'Oh. That would have been bad.']) }
  return followed ? { mood: 'oops', line: any(['We were both sure. We were both wrong.', 'You trusted me. Sorry about that.']) } : { mood: 'worried', line: 'I got it wrong too. Let\'s read why.' }
}

/** What Almo says while you work on something it has no answer for. */
const mutter: Partial<Record<Exercise['type'], string>> = {
  spot: 'They all look the same to me.', match: 'I matched them by length. It did not go well.', build: 'I put them in alphabetical order. Very tidy. Very wrong.',
  type: 'I know this one. It starts with a letter.', write: 'I would open with "Dear Sir or Madam". You go first.',
}

/** Returns a shuffled list of indexes, never in the original order. */
function shuffled(n: number) {
  const a = Array.from({ length: n }, (_, i) => i)
  do for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  while (n > 1 && a.every((v, i) => v === i))
  return a
}

const size = (e: Exercise) => e.type === 'choice' ? e.options.length : e.type === 'order' || e.type === 'sort' ? e.items.length : e.type === 'match' ? e.pairs.length : e.type === 'build' ? e.words.length + e.extra.length : 0

/** What is happening on stage. A new `move` string plays the move once. */
type Act = { mood: Mood; feels?: Mood; cam?: Cam; move?: string }

/** The opening example, told in three shots and a takeaway. */
function StoryScene({ id, act, onDone }: { id: string; act: (a: Act) => void; onDone: () => void }) {
  const s = stories[id]
  const [beat, setBeat] = useState(0)
  const head = useRef<HTMLHeadingElement>(null)
  const shots: [string, string, Act][] = [[`${s.who}, ${s.job.startsWith('AI') ? s.job : s.job[0].toLowerCase() + s.job.slice(1)}`, s.beats[0], { mood: 'listen', feels: 'listen', cam: 'wide' }], ['What the AI did', s.beats[1], { mood: 'sure', feels: 'listen', cam: 'almo' }], [`What ${s.who} did`, s.beats[2], { mood: 'oops', feels: 'proud', cam: 'person' }]]
  const [title, text, scene] = shots[beat]
  useEffect(() => { act({ ...scene, move: beat ? `hop-story${beat}` : undefined }); head.current?.focus() }, [beat])
  return <>
    <div className="q film" key={beat}>
      <div className="reel" aria-hidden="true">{shots.map((_, i) => <i key={i} className={i <= beat ? 'on' : ''} />)}</div>
      <h1 ref={head} tabIndex={-1}>{title}</h1>
      <p><Reveal text={text} /></p>
      {beat === 0 && <small>A made-up example</small>}
    </div>
    <footer><div><button className="btn" onClick={() => beat < 2 ? setBeat(beat + 1) : onDone()}>{beat < 2 ? 'Next' : 'My turn'}</button></div></footer>
  </>
}

type Of<K extends Exercise['type']> = Extract<Exercise, { type: K }>

/** Tap one on each side. Pairs lock as you find them. */
function Match({ ex, mix, onDone }: { ex: Of<'match'>; mix: number[]; onDone: (slips: number) => void }) {
  const [left] = useState(() => shuffled(ex.pairs.length))
  const [held, setHeld] = useState<[side: number, i: number] | null>(null)
  const [found, setFound] = useState<number[]>([])
  const [miss, setMiss] = useState<[number, number] | null>(null)
  const slips = useRef(0)
  const tap = (side: number, i: number) => {
    setMiss(null)
    if (!held || held[0] === side) return setHeld(held?.[1] === i ? null : [side, i])
    setHeld(null)
    if (held[1] !== i) { slips.current++; play('wrong'); return setMiss(side ? [held[1], i] : [i, held[1]]) }
    play('tap')
    const all = [...found, i]
    setFound(all)
    if (all.length === ex.pairs.length) onDone(slips.current)
  }
  return <div className="match">
    <p>Tap one on the left, then its partner on the right.</p>
    {[left, mix].map((list, side) => <div key={side}>{list.map(i => {
      const on = held?.[0] === side && held[1] === i, ok = found.includes(i)
      return <button key={i} disabled={ok} aria-pressed={on} className={ok ? 'right' : on ? 'picked' : miss?.[side] === i ? 'slip' : ''} onClick={() => tap(side, i)}>{ex.pairs[i][side]}</button>
    })}</div>)}
    <span className="sr" aria-live="polite">{miss ? 'Not a pair. Try again.' : found.length ? `${found.length} of ${ex.pairs.length} pairs found` : ''}</span>
  </div>
}

/** One exercise. `answer` holds option, part or item indexes, or a bucket per item. */
function Question({ ex, again, taught, act, onDone }: { ex: Exclude<Exercise, { type: 'story' }>; again: boolean; taught: number; act: (a: Act) => void; onDone: (right: boolean, caught: boolean) => void }) {
  const [tip] = useState(() => again ? null : tipFor(ex, chanceRight(taught)))
  const [react, setReact] = useState<ReturnType<typeof reaction> | null>(null)
  const [mix] = useState(() => shuffled(size(ex)))
  const [answer, setAnswer] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  const [text, setText] = useState('')
  const [mine, setMine] = useState(false)
  const slips = useRef(0)
  const head = useRef<HTMLHeadingElement>(null)
  useEffect(() => { act({ mood: ex.type === 'learn' ? 'listen' : tip ? 'sure' : again ? 'worried' : 'listen' }); head.current?.focus() }, [])

  if (ex.type === 'learn') return <>
    <div className="q learn"><Says>Teach me this one. I'm taking notes.</Says><h1 ref={head} tabIndex={-1}>{ex.title}</h1><p>{ex.body}</p>{ex.source && <small>Source: <a href={ex.source[1]} target="_blank" rel="noreferrer">{ex.source[0]}</a></small>}</div>
    <footer><div><button className="btn" onClick={() => onDone(true, false)}>Got it</button></div></footer>
  </>

  const tiles = ex.type === 'build' ? [...ex.words, ...ex.extra] : []
  const right =
    ex.type === 'match' ? slips.current < 2
    : ex.type === 'build' ? answer.length === ex.words.length && answer.every((v, i) => v === i)
    : ex.type === 'type' ? typedRight(ex.answers, text)
    : ex.type === 'write' ? mine || ex.needs.every(([, ok]) => ok.test(text))
    : ex.type === 'choice' ? answer[0] === 0
    : ex.type === 'spot' ? answer[0] === ex.answer
    : ex.type === 'order' ? answer.every((v, i) => v === i)
    : ex.items.every((it, i) => it[1] === answer[i])
  const ready = ex.type === 'match' ? checked
    : ex.type === 'build' ? answer.length > 1
    : ex.type === 'type' ? !!text.trim()
    : ex.type === 'write' ? text.trim().split(/\s+/).length > 4
    : ex.type === 'order' ? answer.length === ex.items.length
    : ex.type === 'sort' ? ex.items.every((_, i) => answer[i] !== undefined)
    : answer.length === 1
  const followed = !!tip && (ex.type === 'sort' ? answer[tip.pick] === tip.bucket : answer[0] === tip.pick)
  const caught = right && !!tip && !tip.right
  const check = (ok = right) => { setChecked(true); play(ok ? 'right' : 'wrong'); const r = reaction(ex.type, tip, ok, followed); setReact(r); act({ mood: r.mood, move: `${ok ? 'hop' : 'shake'}-${ex.q}` }) }
  const mark = (isRight: boolean, picked: boolean) => !checked ? (picked ? 'picked' : '') : isRight ? 'right' : picked ? 'wrong' : ''

  return <>
    <div className="q">
      <h1 ref={head} tabIndex={-1}>{ex.q}</h1>
      <div className="hint">
        <Says live>{react ? <b>{react.line}</b> : tip ? <>{tip.lead} <b>{tip.text}</b></> : again ? 'Second go. I will keep quiet this time.' : mutter[ex.type]}</Says>
      </div>
      {ex.type === 'match' && <Match ex={ex} mix={mix} onDone={n => { slips.current = n; check(n < 2) }} />}
      {ex.type === 'build' && <div className="build">
        <div className={'said ' + (checked ? (right ? 'right' : 'wrong') : '')} role="group" aria-label="Your sentence">{answer.map(i => <button key={i} disabled={checked} onClick={() => { play('tap'); setAnswer(answer.filter(v => v !== i)) }}>{tiles[i]}</button>)}</div>
        {!checked && <div className="bank" role="group" aria-label="Words to use. Some do not belong.">{mix.map(i => <button key={i} disabled={checked || answer.includes(i)} onClick={() => { play('tap'); setAnswer([...answer, i]) }}>{tiles[i]}</button>)}</div>}
        {checked && !right && <p className="sample"><b>It goes:</b> {ex.words.join(' ')}</p>}
      </div>}
      {ex.type === 'type' && <form className="gap" onSubmit={e => { e.preventDefault(); if (ready && !checked) check() }}>
        <p>{ex.before}<input aria-label="Missing word" className={checked ? (right ? 'right' : 'wrong') : ''} value={text} readOnly={checked} onChange={e => setText(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={40} style={{ width: `${Math.max(7, text.length + 2)}ch` }} />{ex.after}</p>
        {checked && !right && <p className="sample"><b>The word:</b> {ex.answers[0]}</p>}
      </form>}
      {ex.type === 'write' && <div className="write">
        <textarea aria-label="Your answer" rows={4} maxLength={600} value={text} readOnly={checked} placeholder="Write it your way" onChange={e => setText(e.target.value)} />
        <ul>{ex.needs.map(([label, ok]) => { const got = mine || ok.test(text); return <li key={label} className={got ? 'got' : ''}><i aria-hidden="true">{got ? '✓' : ''}</i>{label}<span className="sr">{got ? ', found' : ', not found yet'}</span></li> })}</ul>
        {checked && <p className="sample"><b>One way to say it:</b> {ex.sample}</p>}
        {checked && !right && <button className="own" onClick={() => { setMine(true); check(true) }}>Mine covers it in other words</button>}
      </div>}
      {ex.type === 'choice' && <div className="options">
        {ex.context && <p>{ex.context}</p>}
        {mix.map(i => <button key={i} disabled={checked} aria-pressed={answer[0] === i} className={mark(i === 0, answer[0] === i)} onClick={() => setAnswer([i])}>{ex.options[i]}</button>)}
      </div>}
      {ex.type === 'spot' && <div className="paper">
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
        <p role="status">{checked && <><b>{right ? (ex.type === 'write' ? 'Well put.' : 'Right.') : 'Not quite.'}</b> {ex.why}</>}</p>
        <button className="btn" disabled={!ready} onClick={() => checked ? onDone(right, caught) : check()}>{checked ? 'Next' : 'Check'}</button>
      </div>
    </footer>
  </>
}

/** Counts up once, then rests. */
function Roll({ to }: { to: number }) {
  const [n, setN] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches ? to : 0)
  useEffect(() => {
    if (n >= to) return
    const t = setTimeout(() => setN(n + 1), 45)
    return () => clearTimeout(t)
  }, [n, to])
  return <>{n}</>
}

export function LessonPage({ lesson }: { lesson: Lesson }) {
  const { progress } = useStore()
  const path = pathOf(lesson.id)
  const job = careers.find(c => c.taster.id === lesson.id || c.specialist.id === lesson.id)
  const place = path?.id ?? job!.id
  const who = stories[lesson.id].who
  const [queue, setQueue] = useState(() => lesson.exercises.map((_, i) => i))
  const [step, setStep] = useState(0)
  const [missed, setMissed] = useState<Set<number>>(new Set())
  const [before] = useState(() => stats(progress.attempts, localDay()))
  const [caught, setCaught] = useState(0)
  const [run, setRun] = useState(0)
  const [sound, sound_] = useState(soundOn)
  const [act, setAct] = useState<Act>({ mood: 'listen' })
  const total = scoredCount(lesson)
  const now = stats(progress.attempts, localDay())
  const exit = path ? '#path-' + path.id : '#career-' + job!.id

  const done = (right: boolean, gotAlmo: boolean) => {
    if (gotAlmo) setCaught(caught + 1)
    const type = lesson.exercises[queue[step]].type
    if (type !== 'learn' && type !== 'story') setRun(right ? run + 1 : 0)
    const i = queue[step]
    const misses = right ? missed : new Set(missed).add(i)
    const q = right ? queue : [...queue, i] // Missed questions come back at the end.
    setMissed(misses)
    setQueue(q)
    if (step + 1 === q.length) { finishLesson(lesson.id, total - misses.size); play('win') }
    setStep(step + 1)
  }

  const shut = job && missing(job, before.done).length > 0
  useEffect(() => { if (shut) location.replace(exit) }, [])
  if (shut) return null

  if (step >= queue.length) {
    const first = !before.done.has(lesson.id)
    const perfect = missed.size === 0
    const promoted = rank(now.done.size).level > rank(before.done.size).level
    const pathDone = path && !nextIn(path, now.done)
    const news = [
      first && pathDone && `${path.name} is finished. ${path.guide} joined your crew.`,
      ...opened(before.done, now.done).map(c => `New job open: ${c.name}.`),
      promoted && `Almo was promoted to ${rank(now.done.size).name}.`,
    ].filter(Boolean).join(' ')
    const after = pathDone ? paths[paths.indexOf(path) + 1] : undefined
    const next = path ? nextIn(path, now.done) : job!.taster.id === lesson.id ? job!.specialist : undefined
    return (
      <div className="finish">
        <Perch place={place} who={who} mood="proud" move={`party-${lesson.id}`} cutKey="finish" />
        <div className="enter">
          <Says>{first ? 'New in my notebook: ' : 'Still true: '}<b>{learned[lesson.id]}</b></Says>
          <h1>{job?.taster.id === lesson.id ? 'Could you see yourself doing this?' : perfect ? 'Nothing got past you' : 'You taught Almo something'}</h1>
          {news && <p className="news">{news}</p>}
          <dl>
            <div><dt>XP earned</dt><dd>+<Roll to={now.xp - before.xp} /></dd></div>
            <div><dt>Right first time</dt><dd>{total - missed.size}/{total}</dd></div>
            {caught > 0 && <div><dt>Almo mistakes caught</dt><dd>{caught}</dd></div>}
            <div><dt>Day streak</dt><dd>{now.streak}</dd></div>
          </dl>
          <section className="move"><h2>Your move today</h2><p>{stories[lesson.id].move}</p></section>
          <div className="row">
            {next ? <a className="btn" href={'#lesson-' + next.id}>{path ? 'Next lesson' : 'Go further'}</a> : after ? <a className="btn" href={'#path-' + after.id}>Next: {after.name}</a> : null}
            <a className={next || after ? 'btn quiet' : 'btn'} href={exit}>{path ? 'Back to the path' : 'Back to the job'}</a>
          </div>
        </div>
      </div>
    )
  }

  const ex = lesson.exercises[queue[step]]
  return (
    <div className={`lesson ${ex.type === 'story' ? 'wide' : ''}`}>
      <header>
        <a href={exit}>Leave</a>
        <div className="bar" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={step}><i style={{ width: `${(step / queue.length) * 100}%` }} /></div>
        {run > 1 && <b className="combo" key={run}>{run} in a row</b>}
        <button className="mute" aria-pressed={sound} aria-label="Sound" onClick={() => { setSound(!sound); sound_(!sound) }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={sound ? 'M4 10v4h4l5 4V6l-5 4ZM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11' : 'M4 10v4h4l5 4V6l-5 4ZM17 10l4 4m0-4-4 4'} /></svg></button>
      </header>
      <Perch place={place} who={who} {...act} move={act.move && `${act.move}-${step}`} cutKey={ex.type === 'story' ? 'film' : 'ask'} />
      {ex.type === 'story'
        ? <StoryScene key={step} id={ex.id} act={setAct} onDone={() => done(true, false)} />
        : <Question key={step} ex={ex} again={step >= lesson.exercises.length} taught={before.done.size} act={setAct} onDone={done} />}
    </div>
  )
}
