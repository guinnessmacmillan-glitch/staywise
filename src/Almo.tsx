import type { ReactNode } from 'react'

export type Mood = 'happy' | 'listen' | 'sure' | 'oops' | 'proud' | 'worried'

const K = '#14110f'
/** Arms, legs and antenna sit straight on the page, so they lighten in dark mode. */
const LIMB = 'var(--limb)'
const line = { fill: 'none', stroke: K, strokeWidth: 8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const dots = (dx = 0, dy = 0) => <g className="eyes">{[74, 126].map(x => <g key={x}><circle cx={x} cy="96" r="13" fill={K} /><circle cx={x + 4 + dx} cy={91 + dy} r="4.5" fill="#fff" /></g>)}</g>

const faces: Record<Mood, ReactNode> = {
  happy: <>{dots()}<path {...line} d="M84 121q16 14 32 0" /></>,
  listen: <>{dots(-2, -4)}<circle cx="100" cy="125" r="7" fill={K} /><path {...line} strokeWidth="6" d="M112 74q12-8 26-2" /></>,
  sure: <><path d="M61 92h26a13 13 0 0 1-26 0Z" fill={K} /><path d="M113 92h26a13 13 0 0 1-26 0Z" fill={K} /><path {...line} strokeWidth="6" d="M60 76q13-10 27-5M113 71q14-5 27 5" /><path {...line} d="M82 118q20 16 38-2" /></>,
  oops: <>{[72, 128].map(x => <g key={x}><circle cx={x} cy="94" r="16" fill="#fff" stroke={K} strokeWidth="6" /><circle cx={x} cy="96" r="5" fill={K} /></g>)}<path {...line} strokeWidth="7" d="M80 128q7-9 14 0t14 0 14 0" /><path d="M160 58q-12 16 0 20 12-4 0-20Z" fill="#4db5ff" stroke={K} strokeWidth="4" /></>,
  proud: <><path {...line} d="M61 100q13-18 26 0M113 100q13-18 26 0" /><path d="M80 114h40a20 20 0 0 1-40 0Z" fill={K} /><path d="M90 128a14 9 0 0 1 20 0 20 20 0 0 1-20 0Z" fill="#ff6f59" /></>,
  worried: <>{dots(-4, 0)}<path {...line} strokeWidth="6" d="M60 80l24-9M140 80l-24-9" /><path {...line} d="M86 128q14-12 28 0" /></>,
}

const arms: Record<Mood, string> = {
  happy: 'M66 172Q42 176 40 194M134 172Q158 176 160 194',
  listen: 'M66 172Q42 176 40 194M134 172Q158 176 160 194',
  sure: 'M66 172Q42 176 40 194M134 172Q164 176 172 158',
  oops: 'M66 172Q34 172 30 152M134 172Q166 172 170 152',
  proud: 'M66 170Q28 164 16 134M134 170Q172 164 184 134',
  worried: 'M66 174Q56 194 86 190M134 174Q144 194 114 190',
}

const hats: Record<string, ReactNode> = {
  field: <g stroke={K} strokeWidth="8" strokeLinejoin="round"><path d="M46 62Q50 12 100 12t54 50Z" fill="#ffb400" /><path d="M88 14v28h24V14" fill="#ffd566" /><path d="M32 62h136" strokeLinecap="round" strokeWidth="13" /></g>,
  creative: <g stroke={K} strokeWidth="8" strokeLinejoin="round"><path d="M42 56Q22 26 70 18t90 14q18 14-6 28Q96 46 42 56Z" fill="#d8201a" /><path d="M108 16l5-12" strokeLinecap="round" /></g>,
}
const extras: Record<string, ReactNode> = {
  automation: <g stroke={K} strokeWidth="8"><path d="M26 94C26 14 174 14 174 94" fill="none" strokeWidth="11" /><rect x="12" y="78" width="26" height="44" rx="12" fill="#ffb400" /><rect x="162" y="78" width="26" height="44" rx="12" fill="#ffb400" /></g>,
  quality: <g stroke={K}><path d="M172 176v28" strokeWidth="11" strokeLinecap="round" /><circle cx="172" cy="156" r="20" fill="#bfe6ff" strokeWidth="8" /></g>,
  coach: <g stroke={K} strokeWidth="5"><path d="M76 152l24 24 24-24" fill="none" /><path d="M88 174h32v9h-9a12 12 0 1 1-23-3Z" fill="#fff" /></g>,
  risk: <path d="M92 152h16l-4 10 8 24-12 12-12-12 8-24Z" fill="#ffb400" stroke={K} strokeWidth="5" strokeLinejoin="round" />,
}

/** Almo. Decorative for screen readers: what it says is always real text beside it. */
export function Almo({ mood = 'happy', wears, level = 0, move, size }: { mood?: Mood; wears?: string; level?: number; move?: 'hop' | 'shake'; size?: number }) {
  const hat = wears && hats[wears]
  return (
    <svg className={`almo ${move ?? ''}`} viewBox="0 0 200 226" aria-hidden="true" style={size ? { width: size } : undefined}>
      <path d="M80 200v14M120 200v14" stroke={LIMB} strokeWidth="12" />
      <path d="M64 218h28M108 218h28" stroke={LIMB} strokeWidth="14" strokeLinecap="round" />
      <path d={arms[mood]} {...line} stroke={LIMB} strokeWidth="13" />
      <rect x="62" y="140" width="76" height="66" rx="24" fill="var(--almo, var(--line))" stroke={K} strokeWidth="9" />
      {!(wears === 'coach' || wears === 'risk') && [0, 1, 2].map(i => <circle key={i} cx={82 + i * 18} cy="180" r="6" fill={i < level ? '#ffe45c' : '#14110f'} stroke={K} strokeWidth="3" />)}
      {!hat && <><path d={mood === 'oops' ? 'M100 50q0-20 22-22' : 'M100 50V26'} {...line} stroke={LIMB} /><circle cx={mood === 'oops' ? 126 : 100} cy={mood === 'oops' ? 28 : 20} r="10" fill="#ffb400" stroke={K} strokeWidth="6" /></>}
      <rect x="30" y="50" width="140" height="98" rx="49" fill="#fff" stroke={K} strokeWidth="12" />
      <circle cx="54" cy="118" r="8" fill="#ffc2b8" /><circle cx="146" cy="118" r="8" fill="#ffc2b8" />
      {faces[mood]}
      {hat || (wears && extras[wears])}
    </svg>
  )
}

export const Says = ({ children, live }: { children: ReactNode; live?: boolean }) =>
  <div className="says" aria-live={live ? 'polite' : undefined}><span className="sr">Almo says: </span>{children}</div>
