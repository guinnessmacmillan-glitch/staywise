import type { ReactNode } from 'react'
import { faces, type Mood } from './faces.ts'
import { looks, YELLOW, type Wear } from './worlds.ts'

const Face = ({ mood, ink }: { mood: Mood; ink: string }) => <g stroke={ink} fill={ink} strokeLinecap="round" strokeLinejoin="round">
  {faces[mood].map((m, i) => <path key={i} d={m.d} {...(m.fill ? { stroke: 'none' } : { fill: 'none', strokeWidth: (m.w ?? 6) * 1.4 })} />)}
</g>

/** Flat Almo, for devices without 3D. */
export const Almo = ({ mood = 'happy' }: { mood?: Mood }) =>
  <svg className="almo" viewBox="0 0 200 216" aria-hidden="true">
    <rect x="58" y="142" width="84" height="66" rx="33" fill="#e4dfd6" /><rect x="22" y="44" width="156" height="108" rx="54" fill="#f7f4ee" /><rect x="38" y="58" width="124" height="80" rx="40" fill="#23211f" />
    <g transform="translate(44 66) scale(.56 .62)"><Face mood={mood} ink="#fffdf8" /></g>
  </svg>

/** Someone from the examples, head and shoulders. */
export function Portrait({ who, wear, mood = 'happy' }: { who: string; wear?: Wear; mood?: Mood }) {
  const p = looks[who]
  return <svg className="portrait" viewBox="0 0 100 100" aria-hidden="true">
    {(p.hair === 'long' || p.hair === 'bob') && <rect x="21" y="20" width="58" height={p.hair === 'long' ? 66 : 48} rx="27" fill={p.tint} />}
    {p.hair === 'hijab' && <rect x="20" y="13" width="60" height="72" rx="30" fill="#d8cfc1" />}
    <path d="M12 104c0-20 16-29 38-29s38 9 38 29Z" fill={p.top} />
    <rect x="42" y="62" width="16" height="18" rx="8" fill={p.skin} />
    {p.hair === 'bun' && <circle cx="50" cy="13" r="10" fill={p.tint} />}
    {p.hair === 'curly' && [[28, 32], [32, 22], [42, 15], [54, 14], [65, 20], [72, 31]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="11" fill={p.tint} />)}
    {p.hair === 'none' && <rect x="23" y="38" width="54" height="16" rx="8" fill={p.tint} />}
    <rect x="26" y="19" width="48" height="53" rx="24" fill={p.skin} />
    {p.beard && <path d="M27 52c4 7 12 9 23 9s19-2 23-9c0 14-10 22-23 22S27 66 27 52Z" fill={p.tint} />}
    {!['none', 'hijab'].includes(p.hair) && <path d="M25 42c-2-18 10-27 25-27s27 9 25 27c-5-9-13-13-25-13s-20 4-25 13Z" fill={p.tint} />}
    <g transform="translate(22 35) scale(.28)"><Face mood={mood} ink="#2a211c" /></g>
    {p.glasses && <g fill="none" stroke="#35322e" strokeWidth="2"><circle cx="39.5" cy="47" r="8" /><circle cx="60.500" cy="47" r="8" /></g>}
    {wear === 'hardhat' && <path d="M20 34h6a24 23 0 0 1 48 0h6v6H20Z" fill={YELLOW} />}
    {wear === 'cap' && <path d="M25 36a25 24 0 0 1 50 0h11v5H25Z" fill={YELLOW} />}
    {wear === 'beret' && <path d="M22 30c0-13 14-19 30-19s29 7 28 16c-1 6-12 5-28 5s-30 5-30-2Z" fill={YELLOW} />}
    {wear === 'scarf' && <rect x="31" y="69" width="38" height="14" rx="7" fill={YELLOW} />}
  </svg>
}

export const Says = ({ children, live }: { children: ReactNode; live?: boolean }) =>
  <div className="says" aria-live={live ? 'polite' : undefined}><span className="sr">Almo says: </span>{children}</div>

/** Text that arrives word by word, like a film caption. Screen readers get it whole. */
export const Reveal = ({ text }: { text: string }) =>
  <><span className="sr">{text}</span><span aria-hidden="true" className="reveal">{text.split(' ').map((w, i) => <span key={i} style={{ animationDelay: `${0.15 + i * 0.04}s` }}>{w} </span>)}</span></>
