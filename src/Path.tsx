import { nextLesson, pathFor, type stats } from '../shared/progress.ts'
import { rank } from '../shared/almo.ts'
import type { Career, Lesson, Unit } from '../shared/types.ts'
import { setProfile, useStore } from './store.ts'
import { Almo, Says, type Mood } from './Almo.tsx'

type Row = { kind: 'sign'; unit: Unit } | { kind: 'stop'; lesson: Lesson; unit: Unit; x: number }
const SIGN = 112, STOP = 96, LEFT = 44, SHIFT = 56

function greeting(s: ReturnType<typeof stats>, finished: boolean): [Mood, string] {
  if (finished) return ['proud', 'End of the line. You taught me everything on it.']
  if (!s.done.size) return ['sure', 'Ready when you are. I already know all of this.']
  if (s.todayXp) return ['proud', 'Good work today. One more? I still have opinions.']
  if (s.streak) return ['worried', `Your ${s.streak} day streak needs one lesson today. I counted twice.`]
  return ['happy', 'You came back! I have been guessing things unsupervised.']
}

export function Path({ career, s }: { career: Career; s: ReturnType<typeof stats> }) {
  const { skipBasics } = useStore().progress.profile
  const units = pathFor(career)
  const next = nextLesson(career, s.done, skipBasics)
  const rows = units.flatMap((unit): Row[] => [
    { kind: 'sign', unit },
    ...unit.lessons.map((lesson, i): Row => ({ kind: 'stop', lesson, unit, x: i % 2 ? LEFT + SHIFT : LEFT })),
  ])

  // The line changes column on 45-degree bends.
  let y = 0
  let d = ''
  let travelled = ''
  let px = LEFT
  for (const r of rows) {
    if (r.kind === 'sign') { y += SIGN; continue }
    const cy = y + STOP / 2
    const dx = Math.abs(r.x - px)
    const mid = cy - STOP / 2 - dx / 2
    d += d ? `V${mid}L${r.x} ${mid + dx}V${cy}` : `M${r.x} ${cy}`
    if (s.done.has(r.lesson.id) || r.lesson === next) travelled = d
    px = r.x
    y += STOP
  }
  const all = units.flatMap(u => u.lessons)
  const doneCount = all.filter(l => s.done.has(l.id)).length
  const level = rank(s.done.size).level
  const [mood, hello] = greeting(s, !next)

  return <>
    <section className="now band">
      <Almo mood={mood} wears={career.id} level={level} />
      <div>
        <Says>{hello}</Says>
        <h1>{next ? next.title : career.name}</h1>
        {next
          ? <a className="btn ink" href={'#lesson-' + next.id}>{s.done.size ? 'Continue' : 'Start'}</a>
          : <a className="btn ink" href="#explore">Explore another career</a>}
      </div>
    </section>
    <div className="path-page">
      <div className="bar" role="img" aria-label={`${doneCount} of ${all.length} stops done`}><i style={{ width: `${(doneCount / all.length) * 100}%` }} /></div>
      <p className="today">{career.name}: {doneCount} of {all.length} stops done</p>
      <div className="track">
        <svg width="140" height={y} aria-hidden="true">
          <path d={d} className="rail" /><path d={travelled} className="rail on" />
        </svg>
        {rows.map(r => {
          if (r.kind === 'sign') return <div key={r.unit.id} className="sign" style={{ height: SIGN }}><h2>{r.unit.title}</h2><p>{r.unit.about}</p></div>
          const done = s.done.has(r.lesson.id)
          const here = r.lesson === next
          const open = done || here || (skipBasics && r.unit.id === 'basics')
          const body = <>
            {here ? <span className="rider"><Almo wears={career.id} level={level} /></span>
              : <span className="dot">{done && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 13 5 5 9-11" /></svg>}</span>}
            <span className="name"><b>{r.lesson.title}</b>{done ? 'Done, tap to practise' : here ? 'Almo is waiting here' : open ? 'Optional' : 'Finish the stop before'}</span>
          </>
          const props = { className: `stop${done ? ' done' : ''}${here ? ' here' : ''}`, style: { height: STOP, paddingLeft: r.x - (here ? 40 : 22) } }
          return open ? <a key={r.lesson.id} {...props} href={'#lesson-' + r.lesson.id}>{body}</a> : <div key={r.lesson.id} {...props}>{body}</div>
        })}
      </div>
      <details>
        <summary>Path options</summary>
        {skipBasics
          ? <button className="link" onClick={() => setProfile({ skipBasics: false })}>Put the AI basics back</button>
          : <button className="link" onClick={() => setProfile({ skipBasics: true })}>I already know the AI basics, skip them</button>}
        <a href={'#career-' + career.id}>About this career</a>
        <a href="#explore">Change career</a>
      </details>
    </div>
  </>
}
