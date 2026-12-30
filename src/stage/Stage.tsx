import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import type { Box, Shot } from './scene.ts'
import { Almo, Portrait } from '../Almo.tsx'
import { wears } from '../worlds.ts'

/*
 * One 3D scene lives behind the whole app. A screen leaves room with <Perch>,
 * and the camera moves so that the people stand exactly there.
 */
let scene: ReturnType<typeof import('./scene.ts').startScene> | null = null
let shot: Shot = { place: 'home', who: 'Priya', mood: 'sleep' }
let perch: HTMLElement | null = null
let box: Box = { x: innerWidth / 2, y: innerHeight * 0.4, h: innerHeight * 0.4 }

let flat = false
const listeners = new Set<() => void>()
const useFlat = () => useSyncExternalStore(l => (listeners.add(l), () => listeners.delete(l)), () => flat)

const place = (): Box => {
  if (perch?.isConnected) { const r = perch.getBoundingClientRect(); if (r.height) box = { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height } }
  return box
}

export function Stage() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let gone = false
    const fall = () => { flat = true; scene = null; listeners.forEach(l => l()) }
    const c = ref.current!
    c.addEventListener('webglcontextlost', fall)
    import('./scene.ts').then(m => { if (!gone) { scene = m.startScene(c, place); scene.set(shot) } }).catch(fall)
    return () => { gone = true; scene?.stop(); scene = null }
  }, [])
  return <canvas ref={ref} className="stage" aria-hidden="true" hidden={useFlat()} />
}

/** Room for the people on stage. Give it a height in CSS. `cutKey` changes when the camera should glide to it. */
export function Perch({ className = '', cutKey = '', ...s }: Shot & { className?: string; cutKey?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const isFlat = useFlat()
  useLayoutEffect(() => { perch = ref.current; scene?.cut() }, [cutKey])
  const key = JSON.stringify(s)
  useLayoutEffect(() => { shot = JSON.parse(key); scene?.set(shot) }, [key])
  return <div ref={ref} className={`perch ${className}`} aria-hidden="true">{isFlat && <><Portrait who={s.who} wear={wears[s.place]} /><Almo mood={s.mood} /></>}</div>
}
