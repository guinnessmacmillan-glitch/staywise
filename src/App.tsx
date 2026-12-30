import { useEffect, useState, type CSSProperties } from 'react'
import { careerById, lessons, localDay, stats } from '../shared/progress.ts'
import { useStore } from './store.ts'
import { worlds } from './worlds.ts'
import { Stage } from './stage/Stage.tsx'
import { Welcome, Worlds, CareerPage } from './Explore.tsx'
import { Path } from './Path.tsx'
import { LessonPage } from './Lesson.tsx'
import { Me } from './Me.tsx'

/** Colours a screen with the light of its world. */
export const light = (id = 'home') => ({ '--line': worlds[id].a, '--rim': worlds[id].b, '--deep': worlds[id].top }) as CSSProperties

const readHash = () => location.hash.slice(1)
const icons: Record<string, string> = {
  path: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21Zm0-9a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z',
  worlds: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3.500 12h17M12 3c3 3 3.600 6 3.600 9s-.6 6-3.600 9c-3-3-3.600-6-3.600-9s.6-6 3.600-9Z',
  me: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.500 8c.8-3.600 3.800-5.500 7.500-5.500s6.700 1.900 7.500 5.500',
}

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
  const viewed = hash.startsWith('career-') ? careerById(hash.slice(7)) : undefined
  const fresh = !career && !s.done.size
  const view = lesson ? 'lesson' : viewed ? 'career' : hash === 'me' || hash === 'explore' ? hash : career ? 'path' : fresh ? 'welcome' : 'explore'
  const tab = view === 'career' ? 'explore' : view
  const world = viewed?.id ?? (view === 'path' || view === 'me' ? career?.id : undefined)
  const tabs = [['path', 'My path', 'path'], ['explore', 'Worlds', 'worlds'], ['me', 'Me', 'me']]

  return <>
    <Stage />
    {lesson ? <LessonPage key={lesson.id} lesson={lesson} /> : view === 'welcome' ? <Welcome /> :
      <div className="app" style={light(world)}>
        <header className="top">
          <a className="logo" href="#explore">Staywise</a>
          <p className="score"><b>{s.streak}</b> day streak <b>{s.xp}</b> XP</p>
        </header>
        <main key={view + (viewed?.id ?? '')} className="enter">
          {viewed ? <CareerPage career={viewed} s={s} />
            : view === 'me' ? <Me s={s} career={career} />
            : view === 'path' && career ? <Path career={career} s={s} />
            : <Worlds current={career} s={s} />}
        </main>
        <nav className="tabs" aria-label="Main">
          {tabs.filter(([id]) => id !== 'path' || career).map(([id, label, icon]) =>
            <a key={id} href={'#' + id} aria-current={tab === id ? 'page' : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[icon]} /></svg>{label}</a>)}
        </nav>
      </div>}
  </>
}
