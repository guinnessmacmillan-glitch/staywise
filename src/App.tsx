import { useEffect, useState, type CSSProperties } from 'react'
import { careerById, lessons, localDay, stats } from '../shared/progress.ts'
import type { Career } from '../shared/types.ts'
import { useStore } from './store.ts'
import { Explore, CareerPage } from './Explore.tsx'
import { Path } from './Path.tsx'
import { LessonPage } from './Lesson.tsx'
import { Me } from './Me.tsx'

export const lineStyle = (c?: Career) => ({ '--line': c?.color ?? '#0a5cff', '--on-line': c?.ink ?? '#ffffff' }) as CSSProperties

const readHash = () => location.hash.slice(1)

export function App() {
  const { progress } = useStore()
  const career = careerById(progress.profile.careerId)
  const [hash, setHash] = useState(readHash)
  useEffect(() => {
    const on = () => { setHash(readHash()); scrollTo(0, 0) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])

  const s = stats(progress.attempts, localDay())
  const lesson = hash.startsWith('lesson-') ? lessons.get(hash.slice(7)) : undefined
  if (lesson) return <LessonPage key={lesson.id} lesson={lesson} />

  const viewed = hash.startsWith('career-') ? careerById(hash.slice(7)) : undefined
  const tab = viewed ? 'explore' : hash === 'me' || hash === 'explore' ? hash : career ? 'path' : 'explore'
  const tabs = [['path', 'My path'], ['explore', 'Explore'], ['me', 'Me']]

  return (
    <div style={lineStyle(career)}>
      <header className="top">
        <a className="logo" href="#explore">Staywise</a>
        <nav aria-label="Main">
          {tabs.filter(([id]) => id !== 'path' || career).map(([id, label]) =>
            <a key={id} href={'#' + id} aria-current={tab === id ? 'page' : undefined}>{label}</a>)}
        </nav>
        <p className="score"><b>{s.streak}</b> day streak <b>{s.xp}</b> XP</p>
      </header>
      <main>
        {viewed ? <CareerPage key={viewed.id} career={viewed} s={s} />
          : tab === 'me' ? <Me s={s} career={career} />
          : tab === 'path' && career ? <Path career={career} s={s} />
          : <Explore current={career} s={s} />}
      </main>
    </div>
  )
}
