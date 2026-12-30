import { useEffect, useRef, useState } from 'react'
import { careers } from '../shared/careers.ts'
import { shifts } from '../shared/stories.ts'
import type { Career } from '../shared/types.ts'
import type { stats } from '../shared/progress.ts'
import { rank } from '../shared/almo.ts'
import { setProfile } from './store.ts'
import { light } from './App.tsx'
import { Perch } from './stage/Stage.tsx'
import { Reveal } from './Almo.tsx'

type Stats = ReturnType<typeof stats>

/** The opening shot: Almo asleep in the dark until the learner wakes it. */
export function Welcome() {
  const [step, setStep] = useState(0)
  const lines = [
    ['AI is learning every job.', 'So learn the part it cannot do alone.', 'Wake the robot'],
    ['Meet Almo.', 'An AI in training. Very sure of itself, and often wrong. It needs a good human.', 'That could be me'],
    ['Six worlds. Six ways to stay needed.', 'Step into a job, see how real work changes, and catch Almo\'s mistakes. No job is guaranteed to be safe, but you can be ready.', 'Choose a world'],
  ]
  const [title, text, button] = lines[step]
  return (
    <main className="welcome" style={light()}>
      <Perch world="home" mood={(['sleep', 'sure', 'proud'] as const)[step]} move={`hop${step}`} cutKey={'w' + step} className={step === 1 ? 'near' : ''} />
      <div className="caption" key={step}>
        <h1><Reveal text={title} /></h1>
        <p className="late">{text}</p>
        <button className="btn late" autoFocus={step > 0} onClick={() => step < 2 ? setStep(step + 1) : (location.hash = 'explore')}>{button}</button>
      </div>
    </main>
  )
}

/** Swipe between worlds. The scene behind changes with the slide. */
export function Worlds({ current, s }: { current?: Career; s: Stats }) {
  const track = useRef<HTMLDivElement>(null)
  const first = Math.max(0, careers.findIndex(c => c.id === current?.id))
  const [at, setAt] = useState(first)
  useEffect(() => { track.current!.scrollLeft = first * track.current!.clientWidth }, [first])
  const go = (i: number) => track.current!.scrollTo({ left: i * track.current!.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  const c = careers[at]
  return (
    <section className="worlds" style={light(c.id)} aria-label="Worlds"
      onKeyDown={e => { if (e.key === 'ArrowRight' && at < careers.length - 1) go(at + 1); if (e.key === 'ArrowLeft' && at > 0) go(at - 1) }}>
      <Perch world={c.id} mood={s.done.has(c.taster.id) ? 'proud' : 'happy'} wears={c.id} level={rank(s.done.size).level} cutKey="worlds" />
      <div className="slides" ref={track} onScroll={e => { const el = e.currentTarget; setAt(Math.max(0, Math.min(careers.length - 1, Math.round(el.scrollLeft / el.clientWidth)))) }}>
        {careers.map((x, i) =>
          <article key={x.id} style={light(x.id)} inert={i !== at}>
            <h1>{x.name}</h1>
            <p>{x.pitch}</p>
            <a className="btn" href={'#career-' + x.id}>{x.id === current?.id ? 'Your world' : 'Step inside'}</a>
          </article>)}
      </div>
      <div className="dots">
        <button aria-label="Previous world" disabled={at === 0} onClick={() => go(at - 1)}><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7" /></svg></button>
        {careers.map((x, i) => <button key={x.id} aria-label={x.name} aria-current={i === at} onClick={() => go(i)}><i /></button>)}
        <button aria-label="Next world" disabled={at === careers.length - 1} onClick={() => go(at + 1)}><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" /></svg></button>
      </div>
    </section>
  )
}

export function CareerPage({ career: c, s }: { career: Career; s: Stats }) {
  const tried = s.done.has(c.taster.id)
  const choose = () => { setProfile({ careerId: c.id }); location.hash = 'path' }
  const list = (items: string[]) => <ul>{items.map(x => <li key={x}>{x}</li>)}</ul>
  return (
    <article className="career">
      <Perch world={c.id} mood={tried ? 'proud' : 'happy'} wears={c.id} level={rank(s.done.size).level} cutKey={c.id} />
      <header>
        <h1>{c.name}</h1>
        <p>{c.pitch}</p>
        <div className="row">
          <a className="btn" href={'#lesson-' + c.taster.id}>{tried ? 'Try the job again' : 'Try the job'}</a>
          <button className="btn quiet" onClick={choose}>Choose this path</button>
        </div>
      </header>
      <div className="sheet">
        <section>
          <h2>How to not be replaced here</h2>
          <p className="soft">AI pushes on the left side. Your lessons move you to the right.</p>
          <ol className="shifts">{shifts[c.id].map(([a, b]) =>
            <li key={a}><span>{a}</span><svg viewBox="0 0 24 24" role="img" aria-label="becomes"><path d="M4 12h15m-6-6 6 6-6 6" /></svg><b>{b}</b></li>)}</ol>
        </section>
        <section className="two">
          <div><h2>AI can already help with</h2>{list(c.aiDoes)}</div>
          <div><h2>It still needs you to</h2>{list(c.youDo)}</div>
          <div><h2>What a day looks like</h2>{list(c.day)}</div>
          <div><h2>How to start</h2><ol>{c.start.map(x => <li key={x}>{x}</li>)}</ol></div>
        </section>
        <section><h2>Skills to build</h2><ul className="chips">{c.skills.map(x => <li key={x}>{x}</li>)}</ul></section>
        <section><h2>The honest bit</h2><p>{c.honest}</p></section>
      </div>
    </article>
  )
}

