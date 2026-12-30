import { nextLesson, pathFor, type stats } from '../shared/progress.ts'
import type { Career, Lesson, Unit } from '../shared/types.ts'
import { setProfile, useStore } from './store.ts'

type Row = { kind: 'sign'; unit: Unit; n: number } | { kind: 'stop'; lesson: Lesson; unit: Unit; x: number }
const SIGN = 128, STOP = 96, LEFT = 34, SHIFT = 56

export function Path({ career, s }: { career: Career; s: ReturnType<typeof stats> }) {
  const { skipBasics } = useStore().progress.profile
  const units = pathFor(career)
  const next = nextLesson(career, s.done, skipBasics)
  const rows: Row[] = units.flatMap((unit, n): Row[] => [
    { kind: 'sign', unit, n },
    ...unit.lessons.map((lesson, i): Row => ({ kind: 'stop', lesson, unit, x: i % 2 ? LEFT + SHIFT : LEFT })),
  ])

  // The line runs behind the unit signs, changing column on 45-degree bends.
  let y = 0
  let d = ''
  let travelled = ''
  let prev = { x: LEFT, y: 0 }
  for (const r of rows) {
    if (r.kind === 'sign') { y += SIGN; continue }
    const cy = y + STOP / 2
    const dx = Math.abs(r.x - prev.x)
    const mid = cy - STOP / 2 - dx / 2
    d += d ? `V${mid}L${r.x} ${mid + dx}V${cy}` : `M${r.x} ${cy}`
    if (s.done.has(r.lesson.id) || r.lesson === next) travelled = d
    prev = { x: r.x, y: cy }
    y += STOP
  }
  const allDone = units.flatMap(u => u.lessons).filter(l => s.done.has(l.id)).length
  const total = units.flatMap(u => u.lessons).length
  const basicsLeft = !skipBasics && next?.id === 'basics-1'

  return (
    <div className="path-page band">
      <aside>
        <h1>{career.name}</h1>
        <div className="bar" role="img" aria-label={`${allDone} of ${total} stops done`}><i style={{ width: `${(allDone / total) * 100}%` }} /></div>
        <p>{allDone} of {total} stops done</p>
        {next
          ? <a className="btn line" href={'#lesson-' + next.id}>{s.done.size ? 'Continue' : 'Start'}: {next.title}</a>
          : <p><b>You reached the end of the line.</b> Replay any stop to keep your streak, or explore another career.</p>}
        <p className="today">{s.todayXp ? `${s.todayXp} XP today. Your streak is safe.` : s.streak ? 'Finish one lesson today to keep your streak.' : 'Finish one lesson to start a streak.'}</p>
        {basicsLeft && <button className="link" onClick={() => setProfile({ skipBasics: true })}>I already know the AI basics, skip them</button>}
        {skipBasics && <button className="link" onClick={() => setProfile({ skipBasics: false })}>Put the AI basics back</button>}
        <a href={'#career-' + career.id}>About this career</a>
      </aside>
      <div className="track">
        <svg width="140" height={y} aria-hidden="true">
          <path d={d} className="rail" /><path d={travelled} className="rail on" />
        </svg>
        {rows.map(r => {
          if (r.kind === 'sign') return <div key={r.unit.id} className="sign" style={{ height: SIGN }}><div><h2>{r.unit.title}</h2><p>{r.unit.about}</p></div></div>
          const done = s.done.has(r.lesson.id)
          const here = r.lesson === next
          const open = done || here || (skipBasics && r.unit.id === 'basics')
          const body = <>
            <span className="dot">{done && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 13 5 5 9-11" /></svg>}</span>
            <span className="name"><b>{r.lesson.title}</b>{done ? 'Done, tap to practise' : here ? 'You are here' : open ? 'Optional' : 'Finish the stop before'}</span>
          </>
          const props = { className: `stop${done ? ' done' : ''}${here ? ' here' : ''}`, style: { height: STOP, paddingLeft: r.x - 20 } }
          return open ? <a key={r.lesson.id} {...props} href={'#lesson-' + r.lesson.id}>{body}</a> : <div key={r.lesson.id} {...props}>{body}</div>
        })}
      </div>
    </div>
  )
}
