import { useEffect, useState } from 'react'
import { careerById, lessons, localDay, pathById, stats } from '../shared/progress.ts'
import { useStore } from './store.ts'
import { Stage } from './stage/Stage.tsx'
import { Jobs, JobPage, Welcome } from './Explore.tsx'
import { Course, PathPage } from './Path.tsx'
import { LessonPage } from './Lesson.tsx'
import { Me } from './Me.tsx'

const readHash = () => location.hash.slice(1)
const icons: Record<string, string> = {
  course: 'M4 20h5v-5h5v-5h6V4',
  jobs: 'M4 8h16v11H4ZM9 8V5h6v3M4 13h16',
  me: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.500 8c.8-3.600 3.800-5.500 7.500-5.500s6.700 1.900 7.500 5.500',
}

export function App() {
  const { progress } = useStore()
  const [hash, setHash] = useState(readHash)
  useEffect(() => {
    const on = () => { setHash(readHash()); scrollTo(0, 0) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])

  const s = stats(progress.attempts, localDay())
  const lesson = hash.startsWith('lesson-') ? lessons.get(hash.slice(7)) : undefined
  const job = hash.startsWith('career-') ? careerById(hash.slice(7)) : undefined
  const path = hash.startsWith('path-') ? pathById(hash.slice(5)) : undefined
  const view = lesson ? 'lesson' : job ? 'job' : path ? 'path' : hash === 'me' || hash === 'jobs' || hash === 'course' ? hash : s.done.size ? 'course' : 'welcome'
  const tab = view === 'job' ? 'jobs' : view === 'path' ? 'course' : view

  return <>
    <Stage />
    {lesson ? <LessonPage key={lesson.id} lesson={lesson} /> : view === 'welcome' ? <Welcome /> :
      <div className="app">
        <header className="top">
          <a className="logo" href="#course">Staywise</a>
          <p className="score"><b>{s.streak}</b> day streak <b>{s.xp}</b> XP</p>
        </header>
        <main key={hash} className="enter">
          {job ? <JobPage career={job} s={s} /> : path ? <PathPage path={path} s={s} />
            : view === 'me' ? <Me s={s} /> : view === 'jobs' ? <Jobs s={s} /> : <Course s={s} />}
        </main>
        <nav className="tabs" aria-label="Main">
          {[['course', 'Course'], ['jobs', 'Jobs'], ['me', 'Me']].map(([id, label]) =>
            <a key={id} href={'#' + id} aria-current={tab === id ? 'page' : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[id]} /></svg>{label}</a>)}
        </nav>
      </div>}
  </>
}
