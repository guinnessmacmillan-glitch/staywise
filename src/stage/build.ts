import * as T from 'three'
import { faces, type Mood } from '../faces.ts'
import { YELLOW, type Look, type Wear } from '../worlds.ts'

/*
 * Everything on stage is modelled from the same matte clay. Only one thing per place is yellow.
 * Units: a person is about 3 tall and stands on y = -G.
 */
export const G = 1.7

type V = [number, number, number]
let grain: T.Texture | null = null
/** Faint thumb marks, so surfaces look handled and not computed. */
function thumb() {
  if (grain) return grain
  const c = document.createElement('canvas'); c.width = c.height = 256
  const x = c.getContext('2d')!; x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 900; i++) {
    const v = Math.random() < 0.5 ? 0 : 255, r = 4 + Math.random() * 16
    x.fillStyle = `rgba(${v},${v},${v},.05)`; x.beginPath(); x.ellipse(Math.random() * 256, Math.random() * 256, r, r * 0.6, Math.random() * 3, 0, 7); x.fill()
  }
  grain = new T.CanvasTexture(c); grain.wrapS = grain.wrapT = T.RepeatWrapping
  return grain
}
export const clay = (color: string, o: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color, roughness: 0.82, bumpMap: thumb(), bumpScale: 1.4, ...o })

export function add(parent: T.Object3D, g: T.BufferGeometry, m: T.Material, p: V = [0, 0, 0], r: V = [0, 0, 0], s: V = [1, 1, 1]) {
  const mesh = new T.Mesh(g, m)
  mesh.position.set(...p); mesh.rotation.set(...r); mesh.scale.set(...s); mesh.castShadow = mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}
const ball = (r: number) => new T.SphereGeometry(r, 40, 28)
const pill = (r: number, h: number) => new T.CapsuleGeometry(r, h, 8, 24)
const rod = (r: number, h: number, r2 = r) => new T.CylinderGeometry(r2, r, h, 28)
/** A box with soft edges, like a cut block of clay. */
function block(w: number, h: number, d: number, r = 0.05) {
  r = Math.min(r, w / 2.1, h / 2.1, d / 2.1)
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r
  s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2)
  const b = Math.min(r, d / 2.2)
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: 0, bevelThickness: b, bevelSegments: 3, curveSegments: 6 })
  g.translate(0, 0, -(d - 2 * b) / 2)
  return g
}

/** A face drawn on a patch of the head's own curve. */
function face(parent: T.Object3D, r: number, scale: V, at: V, ink: string, cheeks?: string) {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 256
  const tex = new T.CanvasTexture(canvas); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4
  const m = add(parent, new T.SphereGeometry(r * 1.008, 40, 24, Math.PI * 0.2, Math.PI * 0.6, Math.PI * 0.27, Math.PI * 0.48), new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }), at, [0, 0, 0], scale)
  m.castShadow = m.receiveShadow = false
  const ctx = canvas.getContext('2d')!
  let drawn = ''
  return (mood: Mood, open: number) => {
    const id = mood + open.toFixed(1)
    if (id === drawn) return
    drawn = id
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 512, 256); ctx.lineCap = ctx.lineJoin = 'round'
    if (cheeks) { ctx.fillStyle = cheeks; for (const x of [104, 408]) { ctx.beginPath(); ctx.ellipse(x, 168, 34, 22, 0, 0, 7); ctx.fill() } }
    ctx.fillStyle = ctx.strokeStyle = ink
    for (const k of faces[mood]) {
      ctx.setTransform(2.56, 0, 0, 2.56 * (k.eye ? open : 1), 0, k.eye ? 2.56 * 44 * (1 - open) : 0)
      const p = new Path2D(k.d)
      if (k.fill) ctx.fill(p); else { ctx.lineWidth = k.w ?? 6; ctx.stroke(p) }
    }
    tex.needsUpdate = true
  }
}

export interface Actor { root: T.Group; head: T.Group; arms: T.Group[]; draw: (m: Mood, open: number) => void }

export function buildAlmo(): Actor {
  const root = new T.Group()
  const shell = clay('#f3f0ea', { roughness: 0.6 }), dark = clay('#2b2926')
  const head = new T.Group(); head.position.y = 0.5; root.add(head)
  add(head, ball(1), shell, [0, 0, 0], [0, 0, 0], [1.12, 0.88, 0.95])
  add(head, ball(1), new T.MeshStandardMaterial({ color: '#23211f', roughness: 0.35 }), [0, -0.02, 0.2], [0, 0, 0], [0.93, 0.66, 0.84])
  const draw = face(head, 1, [0.93, 0.66, 0.84], [0, -0.02, 0.2], '#fffdf8')
  for (const s of [-1, 1]) add(head, rod(0.27, 0.18, 0.24), dark, [s * 1.12, 0, 0], [0, 0, Math.PI / 2])
  add(head, rod(0.05, 0.34, 0.035), dark, [0, 1, 0]); add(head, ball(0.12), dark, [0, 1.2, 0])
  const pts = [[0, -0.62], [0.2, -0.58], [0.4, -0.4], [0.54, -0.1], [0.55, 0.18], [0.42, 0.42], [0.2, 0.52], [0, 0.53]].map(([x, y]) => new T.Vector2(x, y))
  add(root, new T.LatheGeometry(new T.SplineCurve(pts).getPoints(40).map(p => (p.x = Math.max(p.x, 0), p)), 48), shell, [0, -0.78, 0])
  const arms = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * 0.52, -0.52, 0); root.add(a); add(a, pill(0.095, 0.3), shell, [0, -0.24, 0]); add(a, ball(0.15), dark, [0, -0.52, 0]); return a })
  return { root, head, arms, draw }
}

export function buildPerson(look: Look, wear?: Wear): Actor {
  const root = new T.Group()
  const flesh = clay(look.skin), cloth = clay(look.top), hair = clay(look.tint), dark = clay('#35322e'), sun = clay(YELLOW, { emissive: YELLOW, emissiveIntensity: 0.12 })
  for (const s of [-1, 1]) {
    add(root, pill(0.17, 0.42), dark, [s * 0.21, -1.26, 0])
    add(root, ball(0.2), clay('#26241f'), [s * 0.22, -1.6, 0.08], [0, 0, 0], [0.95, 0.55, 1.4])
  }
  const pts = [[0, -0.52], [0.4, -0.5], [0.5, -0.36], [0.5, -0.05], [0.44, 0.24], [0.3, 0.42], [0.16, 0.48], [0, 0.49]].map(([x, y]) => new T.Vector2(x, y))
  add(root, new T.LatheGeometry(new T.SplineCurve(pts).getPoints(40).map(p => (p.x = Math.max(p.x, 0), p)), 48), cloth, [0, -0.66, 0], [0, 0, 0], [1, 1, 0.82])
  add(root, rod(0.17, 0.22), flesh, [0, -0.16, 0])
  const arms = [-1, 1].map(s => {
    const a = new T.Group(); a.position.set(s * 0.41, -0.36, 0.02); root.add(a)
    add(a, pill(0.13, 0.42), cloth, [0, -0.26, 0]); add(a, ball(0.145), flesh, [0, -0.62, 0.02])
    return a
  })
  const head = new T.Group(); head.position.y = 0.46; root.add(head)
  const R = 0.62, S: V = [1, 1.04, 0.96]
  add(head, ball(R), flesh, [0, 0, 0], [0, 0, 0], S)
  for (const s of [-1, 1]) add(head, ball(0.12), flesh, [s * 0.61, -0.04, 0], [0, 0, 0], [0.6, 1, 0.8])
  const draw = face(head, R, S, [0, 0, 0], '#2a211c', 'rgba(190,80,50,.16)')
  add(head, ball(0.065), flesh, [0, -0.02, 0.6], [0, 0, 0], [1, 1.1, 1])

  const cap = (back = -0.42, open = 0.5) => add(head, new T.SphereGeometry(R * 1.07, 44, 26, 0, Math.PI * 2, 0, Math.PI * open), hair, [0, 0.03, -0.03], [back, 0, 0], S)
  if (look.hair === 'short') cap(-0.5)
  if (look.hair === 'bun') { cap(-0.4); add(head, ball(0.25), hair, [0, 0.62, -0.38]) }
  if (look.hair === 'bob') { cap(-0.36); add(head, ball(R * 1.08), hair, [0, -0.1, -0.15], [0, 0, 0], [1.05, 1.04, 0.92]) }
  if (look.hair === 'long') { cap(-0.36); add(head, ball(R * 1.06), hair, [0, -0.08, -0.15], [0, 0, 0], [1.04, 1.05, 0.92]); add(head, pill(0.36, 0.42), hair, [0, -0.52, -0.32], [0.1, 0, 0], [1.35, 1, 0.6]) }
  if (look.hair === 'curly') {
    cap(-0.45)
    for (let i = 0; i < 46; i++) {
      const y = 1 - (i / 46) * 0.95, t = i * 2.4, k = Math.sqrt(1 - y * y), p = new T.Vector3(Math.cos(t) * k, y, Math.sin(t) * k).applyEuler(new T.Euler(-0.5, 0, 0)).multiplyScalar(R * 1.05)
      add(head, ball(0.16), hair, [p.x, p.y + 0.04, p.z])
    }
  }
  if (look.hair === 'none') add(head, new T.SphereGeometry(R * 1.05, 44, 20, Math.PI * 0.95, Math.PI * 1.1, Math.PI * 0.42, Math.PI * 0.22), hair, [0, 0, 0], [0, 0, 0], S)
  if (look.hair === 'hijab') {
    const cloth2 = clay('#d8cfc1')
    add(head, new T.SphereGeometry(R * 1.1, 44, 30, Math.PI * 0.79, Math.PI * 1.42, 0, Math.PI), cloth2, [0, 0, 0], [0, 0, 0], S)
    add(head, new T.SphereGeometry(R * 1.1, 44, 14, 0, Math.PI * 2, 0, Math.PI * 0.27), cloth2, [0, 0, 0], [0, 0, 0], S)
    add(head, new T.TorusGeometry(0.36, 0.17, 16, 40), cloth2, [0, -0.62, 0], [Math.PI / 2, 0, 0], [1, 0.85, 1])
  }
  if (look.beard) add(head, new T.SphereGeometry(R * 1.05, 44, 20, Math.PI * 0.08, Math.PI * 0.84, Math.PI * 0.7, Math.PI * 0.3), hair, [0, 0, 0], [0, 0, 0], S)
  if (look.glasses) for (const s of [-1, 1]) add(head, new T.TorusGeometry(0.17, 0.018, 10, 36), dark, [s * 0.215, 0.05, 0.57], [0, s * 0.34, 0])

  if (wear === 'hardhat') {
    add(head, new T.SphereGeometry(0.72, 44, 24, 0, Math.PI * 2, 0, Math.PI / 2), sun, [0, 0.2, -0.03], [-0.1, 0, 0], [1, 0.86, 1])
    add(head, rod(0.8, 0.06), sun, [0, 0.21, 0.07], [-0.1, 0, 0], [0.98, 1, 1.04]); add(head, new T.TorusGeometry(0.64, 0.07, 12, 40, Math.PI), sun, [0, 0.19, -0.03], [0, Math.PI / 2, 0])
  }
  if (wear === 'cap') { add(head, new T.SphereGeometry(0.7, 44, 24, 0, Math.PI * 2, 0, Math.PI / 2), sun, [0, 0.17, -0.04], [-0.14, 0, 0], [1, 0.82, 1]); add(head, rod(0.44, 0.05), sun, [0, 0.27, 0.56], [0.12, 0, 0], [1.05, 1, 1]) }
  if (wear === 'beret') { add(head, ball(0.66), sun, [0.12, 0.52, -0.08], [-0.1, 0, -0.2], [1.12, 0.36, 1.08]); add(head, pill(0.03, 0.08), sun, [0.19, 0.78, -0.1]) }
  if (wear === 'scarf') { add(root, new T.TorusGeometry(0.29, 0.13, 16, 44), sun, [0, -0.2, 0.02], [Math.PI / 2 - 0.1, 0, 0]); add(root, pill(0.11, 0.4), sun, [0.2, -0.5, 0.38], [0.12, 0, 0.1], [1, 1, 0.5]) }
  return { root, head, arms, draw }
}

/** The set around the people. `float` objects bob, `wheel` objects turn. */
export function buildPlace(id: string): T.Group {
  const g = new T.Group()
  const pale = clay('#efeae2'), stone = clay('#cfc7ba'), mid = clay('#a89f92'), dark = clay('#4a4640'), sun = clay(YELLOW, { emissive: YELLOW, emissiveIntensity: 0.12 })
  const at = (x: number, z: number, s = 1, turn = 0, y = -G) => { const o = new T.Group(); o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = turn; g.add(o); return o }
  const float = (o: T.Group) => { o.userData = { y: o.position.y, off: o.position.x * 3 }; return o }

  const plant = (x: number, z: number, s = 1) => { const o = at(x, z, s); add(o, rod(0.2, 0.36, 0.26), stone, [0, 0.18, 0]); for (let i = 0; i < 7; i++) { const t = i * 0.9; add(o, ball(0.3), clay(i % 2 ? '#7f8574' : '#949a87'), [Math.cos(t) * 0.17, 0.72 + (i % 3) * 0.16, Math.sin(t) * 0.17], [Math.sin(t) * 0.6, 0, -Math.cos(t) * 0.6], [0.36, 1.1, 0.2]) } }
  const tree = (x: number, z: number, s = 1) => { const o = at(x, z, s); add(o, rod(0.09, 0.8), mid, [0, 0.4, 0]); add(o, ball(0.55), clay('#aeb09f'), [0, 1.2, 0], [0, 0, 0], [1, 1.25, 1]) }
  const pine = (x: number, z: number, s = 1) => { const o = at(x, z, s); add(o, rod(0.1, 0.5), mid, [0, 0.2, 0]); for (let i = 0; i < 3; i++) add(o, new T.ConeGeometry(0.72 - i * 0.17, 0.85, 20), clay('#a9ac9b'), [0, 0.75 + i * 0.48, 0]) }
  const house = (x: number, z: number, s = 1, lit = false, turn = 0) => {
    const o = at(x, z, s, turn); add(o, block(1.3, 1.5, 1.1), pale, [0, 0.75, 0])
    const roof = new T.Shape(); roof.moveTo(-0.85, 0); roof.lineTo(0, 0.75); roof.lineTo(0.85, 0); roof.closePath()
    const r = new T.ExtrudeGeometry(roof, { depth: 1.2, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }); r.translate(0, 0, -0.6); add(o, r, stone, [0, 1.5, 0])
    add(o, block(0.3, 0.6, 0.06), mid, [-0.3, 0.32, 0.56])
    add(o, block(0.34, 0.34, 0.06), lit ? new T.MeshBasicMaterial({ color: YELLOW, toneMapped: false }) : mid, [0.28, 0.95, 0.56])
  }
  const lamp = (x: number, z: number, s = 1) => { const o = at(x, z, s); add(o, rod(0.2, 0.08), dark, [0, 0.04, 0]); add(o, rod(0.035, 2), dark, [0, 1, 0]); add(o, new T.ConeGeometry(0.4, 0.45, 32, 1, true), clay('#efeae2', { side: T.DoubleSide }), [0, 2.05, 0]) }
  const desk = (x: number, z: number, s = 1, turn = 0) => { const o = at(x, z, s, turn); add(o, block(1.9, 0.1, 0.9), stone, [0, 1, 0]); for (const a of [-0.82, 0.82]) add(o, block(0.1, 1, 0.8), mid, [a, 0.5, 0]); return o }
  const laptop = (o: T.Group, x: number, y: number) => { add(o, block(0.62, 0.04, 0.42), dark, [x, y, 0]); add(o, block(0.62, 0.42, 0.04), dark, [x, y + 0.2, -0.22], [-0.2, 0, 0]) }
  const bubble = (x: number, y: number, z: number, s: number, m: T.Material, dots = true) => { const o = float(at(x, z, s, x > 0 ? -0.3 : 0.3, y)); add(o, ball(1), m, [0, 0, 0], [0, 0, 0], [1.2, 0.82, 0.42]); add(o, new T.ConeGeometry(0.24, 0.55, 20), m, [x > 0 ? -0.5 : 0.5, -0.82, 0], [0, 0, Math.PI + (x > 0 ? -0.5 : 0.5)]); if (dots) for (const d of [-0.45, 0, 0.45]) add(o, ball(0.11), dark, [d, 0, 0.4]) }
  const steps = (x: number, z: number) => { const o = at(x, z, 1, 0.35); for (let i = 0; i < 4; i++) add(o, block(1.2, 0.36 * (i + 1), 0.42), i % 2 ? stone : pale, [0, 0.18 * (i + 1), -i * 0.42]); return o }

  if (id === 'home') { house(-1.75, -1.7, 1.15, true, 0.25); house(-3.3, -3, 1.4); house(2.5, -2.7, 1.3, false, -0.2); house(0.7, -4.4, 1.35); house(4.6, -3.6, 1.6); house(-5.4, -4, 1.7); tree(1.7, -1.7, 0.9); tree(-2.6, -0.9, 0.7); tree(3.7, -1.6, 1.2); tree(-1, -4, 1.3) }
  if (id === 'start') { // A museum.
    for (const [x, w, h, m] of [[-1.55, 1.2, 1.5, sun], [1.9, 1.5, 1.1, mid], [3.8, 1, 1.4, stone], [-3.5, 1.3, 1, mid]] as const) { const o = at(x, -1.6, 1, 0, 0.45); add(o, block(w, h, 0.12), dark); add(o, block(w - 0.2, h - 0.2, 0.14), m, [0, 0, 0.02]) }
    const v = at(2.1, -0.7); add(v, block(0.6, 1, 0.6), pale, [0, 0.5, 0]); add(v, ball(0.26), mid, [0, 1.24, 0]); add(v, rod(0.12, 0.3, 0.16), mid, [0, 1.55, 0])
    for (const x of [-2.6, 2.9]) { const p = at(x, -0.3); add(p, rod(0.16, 0.06), dark, [0, 0.03, 0]); add(p, rod(0.03, 0.9), dark, [0, 0.45, 0]); add(p, ball(0.07), dark, [0, 0.92, 0]) }
  }
  if (id === 'human') { // A hotel lobby.
    const o = desk(1.9, -1.5, 1.1, -0.15); add(o, block(2, 0.95, 0.1), pale, [0, 0.5, 0.42]); add(o, ball(0.14), dark, [-0.4, 1.08, 0.1], [0, 0, 0], [1, 0.6, 1])
    const c = at(-1.45, -0.5, 1.15, 0.3); add(c, block(0.8, 1.05, 0.36, 0.12), sun, [0, 0.62, 0]); add(c, new T.TorusGeometry(0.16, 0.035, 12, 24, Math.PI), dark, [0, 1.15, 0]); for (const x of [-0.28, 0.28]) { add(c, block(0.05, 1, 0.38), dark, [x, 0.62, 0]); add(c, ball(0.07), dark, [x, 0.06, 0]) }
    plant(-2.6, -1.3, 1.3); lamp(3.4, -1.7, 1.2); plant(4.4, -2, 1.4)
  }
  if (id === 'labor') { // A house being rewired.
    const w = at(-1.2, -1.7); for (let i = -2; i <= 4; i++) add(w, block(0.12, 2.9, 0.16), stone, [i * 0.72, 1.45, 0]); add(w, block(5.4, 0.12, 0.2), stone, [0.7, 2.9, 0]); add(w, block(5.4, 0.12, 0.2), stone, [0.7, 0.06, 0]); add(w, new T.TorusGeometry(0.7, 0.03, 10, 40, Math.PI), dark, [0.35, 1.4, 0.12], [0, 0, 0.4])
    const o = at(-1.6, -0.9, 1, 0.3); for (const x of [-0.28, 0.28]) add(o, rod(0.045, 2.5), mid, [x, 1.22, -0.1], [-0.14, 0, 0]); for (let i = 0; i < 6; i++) add(o, rod(0.035, 0.56), mid, [0, 0.35 + i * 0.36, 0.02 - i * 0.05], [0, 0, Math.PI / 2])
    const b = at(2, -0.4, 1, -0.4); add(b, block(0.8, 0.4, 0.4), dark, [0, 0.22, 0]); add(b, new T.TorusGeometry(0.2, 0.03, 10, 24, Math.PI), mid, [0, 0.42, 0])
  }
  if (id === 'business') { // A corner café.
    const o = at(-0.2, -1.9, 1); add(o, block(5, 1, 0.8), pale, [0, 0.5, 0]); add(o, block(5.2, 0.1, 1), stone, [0, 1.02, 0]); for (const x of [-2.4, 2.4]) add(o, rod(0.06, 2.9), mid, [x, 1.45, 0.4])
    for (let i = 0; i < 9; i++) add(o, block(0.58, 0.07, 1.3), i % 2 ? pale : sun, [-2.32 + i * 0.58, 2.95, 0.35], [0.38, 0, 0])
    for (const x of [1.3, 1.7, 2.05]) add(o, rod(0.12, 0.24, 0.14), dark, [x, 1.2, 0.2]); const bread = clay('#c8a67e'); for (const x of [-1.9, -1.5, -1.1]) add(o, ball(0.2), bread, [x, 1.18, 0.2], [0, 0, 0], [1, 0.65, 0.8])
    plant(2.5, -0.6, 1)
  }
  if (id === 'asking') { bubble(-1.45, 0.95, -0.9, 0.62, sun); bubble(1.75, 1.05, -1.5, 0.5, pale); bubble(-2.8, -0.3, -1.8, 0.5, stone); bubble(3.1, 0.2, -2.2, 0.75, stone); const o = desk(2.4, -1.4, 0.95, -0.3); laptop(o, 0, 1.08); plant(-2.4, -1.1, 1.1) }
  if (id === 'checking') { // A mountain of paper.
    for (const [x, z, n] of [[-1.7, -1.1, 9], [1.9, -1.2, 14], [2.9, -1.8, 7], [-2.9, -1.7, 16], [4, -2.4, 18]]) { const o = at(x, z); for (let i = 0; i < n; i++) add(o, block(0.95, 0.09, 0.7, 0.02), i % 3 ? pale : stone, [Math.sin(i * 5) * 0.05, 0.05 + i * 0.1, 0], [0, Math.sin(i * 7) * 0.16, 0]) }
    const m = float(at(-1.45, -0.7, 1, 0.35, 0.55)); add(m, new T.TorusGeometry(0.5, 0.1, 18, 56), sun); add(m, rod(0.09, 0.8), dark, [0.55, -0.72, 0], [0, 0, 0.65]); add(m, new T.CircleGeometry(0.48, 48), new T.MeshStandardMaterial({ color: '#fff', transparent: true, opacity: 0.3, roughness: 0.1 }))
  }
  if (id === 'safe') { // One dry spot in the rain.
    const u = at(-0.45, -0.35, 1, 0, 0.3); u.rotation.z = 0.1; add(u, new T.SphereGeometry(1.5, 48, 20, 0, Math.PI * 2, 0, Math.PI * 0.36), clay(YELLOW, { side: T.DoubleSide }), [0, 0.1, 0], [0, 0, 0], [1, 0.8, 1]); add(u, rod(0.035, 2.4), dark, [0, 0.1, 0]); add(u, ball(0.06), dark, [0, 1.33, 0])
    for (const [x, y, z, s] of [[-2.4, 1.5, -2, 0.7], [2.1, 1.35, -1.6, 0.6], [4, 1.9, -3, 0.9], [-4.4, 2, -3, 0.9]]) { const o = float(at(x, z, s, 0, y)); for (const [a, b, r] of [[-0.6, 0, 0.5], [0, 0.2, 0.7], [0.65, 0, 0.5]]) add(o, ball(r), mid, [a, b, 0]); for (let i = 0; i < 5; i++) add(o, pill(0.035, 0.2), dark, [-0.7 + i * 0.35, -0.9 - (i % 2) * 0.4, 0]) }
    house(2.3, -2.6, 1.1, false, -0.2); house(-2.8, -3, 1.2, false, 0.2)
  }
  if (id === 'care') { // A living room.
    const o = at(-1.75, -0.9, 1.15, 0.5); add(o, block(1.2, 0.5, 1, 0.14), stone, [0, 0.45, 0]); add(o, block(1.2, 1.2, 0.3, 0.14), stone, [0, 0.95, -0.42]); for (const x of [-0.62, 0.62]) add(o, block(0.26, 0.8, 1, 0.12), mid, [x, 0.5, 0])
    lamp(1.95, -1.3, 1.25); plant(2.9, -0.9, 1.1); const f = at(0.9, -2, 1, 0, 0.5); add(f, block(0.8, 0.6, 0.08), mid); add(f, block(0.62, 0.42, 0.1), pale, [0, 0, 0.02])
  }
  if (id === 'office') {
    const c = at(-1.6, -1, 1.1, 0.25); for (let i = 0; i < 3; i++) { add(c, block(0.95, 0.62, 0.75), i === 1 ? sun : stone, [0, 0.34 + i * 0.66, i === 1 ? 0.22 : 0]); add(c, block(0.3, 0.06, 0.06), dark, [0, 0.42 + i * 0.66, i === 1 ? 0.62 : 0.4]) }
    const o = desk(2.1, -1.2, 1.05, -0.3); laptop(o, -0.2, 1.08); for (let i = 0; i < 5; i++) add(o, block(0.5, 0.05, 0.36, 0.02), pale, [0.6, 1.08 + i * 0.055, 0], [0, Math.sin(i * 4) * 0.2, 0])
    plant(-2.9, -1.3, 1.2); lamp(3.6, -1.8, 1.15)
  }
  if (id === 'plan') { const o = steps(-1.6, -0.7); add(o, rod(0.03, 1.5), dark, [0.2, 2.15, -1.3]); const f = new T.Shape(); f.moveTo(0, 0); f.lineTo(0.85, -0.26); f.lineTo(0, -0.55); f.closePath(); add(o, new T.ExtrudeGeometry(f, { depth: 0.05, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.02 }), sun, [0.23, 2.86, -1.33]); tree(2, -1.6, 1.1); tree(3, -2.4, 1.5); tree(-3.2, -2, 1.3) }
  if (id === 'automation') for (const [x, y, z, s, y1] of [[-1.55, 0.7, -1, 0.62, 1], [1.8, 1, -1.5, 0.5, 0], [2.5, -0.1, -1.5, 0.75, 0], [-2.7, -0.4, -1.4, 0.8, 0], [4.2, 1.2, -2.4, 0.9, 0]]) {
    const o = at(x, z, 1, 0, y), w = new T.Group(); w.name = 'wheel'; o.add(w); const m = y1 ? sun : stone
    add(w, new T.TorusGeometry(s * 0.66, s * 0.22, 16, 44), m); add(w, ball(s * 0.2), dark); for (let i = 0; i < 4; i++) add(w, rod(s * 0.06, s * 1.2), m, [0, 0, 0], [0, 0, (i * Math.PI) / 4]); for (let i = 0; i < 9; i++) { const t = (i / 9) * Math.PI * 2; add(w, block(s * 0.3, s * 0.28, s * 0.34), m, [Math.cos(t) * s * 0.95, Math.sin(t) * s * 0.95, 0], [0, 0, t]) }
  }
  if (id === 'quality') { const o = at(-1.6, -1.1, 1, 0.3, 0.1); for (const [r, m] of [[0.95, pale], [0.7, dark], [0.46, pale], [0.24, sun]] as const) add(o, rod(r, 0.1), m, [0, 0, 0.3 - r * 0.25], [Math.PI / 2, 0, 0]); for (const x of [-0.5, 0.5]) add(o, rod(0.05, 1.9), mid, [x, -1, -0.1], [0, 0, x * 0.3]); const d = desk(2.2, -1.3, 1, -0.3); laptop(d, 0, 1.08); plant(-3, -1.2, 1.2) }
  if (id === 'coach') { const o = at(-1.7, -1.3, 1, 0.25); add(o, block(2, 1.4, 0.1), mid, [0, 1.9, 0]); add(o, block(1.84, 1.24, 0.12), pale, [0, 1.9, 0.02]); for (const x of [-0.7, 0.7]) add(o, rod(0.04, 1.4), dark, [x, 0.65, 0]); for (const [i, h] of [0.3, 0.5, 0.8].entries()) add(o, block(0.24, h, 0.08), stone, [-0.45 + i * 0.42, 1.42 + h / 2, 0.1]); for (const [x, z] of [[1.9, -0.8], [2.8, -1.3], [3.7, -0.9]]) { const c = at(x, z, 1, -0.6); add(c, block(0.7, 0.1, 0.65), stone, [0, 0.62, 0]); add(c, block(0.7, 0.75, 0.1), stone, [0, 1.05, -0.3]); add(c, rod(0.05, 0.6), dark, [0, 0.3, 0]) } }
  if (id === 'creative') { const o = at(-1.6, -1, 1, 0.35); add(o, block(1.25, 1.5, 0.08), pale, [0, 1.75, 0], [-0.1, 0, 0]); for (const x of [-0.5, 0.5]) add(o, rod(0.04, 2.6), mid, [x, 1.2, -0.08], [-0.1, 0, -x * 0.16]); add(o, ball(0.3), stone, [-0.15, 1.9, 0.02], [0, 0, 0], [1, 1, 0.2]); add(o, ball(0.42), mid, [0.2, 1.45, 0.05], [0, 0, 0], [1, 0.7, 0.15]); const p = at(2, -0.9); add(p, rod(0.4, 0.9), stone, [0, 0.45, 0]); add(p, rod(0.14, 0.32, 0.17), dark, [0, 1.06, 0]); for (let i = 0; i < 4; i++) add(p, rod(0.02, 0.6), mid, [-0.06 + i * 0.04, 1.4, 0], [0, 0, -0.25 + i * 0.16]); plant(3, -1.4, 1.2) }
  if (id === 'risk') { const sh = new T.Shape(); sh.moveTo(0, 1); sh.quadraticCurveTo(0.45, 0.75, 0.8, 0.75); sh.quadraticCurveTo(0.85, -0.5, 0, -1); sh.quadraticCurveTo(-0.85, -0.5, -0.8, 0.75); sh.quadraticCurveTo(-0.45, 0.75, 0, 1); const e = new T.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 5, curveSegments: 24 }); e.center(); const o = float(at(-1.6, -1.1, 0.85, 0.35, 0.35)); add(o, e, sun); const d = desk(2.2, -1.3, 1, -0.3); for (let i = 0; i < 8; i++) add(d, block(0.6, 0.05, 0.42, 0.02), pale, [0, 1.08 + i * 0.055, 0], [0, Math.sin(i * 4) * 0.2, 0]); plant(-2.9, -1.4, 1.2) }
  if (id === 'field') { for (const [x, z, s] of [[-1.8, -1.6, 1], [2.1, -1.9, 1.15], [-3.4, -2.8, 1.5], [3.7, -3, 1.6], [-0.6, -4, 1.4], [5.4, -3.8, 1.9]]) pine(x, z, s); const o = at(1.9, -0.5, 1, -0.3); add(o, block(0.9, 0.8, 0.5), pale, [0, 0.42, 0]); add(o, new T.TorusGeometry(0.24, 0.04, 12, 32), dark, [0, 0.45, 0.27]); for (let i = 0; i < 3; i++) add(o, block(0.44, 0.04, 0.03), dark, [0, 0.45, 0.28], [0, 0, (i * Math.PI) / 3]) }
  return g
}
