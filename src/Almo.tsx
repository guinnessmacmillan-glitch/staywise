import type { ReactNode } from 'react'
import { faces, type Mood } from './faces.ts'

/** Small gear drawings for the flat Almo: menus, the gear shelf, and devices without 3D. */
const gear: Record<string, ReactNode> = {
  field: <><path d="M42 70a58 52 0 0 1 116 0Z" fill="#ffb21a" /><rect x="28" y="64" width="144" height="12" rx="6" fill="#ffcf6b" /><rect x="90" y="20" width="20" height="44" rx="8" fill="#ffcf6b" /></>,
  creative: <path d="M36 62Q20 22 86 18t84 34q2 14-30 10-60-8-104 0Z" fill="#e4362c" />,
  automation: <><path d="M22 100a78 78 0 0 1 156 0" fill="none" stroke="#2b3040" strokeWidth="12" /><rect x="10" y="84" width="24" height="46" rx="12" fill="#ffb21a" /><rect x="166" y="84" width="24" height="46" rx="12" fill="#ffb21a" /></>,
  quality: <><circle cx="160" cy="176" r="19" fill="#bfe6ff" stroke="#cfd6e4" strokeWidth="7" /><path d="M147 190l-13 14" stroke="#2b3040" strokeWidth="9" strokeLinecap="round" /></>,
  coach: <><path d="M46 68a54 46 0 0 1 108 0Z" fill="#e4362c" /><rect x="92" y="58" width="82" height="13" rx="6.5" fill="#ff6a5e" /></>,
  risk: <path d="M91 156h18l-5 10 9 20-13 12-13-12 9-20Z" fill="#ffb21a" />,
}

export const Almo = ({ mood = 'happy', wears }: { mood?: Mood; wears?: string }) =>
  <svg className="almo" viewBox="0 0 200 216" aria-hidden="true">
    <rect x="58" y="142" width="84" height="66" rx="33" fill="#dfe5f2" />
    <circle cx="100" cy="178" r="13" fill="var(--line)" />
    <rect x="22" y="44" width="156" height="108" rx="54" fill="#f4f6fb" />
    <rect x="38" y="58" width="124" height="80" rx="40" fill="#0b0d17" />
    <g transform="translate(44 66) scale(.56 .62)" stroke="#eafaff" fill="#eafaff" strokeLinecap="round" strokeLinejoin="round">
      {faces[mood].map((m, i) => <path key={i} d={m.d} {...(m.fill ? { stroke: 'none' } : { fill: 'none', strokeWidth: (m.w ?? 6) * 1.4 })} />)}
    </g>
    {wears && gear[wears]}
  </svg>

export const Says = ({ children, live }: { children: ReactNode; live?: boolean }) =>
  <div className="says" aria-live={live ? 'polite' : undefined}><span className="sr">Almo says: </span>{children}</div>

/** Text that arrives word by word, like a film caption. Screen readers get it whole. */
export const Reveal = ({ text }: { text: string }) =>
  <><span className="sr">{text}</span><span aria-hidden="true" className="reveal">{text.split(' ').map((w, i) => <span key={i} style={{ animationDelay: `${0.25 + i * 0.045}s` }}>{w} </span>)}</span></>
