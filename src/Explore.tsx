import { careers } from '../shared/careers.ts'
import type { Career } from '../shared/types.ts'
import type { stats } from '../shared/progress.ts'
import { setProfile } from './store.ts'
import { lineStyle } from './App.tsx'

type Stats = ReturnType<typeof stats>

/** Six lines leave one station and fan out, each ending at a career. */
function LineMap() {
  return (
    <div className="map">
      <svg viewBox="0 0 460 400" aria-hidden="true" preserveAspectRatio="xMinYMid meet">
        {careers.map((c, i) => {
          const y = 35 + i * 66
          const from = 165 + i * 14
          const bend = Math.abs(y - from)
          const x = 250 - bend * 0.75
          return <g key={c.id}>
            <path d={`M40 ${from}H${x}L${x + bend} ${y}H300`} fill="none" stroke={c.color} strokeWidth="13" strokeLinejoin="round" />
            <circle cx="300" cy={y} r="13" fill="var(--bg)" stroke="var(--ink)" strokeWidth="6" />
          </g>
        })}
        <rect x="24" y="148" width="32" height="104" rx="16" fill="var(--bg)" stroke="var(--ink)" strokeWidth="7" />
        <text x="40" y="282" textAnchor="middle" className="you">You</text>
      </svg>
      {careers.map((c, i) => <a key={c.id} href={'#career-' + c.id} style={{ top: `${(35 + i * 66) / 4}%` }}>{c.short}</a>)}
    </div>
  )
}

export function Explore({ current }: { current?: Career }) {
  return <>
    <section className="hero band">
      <div>
        <h1>Find work that needs you, not just AI</h1>
        <p>No job is guaranteed to be safe from AI. But some work leans on judgement, trust and being there. Look around, try a job for three minutes, then learn the skills for it.</p>
        <a className="btn" href={current ? '#path' : '#career-' + careers[0].id}>{current ? 'Back to my path' : 'Start at the first stop'}</a>
      </div>
      <LineMap />
    </section>
    <section aria-label="Careers">
      {careers.map(c =>
        <a key={c.id} className="career band" style={lineStyle(c)} href={'#career-' + c.id}>
          <h2>{c.name}</h2>
          <p>{c.pitch}</p>
          <span>{c.id === current?.id ? 'Your line' : 'Look inside'}</span>
        </a>)}
    </section>
  </>
}

export function CareerPage({ career: c, s }: { career: Career; s: Stats }) {
  const tried = s.done.has(c.taster.id)
  const choose = () => { setProfile({ careerId: c.id }); location.hash = 'path' }
  const list = (items: string[]) => <ul>{items.map(x => <li key={x}>{x}</li>)}</ul>
  return (
    <article style={lineStyle(c)}>
      <header className="career-top band">
        <a href="#explore">All careers</a>
        <h1>{c.name}</h1>
        <p>{c.pitch}</p>
        <div className="row">
          <a className="btn ink" href={'#lesson-' + c.taster.id}>{tried ? 'Try the job again' : 'Try the job'}</a>
          <button className="btn ghost" onClick={choose}>Choose this path</button>
        </div>
      </header>
      <section className="split band">
        <div><h2>AI can already help with</h2>{list(c.aiDoes)}</div>
        <div className="you-do"><h2>It still needs you to</h2>{list(c.youDo)}</div>
      </section>
      <section className="facts band">
        <div><h2>What a day looks like</h2>{list(c.day)}</div>
        <div><h2>Skills to build</h2>{list(c.skills)}</div>
        <div><h2>How to start</h2><ol>{c.start.map(x => <li key={x}>{x}</li>)}</ol></div>
      </section>
      <section className="honest band"><h2>The honest bit</h2><p>{c.honest}</p></section>
    </article>
  )
}
