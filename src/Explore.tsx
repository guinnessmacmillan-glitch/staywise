import { useRef, useState } from 'react'
import { careers } from '../shared/careers.ts'
import { shifts } from '../shared/stories.ts'
import type { Career } from '../shared/types.ts'
import { missing, needs, nextIn, pathById, type stats } from '../shared/progress.ts'
import { workers } from './worlds.ts'
import { Perch } from './stage/Stage.tsx'
import { Reveal } from './Almo.tsx'
import { Ring } from './Path.tsx'

type Stats = ReturnType<typeof stats>

/** The opening shot: a dark street with one light on, until the learner turns on the rest. */
export function Welcome() {
  const [step, setStep] = useState(0)
  const lines = [
    ['AI is learning your job.', 'So learn the parts it finds hard.', 'Turn on the light'],
    ['Meet Almo.', 'An AI in training. Very sure of itself, and often wrong. Your job is to catch it.', 'I can do that'],
    ['Ten paths. One you.', 'Learn the skills first. Then new jobs open up for you to try. No job is guaranteed to be safe, but you can be much harder to replace.', 'Start the course'],
  ]
  const [title, text, button] = lines[step]
  return (
    <main className={`welcome ${step ? '' : 'night'}`}>
      <Perch place="home" who="Priya" mood={(['sleep', 'sure', 'proud'] as const)[step]} cam={(['wide', 'almo', 'both'] as const)[step]} move={`hop${step}`} cutKey="welcome" />
      <div className="caption" key={step}>
        <h1><Reveal text={title} /></h1>
        <p className="late">{text}</p>
        <button className="btn late" autoFocus={step > 0} onClick={() => step < 2 ? setStep(step + 1) : (location.hash = 'course')}>{button}</button>
      </div>
    </main>
  )
}

const lock = <svg className="lock" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v8H6Z" /></svg>

/** Swipe between jobs. A job opens once its two skill paths are finished. The set behind changes with the slide. */
export function Jobs({ s }: { s: Stats }) {
  const track = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const go = (i: number) => track.current!.scrollTo({ left: i * track.current!.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  const c = careers[at]
  return (
    <section className="jobs" aria-label="Jobs"
      onKeyDown={e => { if (e.key === 'ArrowRight' && at < careers.length - 1) go(at + 1); if (e.key === 'ArrowLeft' && at > 0) go(at - 1) }}>
      <Perch place={c.id} who={workers[c.id]} mood={s.done.has(c.taster.id) ? 'proud' : 'happy'} cutKey="jobs" />
      <div className="slides" ref={track} onScroll={e => { const el = e.currentTarget; setAt(Math.max(0, Math.min(careers.length - 1, Math.round(el.scrollLeft / el.clientWidth)))) }}>
        {careers.map((x, i) =>
          <article key={x.id} inert={i !== at}>
            <h1>{x.name}</h1>
            <p>{x.pitch}</p>
            {missing(x, s.done).length ? <a className="btn quiet" href={'#career-' + x.id}>{lock} Learn 2 skills to open</a> : <a className="btn" href={'#career-' + x.id}>See the job</a>}
          </article>)}
      </div>
      <div className="dots">
        <button aria-label="Previous job" disabled={at === 0} onClick={() => go(at - 1)}><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7" /></svg></button>
        {careers.map((x, i) => <button key={x.id} aria-label={x.name} aria-current={i === at} onClick={() => go(i)}><i /></button>)}
        <button aria-label="Next job" disabled={at === careers.length - 1} onClick={() => go(at + 1)}><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" /></svg></button>
      </div>
    </section>
  )
}

export function JobPage({ career: c, s }: { career: Career; s: Stats }) {
  const tried = s.done.has(c.taster.id)
  const todo = missing(c, s.done)
  const list = (items: string[]) => <ul>{items.map(x => <li key={x}>{x}</li>)}</ul>
  return (
    <div className="course">
      <section className="now">
        <Perch place={c.id} who={workers[c.id]} mood={tried ? 'proud' : 'happy'} cutKey={c.id} />
        <h1>{c.name}</h1>
        <p>{c.pitch}</p>
        {todo.length > 0 ? <a className="btn" href={'#lesson-' + nextIn(todo[0], s.done)!.id}>Learn: {todo[0].name}</a> : <div className="row mid">
          {tried ? <><a className="btn" href={'#lesson-' + c.specialist.id}>Go further</a><a className="btn quiet" href={'#lesson-' + c.taster.id}>Try it again</a></> : <a className="btn" href={'#lesson-' + c.taster.id}>Try the job</a>}
        </div>}
      </section>
      <div className="sheet">
        {todo.length > 0 && <section>
          <h2>Learn these first</h2>
          <p className="soft">Finish both paths and you can try the job.</p>
          <ul className="line">{needs[c.id].map(id => pathById(id)!).map(p => { const n = p.lessons.filter(l => s.done.has(l.id)).length; return <li key={p.id} className={n === p.lessons.length ? 'full' : ''}><a href={'#path-' + p.id}><Ring path={p} done={s.done} /><span><b>{p.name}</b><small>{p.about}</small></span><em>{n === p.lessons.length ? 'Done' : `${n} of ${p.lessons.length}`}</em></a></li> })}</ul>
        </section>}
        <section>
          <h2>How to not be replaced here</h2>
          <p className="soft">AI pushes on the left side. Move yourself to the right.</p>
          <ol className="shifts">{shifts[c.id].map(([a, b]) =>
            <li key={a}><span>{a}</span><svg viewBox="0 0 24 24" role="img" aria-label="becomes"><path d="M4 12h15m-6-6 6 6-6 6" /></svg><b>{b}</b></li>)}</ol>
        </section>
        <section className="two">
          <div><h2>AI can already help with</h2>{list(c.aiDoes)}</div>
          <div><h2>It still needs you to</h2>{list(c.youDo)}</div>
          <div><h2>What a day looks like</h2>{list(c.day)}</div>
          <div><h2>How to start</h2><ol>{c.start.map(x => <li key={x}>{x}</li>)}</ol></div>
        </section>
        <section><h2>Skills to build</h2><p>{c.skills.join(', ')}</p></section>
        <section><h2>The honest bit</h2><p>{c.honest}</p></section>
      </div>
    </div>
  )
}
