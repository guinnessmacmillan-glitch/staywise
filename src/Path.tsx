import { nextLesson, pathFor, type stats } from '../shared/progress.ts'
import { rank } from '../shared/almo.ts'
import type { Career } from '../shared/types.ts'
import { setProfile, useStore } from './store.ts'
import { Says } from './Almo.tsx'
import type { Mood } from './faces.ts'
import { Perch } from './stage/Stage.tsx'

const ROW = 138, MID = 160, SWAY = [0, 62, 88, 62, 0, -62, -88, -62]

function greeting(s: ReturnType<typeof stats>, finished: boolean): [Mood, string] {
  if (finished) return ['proud', 'End of the path. You taught me everything on it.']
  if (!s.done.size) return ['sure', 'Ready when you are. I already know all of this.']
  if (s.todayXp) return ['proud', 'Good work today. One more? I still have opinions.']
  if (s.streak) return ['worried', `Your ${s.streak} day streak needs one lesson today. I counted twice.`]
  return ['happy', 'You came back! I have been guessing things unsupervised.']
}

export function Path({ career, s }: { career: Career; s: ReturnType<typeof stats> }) {
  const { skipBasics } = useStore().progress.profile
  const units = pathFor(career)
  const next = nextLesson(career, s.done, skipBasics)
  const all = units.flatMap(u => u.lessons)
  const doneCount = all.filter(l => s.done.has(l.id)).length
  const [mood, hello] = greeting(s, !next)
  let n = 0

  return (
    <div className="path">
      <section className="now">
        <Perch world={career.id} mood={mood} wears={career.id} level={rank(s.done.size).level} cutKey="path" />
        <Says>{hello}</Says>
        <h1>{next ? next.title : career.name}</h1>
        {next
          ? <a className="btn" href={'#lesson-' + next.id}>{s.done.size ? 'Continue' : 'Start'}</a>
          : <a className="btn" href="#explore">Explore another world</a>}
        <div className="bar" role="img" aria-label={`${doneCount} of ${all.length} stops done`}><i style={{ width: `${(doneCount / all.length) * 100}%` }} /></div>
        <p className="soft">{career.name}: {doneCount} of {all.length} done</p>
      </section>
      {units.map(u => {
        const at = u.lessons.map((_, i) => ({ x: MID + SWAY[(n + i) % SWAY.length], y: i * ROW + 44 }))
        n += u.lessons.length
        const curve = (count: number) => at.slice(0, count).reduce((d, p, i) => i ? `${d}C${at[i - 1].x} ${p.y - ROW / 2} ${p.x} ${p.y - ROW / 2} ${p.x} ${p.y}` : `M${p.x} ${p.y}`, '')
        const reached = u.lessons.filter(l => s.done.has(l.id) || l === next).length
        return (
          <section key={u.id} className="unit">
            <h2>{u.title}</h2><p>{u.about}</p>
            <div className="trail" style={{ height: u.lessons.length * ROW }}>
              <svg width="320" height={u.lessons.length * ROW} aria-hidden="true"><path d={curve(at.length)} /><path className="on" d={curve(reached)} /></svg>
              {u.lessons.map((l, i) => {
                const done = s.done.has(l.id), here = l === next
                const open = done || here || (skipBasics && u.id === 'basics')
                const body = <>
                  <span className="orb"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={done ? 'm5 13 5 5 9-11' : open ? 'M9 6.500v11l9-5.500Z' : 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v8H6Z'} /></svg></span>
                  <b>{l.title}</b><span className="sr">{done ? ', done, tap to practise' : here ? ', next' : open ? ', optional' : ', locked: finish the one before'}</span>
                </>
                const props = { className: `stop ${done ? 'done' : ''} ${here ? 'here' : ''}`, style: { left: at[i].x, top: at[i].y - 44 } }
                return open ? <a key={l.id} {...props} href={'#lesson-' + l.id}>{body}</a> : <div key={l.id} {...props}>{body}</div>
              })}
            </div>
          </section>
        )
      })}
      <details>
        <summary>Path options</summary>
        {skipBasics
          ? <button className="link" onClick={() => setProfile({ skipBasics: false })}>Put the AI basics back</button>
          : <button className="link" onClick={() => setProfile({ skipBasics: true })}>I already know the AI basics, skip them</button>}
        <a href={'#career-' + career.id}>About this career</a>
        <a href="#explore">Change career</a>
      </details>
    </div>
  )
}
