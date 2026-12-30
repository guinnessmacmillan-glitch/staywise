import type { ReactNode } from 'react'
import { faces, type Mood } from './faces.ts'

const Face = ({ mood, ink }: { mood: Mood; ink: string }) => <g stroke={ink} fill={ink} strokeLinecap="round" strokeLinejoin="round">
  {faces[mood].map((m, i) => <path key={i} d={m.d} {...(m.fill ? { stroke: 'none' } : { fill: 'none', strokeWidth: (m.w ?? 6) * 1.4 })} />)}
</g>

/** Flat Almo, for devices without 3D. */
export const Almo = ({ mood = 'happy' }: { mood?: Mood }) =>
  <svg className="almo" viewBox="0 0 200 216" aria-hidden="true">
    <rect x="58" y="142" width="84" height="66" rx="33" fill="#e4dfd6" /><rect x="22" y="44" width="156" height="108" rx="54" fill="#f7f4ee" /><rect x="38" y="58" width="124" height="80" rx="40" fill="#23211f" />
    <g transform="translate(44 66) scale(.56 .62)"><Face mood={mood} ink="#fffdf8" /></g>
  </svg>

const pictures = import.meta.glob<string>('./faces/*.webp', { eager: true, query: '?url', import: 'default' })
/** Someone from the examples, head and shoulders. The pictures are renders of the same 3D people. */
export const Portrait = ({ who }: { who: string }) =>
  <img className="portrait" src={pictures[`./faces/${who.normalize('NFD').replace(/[^A-Za-z]/g, '')}.webp`]} alt="" />

export const Says = ({ children, live }: { children: ReactNode; live?: boolean }) =>
  <div className="says" aria-live={live ? 'polite' : undefined}><span className="sr">Almo says: </span>{children}</div>

/** Text that arrives word by word, like a film caption. Screen readers get it whole. */
export const Reveal = ({ text }: { text: string }) =>
  <><span className="sr">{text}</span><span aria-hidden="true" className="reveal">{text.split(' ').map((w, i) => <span key={i} style={{ animationDelay: `${0.15 + i * 0.04}s` }}>{w} </span>)}</span></>
