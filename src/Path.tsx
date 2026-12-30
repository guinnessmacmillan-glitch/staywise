import { paths } from '../shared/course.ts'
import { careers } from '../shared/careers.ts'
import { current, missing, needs, nextIn, type stats } from '../shared/progress.ts'
import type { Path } from '../shared/types.ts'
import { useStore } from './store.ts'
import { Portrait, Says } from './Almo.tsx'
import type { Mood } from './faces.ts'
import { Perch } from './stage/Stage.tsx'

type Stats = ReturnType<typeof stats>
const ROW = 132, MID = 160, SWAY = [0, 58, 0, -58]
const groups: [string, string[]][] = [
  ['The big picture', ['start', 'human']],
  ['Getting to work', ['labor', 'business', 'asking', 'checking', 'safe']],
  ['Closer to you', ['care', 'office', 'plan']],
]

function greeting(s: Stats, finished: boolean): [Mood, string] {
  if (finished) return ['proud', 'All ten paths. I have nothing left to be wrong about. Probably.']
  if (!s.done.size) return ['sure', 'Ready when you are. I already know all of this.']
  if (s.todayXp) return ['proud', 'Good work today. One more? I still have opinions.']
  if (s.streak) return ['worried', `Your ${s.streak} day streak needs one lesson today. I counted twice.`]
  return ['happy', 'You came back! I have been guessing things unsupervised.']
}

/** Someone's portrait with a yellow ring that closes as you finish their path. */
export const Ring = ({ path, done }: { path: Path; done: Set<string> }) => {
  const n = path.lessons.filter(l => done.has(l.id)).length
  return <span className={`ring ${n ? 'begun' : ''}`} style={{ background: `conic-gradient(var(--sun) ${(n / path.lessons.length) * 360}deg, var(--edge) 0)` }}><Portrait who={path.guide} /></span>
}

export function Course({ s }: { s: Stats }) {
  const now = current(useStore().progress.attempts, s.done)
  const next = now && nextIn(now, s.done)
  const [mood, hello] = greeting(s, !now)
  return (
    <div className="course">
      <section className="now">
        <Perch place={now?.id ?? 'home'} who={now?.guide ?? 'Nell'} mood={mood} cutKey="course" />
        <Says>{hello}</Says>
        <h1>{next ? next.title : 'You finished the course'}</h1>
        {now && <p className="soft">{now.name}</p>}
        {next ? <a className="btn" href={'#lesson-' + next.id}>{s.done.size ? 'Continue' : 'Start'}</a> : <a className="btn" href="#jobs">Try a job</a>}
      </section>
      <div className="sheet">
        {groups.map(([title, ids]) => <section key={title}>
          <h2>{title}</h2>
          <ol className="line">{ids.map(id => {
            const i = paths.findIndex(p => p.id === id), p = paths[i], n = p.lessons.filter(l => s.done.has(l.id)).length, full = n === p.lessons.length
            return <li key={id} className={full ? 'full' : ''}><a href={'#path-' + id} aria-current={p === now ? 'step' : undefined}>
              <Ring path={p} done={s.done} />
              <span><b>{i + 1}. {p.name}</b><small>{p.about}</small></span>
              <em>{full ? 'Done' : `${n} of ${p.lessons.length}`}</em>
            </a></li>
          })}</ol>
        </section>)}
        <section>
          <h2>Jobs you can open</h2>
          <p className="soft">Each job needs two paths. Learn the skills and it is yours to try.</p>
          <ul className="open">{careers.map(c => { const n = missing(c, s.done).length; return <li key={c.id}><a href={'#career-' + c.id}><b>{c.name}</b><em className={n ? '' : 'on'}>{n ? `${n} path${n > 1 ? 's' : ''} to go` : 'Open'}</em></a></li> })}</ul>
        </section>
      </div>
    </div>
  )
}

export function PathPage({ path, s }: { path: Path; s: Stats }) {
  const next = nextIn(path, s.done)
  const at = path.lessons.map((_, i) => ({ x: MID + SWAY[i % 4], y: i * ROW + 44 }))
  const curve = (n: number) => at.slice(0, n).reduce((d, p, i) => i ? `${d}C${at[i - 1].x} ${p.y - ROW / 2} ${p.x} ${p.y - ROW / 2} ${p.x} ${p.y}` : `M${p.x} ${p.y}`, '')
  const reached = path.lessons.filter(l => s.done.has(l.id) || l === next).length
  const after = paths[paths.indexOf(path) + 1]
  const opens = careers.filter(c => needs[c.id].includes(path.id) && missing(c, s.done).length)
  return (
    <div className="course">
      <section className="now">
        <Perch place={path.id} who={path.guide} mood={next ? 'happy' : 'proud'} cutKey={path.id} />
        <h1>{path.name}</h1>
        <p>{path.about}</p>
        {opens.length > 0 && <p className="soft">Counts toward: {opens.map(c => c.name).join(', ')}</p>}
      </section>
      <div className="sheet">
        <div className="trail" style={{ height: path.lessons.length * ROW }}>
          <svg width="320" height={path.lessons.length * ROW} aria-hidden="true"><path d={curve(at.length)} /><path className="on" d={curve(reached)} /></svg>
          {path.lessons.map((l, i) => {
            const done = s.done.has(l.id), here = l === next
            const body = <>
              <span className="coin"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={done ? 'm5 13 5 5 9-11' : here ? 'M9 6.500v11l9-5.500Z' : 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v8H6Z'} /></svg></span>
              <b>{l.title}</b><span className="sr">{done ? ', done, tap to practise' : here ? ', next' : ', locked: finish the one before'}</span>
            </>
            const props = { className: `stop ${done ? 'done' : ''} ${here ? 'here' : ''}`, style: { left: at[i].x, top: at[i].y - 44 } }
            return done || here ? <a key={l.id} {...props} href={'#lesson-' + l.id}>{body}</a> : <div key={l.id} {...props}>{body}</div>
          })}
        </div>
        <div className="row mid">
          {next ? <a className="btn" href={'#lesson-' + next.id}>{reached > 1 ? 'Continue' : 'Start this path'}</a> : after && <a className="btn" href={'#path-' + after.id}>Next: {after.name}</a>}
          <a className="btn quiet" href="#course">All paths</a>
        </div>
      </div>
    </div>
  )
}
