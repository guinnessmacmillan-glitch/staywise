export type Mood = 'happy' | 'listen' | 'sure' | 'oops' | 'proud' | 'worried' | 'sleep'

/** Almo's faces as light on a dark visor, in a 200x100 box. Shared by the 3D and flat versions. */
export interface Mark { d: string; fill?: boolean; eye?: boolean; w?: number }
const pill = (x: number, y: number, rx: number, ry: number) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`
const eyes = (y: number, rx: number, ry: number, dx = 0): Mark => ({ d: pill(62 + dx, y, rx, ry) + pill(138 + dx, y, rx, ry), fill: true, eye: true })

export const faces: Record<Mood, Mark[]> = {
  happy: [eyes(44, 11, 17), { d: 'M86 70q14 12 28 0', w: 6 }],
  listen: [eyes(38, 13, 18, 4), { d: pill(102, 74, 5, 6), fill: true }],
  sure: [{ d: 'M48 40h28a14 15 0 0 1-28 0ZM124 40h28a14 15 0 0 1-28 0Z', fill: true, eye: true }, { d: 'M48 24q14-8 28-2M124 18q14-6 28 4', w: 5 }, { d: 'M82 68q20 14 38-3', w: 6 }],
  oops: [{ d: pill(62, 42, 17, 17) + pill(138, 42, 17, 17), w: 5, eye: true }, { d: pill(62, 44, 5, 5) + pill(138, 44, 5, 5), fill: true, eye: true }, { d: 'M78 78q7-9 15 0t15 0 15 0', w: 5 }],
  proud: [{ d: 'M46 50q16-24 32 0M122 50q16-24 32 0', w: 8, eye: true }, { d: 'M82 64h36a18 19 0 0 1-36 0Z', fill: true }],
  worried: [eyes(46, 10, 14, -3), { d: 'M46 28l26-9M154 28l-26-9', w: 5 }, { d: 'M86 78q14-11 28 0', w: 6 }],
  sleep: [{ d: 'M46 44q16 12 32 0M122 44q16 12 32 0', w: 6, eye: true }, { d: pill(100, 74, 5, 4), fill: true }],
}
