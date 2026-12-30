import * as T from 'three'
import type { Mood } from '../faces.ts'
import { YELLOW, type Look, type Wear } from '../worlds.ts'
import { add, bake, ball, block, clay, pill, rod, type V } from './build.ts'

/*
 * People are built the way a puppet maker would: a skeleton of joints first (hips, knees, spine,
 * shoulders, elbows, neck), then a body, clothes, hair and a face hung on it.
 * Everything inside `skull` is measured in heads: the head is a ball of radius 1.
 */
export interface Person {
  root: T.Group; hips: T.Group; spine: T.Group; chest: T.Group; head: T.Group
  arms: T.Group[]; elbows: T.Group[]; hands: T.Group[]; legs: T.Group[]; knees: T.Group[]; feet: T.Group[]
  /** `open` is the eyelids, `x` and `y` where the eyes point, `say` how open the mouth is while talking. */
  face: (mood: Mood, open: number, x: number, y: number, say: number) => void
}
/** Hip to knee, and knee to ankle. */
export const SHIN = 0.4
const PI = Math.PI

let weave: T.Texture | null = null
/** A knitted surface for clothes. */
function knit() {
  if (weave) return weave
  const c = document.createElement('canvas'); c.width = c.height = 64
  const x = c.getContext('2d')!; x.fillStyle = '#777'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#bbb'; x.lineWidth = 5; x.lineCap = 'round'
  for (let i = 0; i < 4; i++) for (let j = -1; j < 5; j++) { x.beginPath(); x.moveTo(i * 16 + 2, j * 16); x.lineTo(i * 16 + 8, j * 16 + 11); x.lineTo(i * 16 + 14, j * 16); x.stroke() }
  weave = new T.CanvasTexture(c); weave.wrapS = weave.wrapT = T.RepeatWrapping; weave.repeat.set(9, 9)
  return weave
}
const wool = (color: string) => clay(color, { bumpMap: knit(), bumpScale: 2.2, roughness: 0.95 })
const shade = (c: string, by: number) => '#' + new T.Color(c).offsetHSL(0, 0, by).getHexString()
const vec = (list: number[][]) => list.map(p => new T.Vector3(...(p as V)))
const smooth = (list: number[][], n = 36) => new T.SplineCurve(list.map(([x, y]) => new T.Vector2(x, y))).getPoints(n).map(p => (p.x = Math.max(p.x, 0), p))
/** A tapered lock of hair along a path. */
function lock(path: number[][], r: number, flat = 0.6) {
  const curve = new T.CatmullRomCurve3(vec(path)), n = 14, g = new T.TubeGeometry(curve, n, r, 9, false), p = g.attributes.position, c = new T.Vector3(), v = new T.Vector3()
  for (let i = 0; i <= n; i++) {
    curve.getPointAt(i / n, c)
    const k = Math.sin(Math.min(1, 0.28 + (i / n) * 0.5) * PI) ** 0.8 * (i === n ? 0.05 : 1) * (1 - (i / n) ** 4 * 0.8), out = c.clone().normalize()
    for (let j = 0; j <= 9; j++) { const at = i * 10 + j; v.fromBufferAttribute(p, at).sub(c).multiplyScalar(k); v.addScaledVector(out, -v.dot(out) * (1 - flat)); p.setXYZ(at, c.x + v.x, c.y + v.y, c.z + v.z) }
  }
  g.computeVertexNormals()
  return g
}
/** A cap of hair with combed grooves. `from` is where the grooves meet, `edge` how far down it comes. */
function comb(r: number, edge: number, grooves = 34, depth = 0.022) {
  const g = new T.SphereGeometry(r, 160, 44, 0, PI * 2, 0, PI * edge), p = g.attributes.position, v = new T.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const a = Math.atan2(v.z, v.x), down = Math.acos(Math.min(1, v.y / r)) / PI
    v.multiplyScalar(1 + Math.sin(a * grooves + Math.sin(down * 9 + a * 3) * 1.6) * depth * Math.min(1, down * 5) * (1 / r) - Math.max(0, down - edge + 0.05) * 0.9)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

const HEAD: V = [0.93, 1, 0.94]
/** Turns a ball into a head: fuller cheeks, a soft chin, a flatter back. `extra` lifts a surface off the skin. */
function headShape(g: T.BufferGeometry, extra: (x: number, y: number, z: number) => number = () => 0) {
  const p = g.attributes.position, v = new T.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize()
    const low = Math.max(0, -v.y), up = 1 + extra(v.x, v.y, v.z)
    p.setXYZ(i, v.x * (0.93 + low * 0.1 - low ** 3 * 0.12) * up, (v.y * (1 + low * 0.1) + 0.03) * up, (v.z * 0.94 + low * (1 - low) * 0.34 * Math.max(0, v.z)) * up)
  }
  g.computeVertexNormals()
  return g
}

function buildFace(skull: T.Group, look: Look, flesh: T.Material, hair: T.Material) {
  // Eyes: a real ball with an iris, and lids that close over it.
  const white = new T.MeshStandardMaterial({ color: '#fffdf8', roughness: 0.25 }), iris = new T.MeshStandardMaterial({ color: '#4a3222', roughness: 0.3 }), black = new T.MeshStandardMaterial({ color: '#14100d', roughness: 0.2 }), shine = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })
  const lash = clay('#2a1e18'), R = 0.205
  const eyes = [-1, 1].map(s => {
    const socket = new T.Group(); socket.position.set(s * 0.335, 0.02, 0.735); socket.rotation.y = s * 0.16; skull.add(socket)
    add(socket, ball(R), white)
    const gaze = new T.Group(); socket.add(gaze)
    add(gaze, ball(0.135), iris, [0, 0, R * 0.8], [0, 0, 0], [1, 1, 0.38]); add(gaze, ball(0.082), black, [0, 0, R * 0.99], [0, 0, 0], [1, 1, 0.26])
    add(socket, ball(0.03), shine, [-0.055, 0.065, R * 1.13], [0, 0, 0], [1, 1, 0.4]).castShadow = false
    const lid = (sign: number) => { const l = new T.Group(); socket.add(l); add(l, new T.SphereGeometry(R * 1.07, 32, 16, 0, PI * 2, 0, PI / 2), flesh, [0, 0, 0], [sign > 0 ? 0 : PI, 0, 0]); if (sign > 0) add(l, new T.TorusGeometry(R * 1.07, 0.017, 8, 40, PI), lash, [0, 0, 0], [PI / 2, 0, 0]); return l }
    const top = lid(1), low = lid(-1)
    const brow = new T.Group(); brow.position.set(s * 0.35, 0.36, 0.83); brow.rotation.y = s * 0.34; skull.add(brow)
    add(brow, pill(0.036, 0.23), look2(hair, look), [0, 0, 0], [0, 0, PI / 2], [1, 1, 0.7])
    return { gaze, top, low, brow, s }
  })
  add(skull, ball(0.125), flesh, [0, -0.13, 0.96], [0, 0, 0], [0.95, 0.85, 0.95]); add(skull, pill(0.055, 0.2), flesh, [0, 0.03, 0.915], [-0.18, 0, 0])
  for (const s of [-1, 1]) { add(skull, ball(0.062), flesh, [s * 0.09, -0.155, 0.93]); add(skull, ball(0.18), flesh, [s * 0.92, -0.05, 0], [0, s * 0.3, 0], [0.45, 1, 0.75]); add(skull, new T.TorusGeometry(0.1, 0.022, 8, 24, PI * 1.5), flesh, [s * 0.985, -0.04, 0.03], [0, PI / 2, s * 0.6]) }

  // The mouth and cheeks are painted on the curve of the jaw.
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 256
  const tex = new T.CanvasTexture(canvas); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4
  const skin = add(skull, headShape(new T.SphereGeometry(1, 64, 48, PI * 0.22, PI * 0.56, PI * 0.4, PI * 0.4), () => 0.008), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
  skin.castShadow = false; skin.name = 'mouth'
  const x = canvas.getContext('2d')!, dark = new T.Color(look.skin).getHSL({ h: 0, s: 0, l: 0 }).l < 0.45
  const lip = dark ? '#5a2c24' : '#a65546', blush = dark ? 'rgba(170,60,40,.2)' : 'rgba(224,92,70,.2)'
  let drawn = ''
  const mouth = (mood: Mood, say: number) => {
    const id = mood + Math.round(say * 5)
    if (id === drawn) return
    drawn = id
    x.clearRect(0, 0, 512, 256); x.lineCap = x.lineJoin = 'round'
    for (const cx of [96, 416]) { const g = x.createRadialGradient(cx, 66, 4, cx, 66, 56); g.addColorStop(0, blush); g.addColorStop(1, 'rgba(220,90,70,0)'); x.fillStyle = g; x.fillRect(cx - 60, 6, 120, 120) }
    const wide = mood === 'proud' ? 68 : mood === 'oops' ? 48 : 44, y = 146
    const open = mood === 'proud' ? 50 + say * 14 : mood === 'oops' ? 26 : say * 34
    x.lineWidth = 8; x.strokeStyle = lip
    if (open > 5) {
      const top = mood === 'oops' ? y : y - 8, dip = mood === 'proud' ? 12 : 4
      const p = new Path2D(); p.moveTo(256 - wide, top); p.quadraticCurveTo(256, top + dip, 256 + wide, top); p.bezierCurveTo(256 + wide * 0.8, top + open * 1.25, 256 - wide * 0.8, top + open * 1.25, 256 - wide, top); p.closePath()
      x.save(); x.fillStyle = '#4a1a18'; x.fill(p); x.clip(p)
      x.fillStyle = '#e0776c'; x.beginPath(); x.ellipse(256, top + open * 1.1, wide * 0.6, open * 0.42, 0, 0, 7); x.fill()
      x.fillStyle = '#fffaf2'; x.beginPath(); x.moveTo(256 - wide, top - 4); x.quadraticCurveTo(256, top + dip, 256 + wide, top - 4); x.lineTo(256 + wide, top + 10); x.quadraticCurveTo(256, top + dip + 22, 256 - wide, top + 10); x.fill()
      x.restore(); x.stroke(p)
    } else {
      const bend = { happy: 26, listen: 5, sure: 15, sleep: 10, worried: -20 }[mood as string] ?? 14
      x.beginPath(); x.moveTo(256 - wide, y - bend * 0.35); x.quadraticCurveTo(256 + (mood === 'sure' ? 22 : 0), y + bend, 256 + wide, y - bend * 0.35); x.stroke()
      if (bend > 10) { x.lineWidth = 4; x.globalAlpha = 0.5; for (const d of [-1, 1]) { x.beginPath(); x.moveTo(256 + d * (wide + 5), y - bend * 0.35 - 9); x.quadraticCurveTo(256 + d * (wide + 13), y - bend * 0.3, 256 + d * (wide + 6), y - bend * 0.3 + 8); x.stroke() } }
      x.lineWidth = 5; x.globalAlpha = 0.22; x.beginPath(); x.moveTo(238, y + 24); x.quadraticCurveTo(256, y + 29, 274, y + 24); x.stroke(); x.globalAlpha = 1
    }
    tex.needsUpdate = true
  }
  // Upper lid, lower lid, brow height, brow tilt. 0 is open, 1 meets in the middle.
  const shapes: Record<Mood, V4> = { happy: [0.16, 0.14, 0, 0], listen: [0.05, 0.02, 0.05, 0.06], sure: [0.42, 0.1, 0.04, -0.12], oops: [-0.05, 0, 0.12, 0.1], proud: [0.3, 0.5, 0.09, 0.04], worried: [0.14, 0.06, 0.04, 0.32], sleep: [0.94, 0.06, -0.02, 0] }
  const now: V4 = [...shapes.listen]
  return (mood: Mood, open: number, gx: number, gy: number, say: number) => {
    mouth(mood, say)
    for (let i = 0; i < 4; i++) now[i] += (shapes[mood][i] - now[i]) * 0.22
    const top = 1 - (1 - now[0]) * open, low = now[1] + (1 - open) * 0.12
    for (const e of eyes) {
      e.gaze.rotation.set(gy * 0.28, gx * 0.42 - e.s * 0.13, 0)
      e.top.rotation.x = -0.86 + top * 0.98 + gy * 0.08; e.low.rotation.x = 0.92 - low * 0.78
      e.brow.position.y = 0.37 + now[2] - (1 - open) * 0.03; e.brow.rotation.z = -e.s * now[3] - e.s * 0.07
    }
  }
}
type V4 = [number, number, number, number]
const look2 = (hair: T.Material, l: Look) => (l.tint === '#e9e5de' || l.tint === '#b5afa6' ? clay('#8d877e') : hair)

function buildHair(skull: T.Group, look: Look, hair: T.Material, hat: boolean) {
  const cap = (tilt: number, edge = 0.5, r = 1.07) => add(skull, comb(r, edge), hair, [0, 0.03, -0.04], [tilt, 0, 0], HEAD)
  const sides = (low: number) => { for (const s of [-1, 1]) add(skull, lock([[s * 0.83, 0.34, 0.42], [s * 0.93, 0.08, 0.34], [s * 0.9, low, 0.32]], 0.12), hair) }
  /** Locks swept from the parting across the forehead. */
  const fringe = (n: number, long: number) => { if (hat) return; for (let i = 0; i < n; i++) { const t = i / (n - 1), x = 0.42 - t * 1.16; add(skull, lock([[0.4 - t * 0.3, 0.98 - t * 0.06, 0.34], [x * 0.9 - 0.02, 0.88 - Math.abs(x) * 0.2, 0.68], [x - 0.14, long + 0.12 - Math.abs(x) * 0.08, 0.87 - Math.abs(x) * 0.22], [x - 0.24, long - 0.04 - Math.abs(x) * 0.14, 0.9 - Math.abs(x) * 0.3]], 0.17), hair) } }
  if (look.hair === 'short') { cap(-0.52); sides(-0.12); fringe(7, 0.6) }
  if (look.hair === 'bun') {
    cap(-0.46); sides(-0.2)
    if (!hat) { for (let i = 0; i < 9; i++) { const x = -0.7 + i * 0.175; add(skull, lock([[x, 0.62 - x * x * 0.4, 0.74 - x * x * 0.42], [x * 0.7, 0.98, 0.3], [x * 0.3, 1.02, -0.3]], 0.13, 0.45), hair) } }
    const up = hat ? -0.1 : 0.86, back = hat ? -1.12 : -0.52
    add(skull, ball(0.34), hair, [0, up + 0.12, back]); for (let i = 0; i < 4; i++) add(skull, new T.TorusGeometry(0.27 - i * 0.05, 0.085, 10, 30), hair, [0, up + 0.05 + i * 0.09, back], [PI / 2 + 0.25, 0, i])
    add(skull, new T.TorusGeometry(0.27, 0.045, 10, 30), clay('#4a4640'), [0, up - 0.06, back + 0.02], [PI / 2 + 0.3, 0, 0])
  }
  if (look.hair === 'bob' || look.hair === 'long') {
    const low = look.hair === 'bob' ? -0.62 : -1.5, flare = look.hair === 'bob' ? 0.94 : 0.8
    cap(-0.4, 0.5, 1.08)
    for (let i = 0; i < 17; i++) { // A curtain of locks round the back and sides.
      const a = PI * (0.93 + (i / 16) * 1.14), c = Math.cos(a), s = Math.sin(a), k = 1 + (i % 3) * 0.03
      add(skull, lock([[c * 0.6, 0.72, s * 0.6], [c * 1.02 * k, 0.12, s * 0.98 * k], [c * 1.04 * k, low * 0.45, s * 0.98], [c * flare, low + (i % 2) * 0.07, s * flare * 0.9 + 0.03]], 0.25, 0.5), hair)
    }
    for (const s of [-1, 1]) add(skull, lock([[s * 0.1, 1.04, 0.3], [s * 0.6, 0.78, 0.62], [s * 0.9, 0.16, 0.46], [s * 0.93, low * 0.5, 0.34], [s * 0.8, low + 0.06, 0.36]], 0.19, 0.6), hair)
    if (look.hair === 'bob') fringe(7, 0.5)
    else if (!hat) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) add(skull, lock([[0, 1.07 - i * 0.02, 0.3 - i * 0.2], [s * 0.4, 0.95, 0.56 - i * 0.2], [s * 0.82, 0.5, 0.5 - i * 0.24], [s * 0.96, 0, 0.34 - i * 0.2]], 0.18, 0.5), hair)
  }
  if (look.hair === 'curly') {
    cap(-0.5)
    const n = 150
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / n) * 1.25, t = i * 2.39996, k = Math.sqrt(Math.max(0, 1 - y * y)), p = new T.Vector3(Math.cos(t) * k, y, Math.sin(t) * k).applyEuler(new T.Euler(-0.52, 0, 0)), size = 0.115 + ((i * 7) % 5) * 0.017
      if (hat && p.y > 0.3) continue
      p.multiplyScalar(1.09 + ((i * 3) % 4) * 0.035)
      add(skull, new T.TorusKnotGeometry(size, size * 0.52, 22, 7, 2, 3), hair, [p.x, p.y + 0.04, p.z], [i, i * 2, 0])
    }
  }
  if (look.hair === 'none') {
    for (let i = 0; i < 13; i++) { const a = PI * (0.98 + (i / 12) * 1.04), c = Math.cos(a), s = Math.sin(a); add(skull, lock([[c * 0.86, 0.3, s * 0.88], [c * 0.99, 0.05, s * 0.99], [c * 0.93, -0.36, s * 0.92]], 0.17, 0.5), hair) }
    for (const s of [-1, 1]) add(skull, lock([[s * 0.02, -0.3, 1], [s * 0.2, -0.33, 0.96], [s * 0.4, -0.44, 0.8]], 0.1, 0.8), hair) // A proper moustache.
  }
  if (look.hair === 'hijab') {
    const cloth = clay('#d8cfc1'), fold = clay('#c9bfaf')
    add(skull, new T.SphereGeometry(1.13, 60, 36, PI * 0.765, PI * 1.47, 0, PI * 0.9), cloth, [0, 0, -0.02], [0, 0, 0], HEAD); add(skull, new T.SphereGeometry(1.13, 60, 16, 0, PI * 2, 0, PI * 0.31), cloth, [0, 0, 0], [0.04, 0, 0], HEAD)
    const edge = new T.CatmullRomCurve3(vec([[0, 0.78, 0.8], [0.5, 0.6, 0.8], [0.8, 0.12, 0.66], [0.72, -0.48, 0.62], [0.36, -0.92, 0.64], [0, -1.02, 0.66], [-0.36, -0.92, 0.64], [-0.72, -0.48, 0.62], [-0.8, 0.12, 0.66], [-0.5, 0.6, 0.8]]), true)
    add(skull, new T.TubeGeometry(edge, 80, 0.075, 10, true), fold)
    for (let i = 0; i < 4; i++) add(skull, new T.TorusGeometry(0.62 + i * 0.1, 0.17, 14, 50), i % 2 ? fold : cloth, [0, -1.02 - i * 0.13, 0.02], [PI / 2 - 0.12, 0, i * 0.3], [1, 0.95, 1])
    add(skull, lock([[0.5, -0.95, 0.6], [0.2, -1.2, 0.86], [-0.5, -1.35, 0.8], [-0.9, -1.4, 0.2]], 0.24, 0.6), cloth)
  }
  if (look.beard) {
    add(skull, headShape(new T.SphereGeometry(1, 160, 110, 0, PI, PI * 0.46, PI * 0.52), (x, y, z) => {
      const edge = Math.min((-0.36 - y + x ** 4 * 0.95) * 0.8, 0.07 + Math.sin(Math.atan2(z, x) * 44 + y * 12) * 0.007), gap = (x / 0.27) ** 2 + ((y + 0.44) / 0.115) ** 2
      return Math.max(-0.05, gap < 1 ? -0.05 : Math.min(edge, (gap - 1) * 0.12))
    }), hair)
    for (const s of [-1, 1]) add(skull, lock([[0, -0.285, 1.0], [s * 0.16, -0.3, 0.985], [s * 0.36, -0.42, 0.86]], 0.075, 0.8), hair)
  }
  if (look.glasses) {
    const rim = new T.MeshStandardMaterial({ color: '#35302a', roughness: 0.35 }), glass = new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, roughness: 0.05 })
    for (const s of [-1, 1]) { add(skull, new T.TorusGeometry(0.265, 0.026, 12, 48), rim, [s * 0.335, 0.01, 1.0], [0, s * 0.2, 0], [1.05, 0.95, 1]); const g = add(skull, new T.CircleGeometry(0.26, 40), glass, [s * 0.335, 0.01, 1.0], [0, s * 0.2, 0]); g.castShadow = false; g.name = 'glass'; add(skull, new T.TubeGeometry(new T.CatmullRomCurve3(vec([[s * 0.6, 0.06, 0.94], [s * 0.9, 0.08, 0.5], [s * 1, 0.04, 0]])), 16, 0.022, 8), rim) }
    add(skull, new T.TorusGeometry(0.075, 0.022, 8, 20, PI), rim, [0, 0.03, 1.05])
  }
}

const dome = (list: number[][]) => smooth(list, 48).reverse()

function buildHat(skull: T.Group, wear: Wear, top: string) {
  const sun = clay(YELLOW, { emissive: YELLOW, emissiveIntensity: 0.12, roughness: 0.5 }), dark = clay('#35322e'), pale = clay('#e6dfd3')
  const hat = new T.Group(); skull.add(hat)
  /** A brim that dips at the sides, like a real one. */
  const brim = (r: number, wide: number, m: T.Material, y: number, peak = 0, curl = 0) => {
    const g = new T.RingGeometry(r * 0.9, r + wide, 72, 6), p = g.attributes.position
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = -p.getY(i), d = Math.hypot(x, z), out = Math.max(0, (d - r) / wide), front = Math.max(0, z / d); const k = 1 + out * peak * front ** 3; p.setXYZ(i, x * (1 + out * 0.02), x * x * -0.07 * (peak ? 1 : 0) - out * 0.03 * k + curl * out ** 2, z * k) }
    g.computeVertexNormals()
    const mm = (m as T.MeshStandardMaterial).clone(); mm.side = T.DoubleSide
    add(hat, g, mm, [0, y, 0]); add(hat, g.clone(), mm, [0, y - 0.035, 0])
  }
  if (wear === 'hardhat') {
    const shell = dome([[0, 0.93], [0.4, 0.88], [0.78, 0.66], [1.02, 0.3], [1.1, 0]])
    add(hat, new T.LatheGeometry(shell, 72), sun, [0, 0.33, -0.03], [0, 0, 0], [0.97, 0.92, 1.05]); brim(1.08, 0.15, sun, 0.34, 0.32)
    for (const x of [-0.2, 0, 0.2]) add(hat, new T.TorusGeometry(1, x ? 0.045 : 0.07, 10, 50, PI * 0.86), sun, [x, 0.33, -0.03], [0, PI / 2, 0.22], [1.04, x ? 0.84 : 0.88, 1])
    add(hat, new T.TorusGeometry(1.085, 0.04, 8, 72), dark, [0, 0.43, -0.02], [PI / 2, 0, 0], [0.96, 1.03, 1.6]) // Lamp strap.
    add(hat, block(0.4, 0.26, 0.14, 0.06), dark, [0, 0.55, 1.12], [-0.2, 0, 0]); add(hat, rod(0.1, 0.06), new T.MeshStandardMaterial({ color: '#fffbe8', roughness: 0.15, emissive: '#fff3c4', emissiveIntensity: 0.6 }), [0, 0.56, 1.21], [PI / 2 - 0.2, 0, 0])
    for (const s of [-1, 1]) add(skull, new T.TubeGeometry(new T.CatmullRomCurve3(vec([[s * 0.98, 0.3, 0.2], [s * 0.92, -0.3, 0.34], [s * 0.56, -0.86, 0.46], [0, -1.05, 0.52]])), 24, 0.022, 6), dark)
  }
  if (wear === 'cap') {
    add(hat, new T.LatheGeometry(dome([[0, 0.82], [0.45, 0.76], [0.85, 0.5], [1.04, 0.16], [1.08, 0]]), 72), sun, [0, 0.33, -0.04], [-0.06, 0, 0], [0.97, 0.98, 1.03])
    for (let i = 0; i < 3; i++) add(hat, new T.TorusGeometry(1.0, 0.012, 6, 60, PI), clay('#d99c00'), [0, 0.35, -0.04], [0, (i * PI) / 3, 0], [1.03, 0.82, 1.03])
    add(hat, ball(0.075), sun, [0, 1.17, -0.1], [0, 0, 0], [1, 0.6, 1]); add(hat, new T.TorusGeometry(1.06, 0.035, 8, 72), sun, [0, 0.35, -0.03], [PI / 2 - 0.06, 0, 0], [0.98, 1.03, 1])
    const g = new T.SphereGeometry(1, 48, 12, PI * 0.18, PI * 0.64, PI * 0.36, PI * 0.14); g.scale(0.86, 0.42, 1.0); const m = sun.clone(); m.side = T.DoubleSide
    add(hat, g, m, [0, 0.3, 0.72], [0.14, 0, 0]); add(hat, block(0.3, 0.26, 0.04, 0.05), pale, [0, 0.72, 0.93], [-0.5, 0, 0])
  }
  if (wear === 'beret') {
    add(hat, new T.LatheGeometry(dome([[0, 0.42], [0.6, 0.4], [1.12, 0.24], [1.28, 0], [1.1, -0.16], [0.92, -0.18]]), 72), wool(YELLOW), [0.16, 0.72, -0.08], [-0.16, 0, -0.24]); add(hat, new T.TorusGeometry(0.95, 0.06, 10, 60), dark, [0.04, 0.55, 0], [PI / 2 - 0.14, -0.14, 0]); add(hat, pill(0.035, 0.14), dark, [0.29, 1.2, -0.14], [0, 0, -0.3])
  }
  if (wear === 'pillbox') {
    const felt = clay(shade(top, -0.06)); add(hat, new T.LatheGeometry(dome([[0, 0.46], [0.5, 0.45], [0.7, 0.4], [0.74, 0.1], [0.75, 0]]), 60), felt, [0.1, 0.74, 0.02], [-0.06, 0, -0.14])
    for (const y of [0.02, 0.14]) add(hat, new T.TorusGeometry(0.755, 0.03, 8, 60), clay('#c9a45c', { roughness: 0.4 }), [0.1 + y * 0.14, 0.76 + y, 0.02], [PI / 2 - 0.06, 0.14, 0])
    add(hat, ball(0.06), clay('#c9a45c', { roughness: 0.4 }), [0.17, 1.2, 0])
  }
  if (wear === 'bowler') { const felt = clay('#5b554d'); add(hat, new T.LatheGeometry(dome([[0, 0.82], [0.5, 0.76], [0.85, 0.46], [0.94, 0.1], [0.94, 0]]), 72), felt, [0, 0.52, 0]); brim(0.92, 0.32, felt, 0.53, 0, 0.12); add(hat, new T.CylinderGeometry(0.955, 0.965, 0.17, 72, 1, true), dark, [0, 0.62, 0]) }
  if (wear === 'beanie') {
    const yarn = wool('#77705f'), g = new T.SphereGeometry(1.12, 120, 30, 0, PI * 2, 0, PI * 0.5), p = g.attributes.position, v = new T.Vector3()
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + Math.sin(Math.atan2(v.z, v.x) * 30) * 0.018); p.setXYZ(i, v.x, v.y, v.z) } g.computeVertexNormals()
    add(hat, g, yarn, [0, 0.3, -0.05], [-0.12, 0, 0], [0.97, 1, 1]); add(hat, new T.CylinderGeometry(1.13, 1.12, 0.32, 60, 1, true), wool('#8f8776'), [0, 0.42, -0.02], [-0.12, 0, 0], [0.98, 1, 1.02])
    for (let i = 0; i < 40; i++) { const y = 1 - (i / 39) * 2, t = i * 2.4, k = Math.sqrt(1 - y * y); add(hat, ball(0.07), wool0(yarn), [Math.cos(t) * k * 0.2, 1.46 + y * 0.2, -0.2 + Math.sin(t) * k * 0.2]) }
  }
  if (wear === 'bandana') {
    const cloth = clay('#5f625c'); add(hat, comb(1.12, 0.36, 12, 0.02), cloth, [0, 0.05, -0.04], [-0.3, 0, 0], HEAD)
    add(hat, new T.TorusGeometry(1.0, 0.09, 12, 64), cloth, [0, 0.52, -0.04], [PI / 2 - 0.32, 0, 0], [0.93, 1, 1.4]); for (const s of [-1, 1]) add(hat, lock([[0.55, 0.9, 0.62], [0.62 + s * 0.1, 1.1, 0.74], [0.62 + s * 0.3, 1.24, 0.66]], 0.12, 0.6), cloth)
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.2 + (i % 5) * 0.17; const q = new T.Vector3(Math.cos(a) * r, Math.sqrt(Math.max(0, 1 - r * r)), Math.sin(a) * r).applyEuler(new T.Euler(-0.3, 0, 0)).multiplyScalar(1.13); add(hat, ball(0.035), pale, [q.x * 0.94, q.y + 0.05, q.z * 0.95 - 0.04]) }
  }
}
const wool0 = (m: T.Material) => m

export function buildPerson(look: Look, wear?: Wear): Person {
  const flesh = clay(look.skin, { roughness: 0.62, bumpScale: 0.5 }), hair = clay(look.tint, { roughness: 0.6, bumpScale: 0.5 })
  const top = look.top, outfit = look.outfit ?? 'shirt'
  const cloth = outfit === 'cardigan' || outfit === 'hoodie' ? wool(top) : clay(top), over = clay(shade(top, new T.Color(top).getHSL({ h: 0, s: 0, l: 0 }).l < 0.12 ? 0.07 : -0.07)), pale = clay('#ece6db'), dark = clay('#35322e'), metal = new T.MeshStandardMaterial({ color: '#b9b2a6', roughness: 0.35, metalness: 0.6 })
  const jeans = clay(outfit === 'overalls' ? shade(top, -0.02) : outfit === 'scrubs' ? top : outfit === 'suit' ? shade(top, -0.02) : outfit === 'tracksuit' ? shade(top, -0.18) : '#45423d'), shoe = clay(outfit === 'suit' || outfit === 'porter' ? '#2b2824' : outfit === 'overalls' ? '#7a5f45' : '#e6dfd3'), sole = clay(outfit === 'overalls' || outfit === 'suit' ? '#26231f' : '#a59c8f')
  const group = (parent: T.Object3D, p: V) => { const g = new T.Group(); g.position.set(...p); parent.add(g); return g }

  const root = new T.Group(), hips = group(root, [0, -0.79, 0])
  add(hips, ball(0.3), jeans, [0, 0, 0], [0, 0, 0], [1.02, 0.72, 0.8])
  const legs: T.Group[] = [], knees: T.Group[] = [], feet: T.Group[] = []
  for (const s of [-1, 1]) {
    const leg = group(hips, [s * 0.155, -0.02, 0]), knee = group(leg, [0, -SHIN, 0]), foot = group(knee, [0, -SHIN, 0])
    add(leg, new T.CylinderGeometry(0.165, 0.135, SHIN, 24), jeans, [0, -SHIN / 2, 0]); add(leg, ball(0.165), jeans); add(knee, ball(0.135), jeans)
    add(knee, new T.CylinderGeometry(0.135, 0.145, SHIN - 0.04, 24), jeans, [0, -SHIN / 2 + 0.02, 0]); add(knee, new T.TorusGeometry(0.128, 0.026, 10, 28), jeans, [0, -SHIN + 0.05, 0], [PI / 2, 0, 0])
    if (outfit === 'tracksuit') for (const [g, h] of [[leg, SHIN], [knee, SHIN - 0.06]] as const) add(g, block(0.02, h, 0.05, 0.01), pale, [s * 0.15, -h / 2, 0])
    if (outfit === 'overalls') add(knee, block(0.2, 0.2, 0.04, 0.04), over, [0, -0.02, 0.125])
    add(foot, ball(0.15), shoe, [0, -0.01, 0.07], [0.08, 0, 0], [0.88, 0.62, 1.45]); add(foot, ball(0.13), shoe, [0, 0.03, -0.02], [0, 0, 0], [0.95, 0.9, 1]); add(foot, pill(0.135, 0.17), sole, [0, -0.075, 0.07], [PI / 2, 0, 0], [0.98, 1, 0.34])
    for (let i = 0; i < 3; i++) add(foot, pill(0.012, 0.09), outfit === 'suit' ? shoe : dark, [0, 0.075 - i * 0.012, 0.1 + i * 0.045], [0, 0, PI / 2 + (i % 2 ? 0.25 : -0.25)])
    legs.push(leg); knees.push(knee); feet.push(foot)
  }

  // Body, from the waist up. y = 0 is the waist.
  const spine = group(hips, [0, 0.08, 0]), chest = group(spine, [0, 0, 0])
  const shape = [[0.02, -0.14], [0.31, -0.13], [0.32, 0.02], [0.325, 0.22], [0.36, 0.42], [0.35, 0.56], [0.25, 0.66], [0.12, 0.71], [0, 0.72]]
  /** A layer of clothing: the same body, a little bigger, from one angle to another. 0 is the front. */
  const layer = (grow: number, m: T.Material, from = 0, sweep = PI * 2, lowest = -1, highest = 1, longer = 0) => {
    const pts = smooth(shape.map(([x, y], i) => [x + (x > 0.05 ? grow : 0), y - (i < 2 ? longer : 0)]), 44).filter(p => p.y >= lowest && p.y <= highest)
    const mm = (m as T.MeshStandardMaterial).clone(); mm.side = T.DoubleSide
    return add(chest, new T.LatheGeometry(pts, 56, from, sweep), mm, [0, 0, 0], [0, 0, 0], [1.04, 1, 0.76])
  }
  /** A spot on the front of the body. */
  const on = (x: number, y: number, out = 0): V => { const r = 0.34 + out; return [x, y, Math.sqrt(Math.max(0.01, 1 - (x / (r * 1.06)) ** 2)) * r * 0.77] }
  const button = (x: number, y: number, m: T.Material = metal, out = 0.03) => add(chest, rod(0.022, 0.02), m, on(x, y, out), [PI / 2, 0, 0])
  const lapels = (m: T.Material, wide = 0.13) => { for (const s of [-1, 1]) add(chest, lockFlat([[s * 0.13, 0.7, 0.1], [s * 0.17, 0.56, 0.245], [s * 0.1, 0.4, 0.31], [s * 0.03, 0.2, 0.31]], wide), m) }
  const collar = (m: T.Material) => { for (const s of [-1, 1]) add(chest, block(0.15, 0.09, 0.03, 0.02), m, [s * 0.085, 0.665, 0.185], [-0.6, s * 0.35, s * -0.55]); add(chest, new T.TorusGeometry(0.15, 0.036, 12, 40), m, [0, 0.7, 0], [PI / 2, 0, 0], [1, 0.95, 1]) }
  const tie = (m: T.Material) => { add(chest, ball(0.045), m, [0, 0.62, 0.225], [0, 0, 0], [1, 1, 0.7]); add(chest, lockFlat([[0, 0.61, 0.23], [0, 0.42, 0.295], [0, 0.18, 0.285]], 0.07), m) }
  const badge = (x: number, y: number) => { for (const s of [-1, 1]) add(chest, new T.TubeGeometry(new T.CatmullRomCurve3(vec([[s * 0.14, 0.7, 0.05], [s * 0.13, 0.55, 0.26], [x, y + 0.08, 0.31]])), 18, 0.012, 6), dark); add(chest, block(0.13, 0.17, 0.02, 0.015), pale, [x, y, 0.32], [-0.05, 0, 0]); add(chest, ball(0.03), dark, [x, y + 0.025, 0.332], [0, 0, 0], [1, 1, 0.3]); add(chest, block(0.08, 0.014, 0.01, 0.005), dark, [x, y - 0.045, 0.334]) }

  layer(0, outfit === 'blazer' || outfit === 'suit' || outfit === 'cardigan' ? pale : outfit === 'overalls' || outfit === 'apron' ? clay(outfit === 'apron' ? top : '#d8cfc1') : cloth)
  let sleeve: T.Material = cloth
  if (outfit === 'blazer' || outfit === 'suit') { layer(0.025, cloth, 0.3, PI * 2 - 0.6, -1, 0.7, 0.1); lapels(over); collar(pale); button(0.055, 0.12, dark, 0.05); button(0.055, 0.0, dark, 0.05); add(chest, block(0.11, 0.02, 0.02, 0.008), over, on(0.2, 0.46, 0.035), [0, 0.6, 0]); if (outfit === 'suit') { tie(clay('#7d766b')); add(chest, block(0.08, 0.05, 0.02, 0.01), pale, on(0.2, 0.48, 0.03), [0, 0.6, 0.1]) } else { for (let i = 0; i < 4; i++) button(0, 0.52 - i * 0.13, pale, 0.005); badge(-0.13, 0.28) } }
  if (outfit === 'porter') { layer(0.02, cloth, 0, PI * 2, -1, 0.7, 0.06); const gold = clay('#c9a45c', { roughness: 0.4 }); for (const x of [-0.1, 0.1]) for (let i = 0; i < 4; i++) add(chest, ball(0.027), gold, on(x * (1 + i * 0.02), 0.54 - i * 0.14, 0.03)); add(chest, new T.CylinderGeometry(0.15, 0.17, 0.09, 40, 1, true), Object.assign(over.clone(), { side: T.DoubleSide }), [0, 0.71, 0]); add(chest, new T.TorusGeometry(0.155, 0.012, 8, 40), gold, [0, 0.755, 0], [PI / 2, 0, 0]); for (const s of [-1, 1]) { add(chest, ball(0.1), gold, [s * 0.33, 0.6, 0], [0, 0, s * -0.5], [1, 0.24, 0.9]) } add(chest, lockFlat([[-0.13, 0.54, 0.27], [0, 0.52, 0.31], [0.13, 0.54, 0.27]], 0.012), gold) }
  if (outfit === 'overalls') {
    const denim = clay(top); sleeve = clay('#d8cfc1'); layer(0.022, denim, 0, PI * 2, -1, 0.17); layer(0.026, denim, -0.62, 1.24, 0.1, 0.5); collar(sleeve)
    for (const s of [-1, 1]) { add(chest, lockFlat([[s * 0.17, 0.46, 0.27], [s * 0.2, 0.62, 0.17], [s * 0.18, 0.66, -0.02], [s * 0.12, 0.5, -0.27], [0.02 * s, 0.2, -0.29]], 0.055), denim); add(chest, block(0.075, 0.075, 0.025, 0.015), metal, [s * 0.17, 0.46, 0.29], [-0.2, s * 0.4, 0]) }
    add(chest, block(0.22, 0.16, 0.025, 0.03), over, [0, 0.33, 0.3], [-0.04, 0, 0]); add(chest, rod(0.012, 0.16), pale, [0.05, 0.4, 0.315]); add(chest, rod(0.014, 0.13), dark, [-0.03, 0.4, 0.315])
    const hide = clay('#8a6a4b'); add(chest, new T.TorusGeometry(0.345, 0.034, 8, 60), hide, [0, 0.0, 0], [PI / 2, 0, 0], [1.05, 0.78, 1.5]); add(chest, block(0.08, 0.08, 0.03, 0.01), metal, [0, 0, 0.285]) // Tool belt.
    for (const s of [-1, 1]) { add(chest, block(0.17, 0.2, 0.09, 0.03), hide, [s * 0.3, -0.12, 0.13], [0, s * 0.9, 0]); add(chest, block(0.17, 0.05, 0.1, 0.02), clay('#6f5439'), [s * 0.302, -0.04, 0.132], [0, s * 0.9, 0]) }
    add(chest, rod(0.02, 0.26), clay('#b08d64'), [0.33, -0.02, 0.16], [0.1, 0, -0.12]); add(chest, block(0.15, 0.05, 0.05, 0.015), metal, [0.345, 0.11, 0.17], [0, 0.6, 0]); add(chest, rod(0.016, 0.16), dark, [-0.33, 0.02, 0.17], [0.1, 0, 0.1]); add(chest, rod(0.026, 0.1), clay('#5d6167'), [-0.34, 0.1, 0.18], [0.1, 0, 0.1])
  }
  if (outfit === 'apron') { const linen = clay('#efe9de'); collar(cloth); layer(0.024, linen, -1.25, 2.5, -1, 0.16, 0.2); layer(0.026, linen, -0.55, 1.1, 0.1, 0.52); for (const s of [-1, 1]) add(chest, lockFlat([[s * 0.15, 0.5, 0.27], [s * 0.16, 0.66, 0.12], [s * 0.1, 0.7, -0.08]], 0.035), linen); add(chest, new T.TorusGeometry(0.345, 0.018, 8, 60), linen, [0, 0.14, 0], [PI / 2, 0, 0], [1.05, 0.78, 1.6]); add(chest, block(0.26, 0.14, 0.02, 0.03), clay('#ddd4c5'), [0, 0.0, 0.285]); add(chest, lockFlat([[-0.06, 0.05, 0.3], [-0.09, 0.14, 0.31], [-0.02, 0.16, 0.31]], 0.05), pale); add(chest, ball(0.03), clay('#c8a67e'), [0.12, 0.33, 0.305], [0, 0, 0], [1.4, 1, 0.4]) }
  if (outfit === 'tracksuit') { layer(0.02, cloth, 0, PI * 2, -1, 0.7, 0.03); add(chest, new T.CylinderGeometry(0.15, 0.175, 0.1, 40, 1, true), Object.assign(over.clone(), { side: T.DoubleSide }), [0, 0.71, 0]); add(chest, block(0.018, 0.62, 0.02, 0.006), metal, [0, 0.33, 0.29], [-0.07, 0, 0]); add(chest, new T.TorusGeometry(0.33, 0.035, 10, 50), over, [0, -0.13, 0], [PI / 2, 0, 0], [1.05, 0.78, 1]); for (const s of [-1, 1]) add(chest, new T.TubeGeometry(new T.CatmullRomCurve3(vec([[s * 0.12, 0.72, 0.1], [s * 0.1, 0.55, 0.27], [0, 0.4, 0.31]])), 18, 0.011, 6), dark); add(chest, rod(0.045, 0.05), metal, [0, 0.37, 0.325], [0, 0, PI / 2]); add(chest, block(0.09, 0.035, 0.035, 0.01), metal, [0.03, 0.395, 0.325]) }
  if (outfit === 'scrubs') { for (const s of [-1, 1]) add(chest, lockFlat([[s * 0.13, 0.7, 0.1], [s * 0.1, 0.58, 0.24], [0, 0.46, 0.3]], 0.04), over); add(chest, block(0.15, 0.14, 0.02, 0.02), over, on(0.17, 0.4, 0.015), [0, 0.5, 0]); add(chest, rod(0.012, 0.13), dark, on(0.2, 0.46, 0.035)); add(chest, block(0.05, 0.02, 0.02, 0.006), pale, on(0.14, 0.4, 0.03), [0, 0.45, 0]); add(chest, rod(0.05, 0.02), pale, on(-0.17, 0.42, 0.02), [PI / 2, 0, -0.5]); add(chest, rod(0.034, 0.03), dark, on(-0.17, 0.42, 0.02), [PI / 2, 0, -0.5]); add(chest, rod(0.012, 0.06), dark, on(-0.17, 0.48, 0.02)) }
  if (outfit === 'cardigan') { layer(0.034, cloth, 0.24, PI * 2 - 0.48, -1, 0.66, 0.08); for (const s of [-1, 1]) add(chest, lockFlat([[s * 0.15, 0.68, 0.12], [s * 0.13, 0.5, 0.29], [s * 0.09, 0.2, 0.32], [s * 0.09, -0.2, 0.29]], 0.05), over); for (let i = 0; i < 4; i++) button(0.09, 0.4 - i * 0.15, dark, 0.055); for (const s of [-1, 1]) add(chest, block(0.14, 0.12, 0.03, 0.03), over, on(s * 0.21, 0.0, 0.03), [0, s * 0.65, 0]); collar(pale) }
  if (outfit === 'hoodie') { layer(0.024, cloth, 0, PI * 2, -1, 0.68); add(chest, new T.TorusGeometry(0.2, 0.09, 14, 44), cloth, [0, 0.69, -0.04], [PI / 2 + 0.32, 0, 0], [1.08, 1, 1.1]); add(chest, ball(0.19), cloth, [0, 0.6, -0.27], [0.4, 0, 0], [1.1, 0.9, 0.5]); for (const s of [-1, 1]) { add(chest, pill(0.011, 0.17), pale, [s * 0.07, 0.5, 0.31], [-0.1, 0, s * 0.05]); add(chest, ball(0.017), pale, [s * 0.066, 0.4, 0.325]) } add(chest, block(0.36, 0.2, 0.035, 0.07), over, [0, 0.06, 0.27]); add(chest, new T.TorusGeometry(0.325, 0.04, 10, 50), over, [0, -0.13, 0], [PI / 2, 0, 0], [1.05, 0.78, 1]) }
  if (outfit === 'shirt') { collar(over); add(chest, block(0.05, 0.62, 0.015, 0.006), over, [0, 0.27, 0.275], [-0.06, 0, 0]); for (let i = 0; i < 4; i++) add(chest, rod(0.017, 0.015), pale, [0, 0.5 - i * 0.15, 0.292 - Math.abs(i - 1) * 0.004], [PI / 2, 0, 0]); add(chest, block(0.13, 0.14, 0.02, 0.02), over, on(0.17, 0.42, 0.012), [0, 0.5, 0]); add(chest, new T.TorusGeometry(0.328, 0.028, 8, 50), dark, [0, -0.06, 0], [PI / 2, 0, 0], [1.05, 0.78, 1.4]); add(chest, block(0.08, 0.06, 0.02, 0.01), metal, [0, -0.06, 0.27]); badge(-0.12, 0.26) }

  // Arms: shoulder, elbow, wrist, and a hand with fingers.
  const arms: T.Group[] = [], elbows: T.Group[] = [], hands: T.Group[] = [], UP = 0.31, LOW = 0.27, rolled = outfit === 'overalls' || outfit === 'apron' || outfit === 'scrubs'
  for (const s of [-1, 1]) {
    const arm = group(spine, [s * 0.318, 0.52, 0]), elbow = group(arm, [0, -UP, 0]), hand = group(elbow, [0, -LOW, 0]), low = rolled ? flesh : sleeve
    add(arm, ball(0.108), sleeve); add(arm, new T.CylinderGeometry(0.106, 0.09, UP, 22), sleeve, [0, -UP / 2, 0]); if (rolled) { add(arm, new T.TorusGeometry(0.094, 0.026, 10, 26), sleeve, [0, -UP + 0.05, 0], [PI / 2, 0, 0]); add(elbow, ball(0.082), flesh) } else add(elbow, ball(0.093), sleeve)
    add(elbow, new T.CylinderGeometry(rolled ? 0.08 : 0.092, rolled ? 0.062 : 0.08, LOW, 22), low, [0, -LOW / 2, 0]); if (!rolled) add(elbow, new T.TorusGeometry(0.07, 0.022, 10, 26), outfit === 'blazer' || outfit === 'suit' ? pale : over, [0, -LOW + 0.01, 0], [PI / 2, 0, 0])
    if (outfit === 'tracksuit') { add(arm, block(0.018, UP, 0.05, 0.008), pale, [s * 0.104, -UP / 2, 0], [0, 0, s * -0.06]); add(elbow, block(0.018, LOW - 0.04, 0.05, 0.008), pale, [s * 0.088, -LOW / 2, 0]) }
    if (s < 0) { add(elbow, new T.TorusGeometry(0.069, 0.018, 8, 24), dark, [0, -LOW + 0.045, 0], [PI / 2, 0, 0]); add(elbow, rod(0.036, 0.02), pale, [-0.075, -LOW + 0.045, 0], [0, 0, PI / 2]) } // A watch.
    add(hand, ball(0.085), flesh, [0, -0.06, 0], [0, 0, 0], [0.72, 1, 0.95])
    for (let i = 0; i < 4; i++) { const z = 0.054 - i * 0.036, long = [0.05, 0.062, 0.056, 0.04][i]; add(hand, pill(0.0215, long), flesh, [-s * 0.012, -0.145, z], [0, 0, s * -0.22]); add(hand, pill(0.02, long * 0.7), flesh, [-s * 0.034, -0.195 - long * 0.3, z], [0, 0, s * -0.62]) }
    add(hand, pill(0.026, 0.05), flesh, [-s * 0.025, -0.075, 0.09], [-0.7, 0, s * -0.3])
    arms.push(arm); elbows.push(elbow); hands.push(hand)
  }

  add(spine, new T.CylinderGeometry(0.105, 0.125, 0.22, 26), flesh, [0, 0.76, 0])
  const head = group(spine, [0, 0.8, 0]), skull = group(head, [0, 0.45, 0.02]); skull.scale.setScalar(0.47)
  add(skull, headShape(new T.SphereGeometry(1, 72, 56)), flesh)
  const paint = buildFace(skull, look, flesh, hair)
  const hat = wear && wear !== 'scarf' ? wear : look.hat
  buildHair(skull, look, hair, !!hat)
  if (hat) buildHat(skull, hat, top)
  if (wear === 'scarf') { const y = wool(YELLOW); for (const [h, r, t] of [[0.7, 0.2, 0.2], [0.79, 0.175, -0.15]]) add(chest, new T.TorusGeometry(r, 0.075, 14, 48), y, [0, h, 0.02], [PI / 2 + t * 0.4, t, 0]); add(chest, lockFlat([[0.1, 0.7, 0.2], [0.15, 0.5, 0.33], [0.16, 0.2, 0.33]], 0.13), y); add(chest, ball(0.085), y, [0.1, 0.69, 0.22]); for (let i = 0; i < 6; i++) add(chest, pill(0.011, 0.05), y, [0.1 + i * 0.024, 0.15, 0.325]) }
  bake(root)
  return { root, hips, spine, chest, head, arms, elbows, hands, legs, knees, feet, face: paint }
}

/** A ribbon of cloth that follows the body: straps, ties, lapels. */
function lockFlat(path: number[][], wide: number) {
  const curve = new T.CatmullRomCurve3(vec(path)), n = 24, g = new T.TubeGeometry(curve, n, 1, 10, false), p = g.attributes.position, c = new T.Vector3(), dir = new T.Vector3(), out = new T.Vector3(), side = new T.Vector3()
  for (let i = 0; i <= n; i++) {
    curve.getPointAt(i / n, c); curve.getTangentAt(i / n, dir)
    out.set(c.x, 0, c.z).normalize(); side.crossVectors(dir, out).normalize(); out.crossVectors(side, dir).normalize()
    for (let j = 0; j <= 10; j++) { const a = (j / 10) * PI * 2, w = Math.cos(a) * wide / 2, h = Math.sin(a) * Math.min(0.016, wide / 2); p.setXYZ(i * 11 + j, c.x + side.x * w + out.x * h, c.y + side.y * w + out.y * h, c.z + side.z * w + out.z * h) }
  }
  g.computeVertexNormals()
  return g
}
