import * as T from 'three'
import type { Mood } from '../faces.ts'
import { looks, YELLOW, wears } from '../worlds.ts'
import { G, buildAlmo, buildPerson, buildPlace, type Actor } from './build.ts'

export type Cam = 'both' | 'wide' | 'almo' | 'person'
/** `mood` is Almo's. The person answers with their own face unless `feels` says otherwise. */
export interface Shot { place: string; who: string; mood: Mood; feels?: Mood; cam?: Cam; move?: string }
export interface Box { x: number; y: number; h: number }

const FOV = 26
/** Height in world units that fits a person, their hat and their feet. */
const TALL = 3.5
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

/** Left arm, right arm, head tilt, head nod. */
const poses: Record<Mood, [number, number, number, number]> = {
  happy: [0.25, 0.25, 0.05, 0], listen: [0.16, 0.16, 0.14, 0], sure: [0.35, 2.3, -0.1, -0.1], oops: [2.2, 2.2, 0, 0.1],
  proud: [2.6, 2.6, 0, -0.14], worried: [0.1, 0.1, 0.12, 0.16], sleep: [0.1, 0.1, 0.2, 0.26],
}
const answers: Record<Mood, Mood> = { happy: 'happy', listen: 'happy', sure: 'listen', oops: 'happy', proud: 'proud', worried: 'worried', sleep: 'listen' }
/** Where the camera looks, how close it goes, and from which side. */
const cams: Record<Cam, [x: number, y: number, zoom: number, side: number]> = { both: [0.12, 0, 1, 0], wide: [0, 0.25, 0.8, -0.2], almo: [0.95, -0.85, 2, 0.32], person: [-0.4, 0.12, 1.4, -0.24] }

function studio(renderer: T.WebGLRenderer) {
  const s = new T.Scene(); s.background = new T.Color('#b9b3aa')
  const panel = (power: number, w: number, h: number, p: [number, number, number]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color('#fffaf0').multiplyScalar(power), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m) }
  panel(4, 6, 3, [0, 6, 3]); panel(2, 2, 6, [-6, 1, 1]); panel(1.4, 2, 6, [6, 0, 0])
  const g = new T.PMREMGenerator(renderer), env = g.fromScene(s, 0.04).texture
  g.dispose()
  return env
}
const dispose = (o: T.Object3D) => o.traverse(c => { const m = c as T.Mesh; m.geometry?.dispose(); if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => { (x as T.MeshStandardMaterial).map?.dispose(); x.dispose() }) })

/** Starts the scene on a see-through canvas, so the page's own paper is the backdrop. Throws without WebGL. */
export function startScene(canvas: HTMLCanvasElement, place: () => Box) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  let quality = Math.min(devicePixelRatio, 2)
  renderer.setPixelRatio(quality)
  renderer.toneMapping = T.NeutralToneMapping // Keeps the yellow exactly yellow.
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene(); scene.environment = studio(renderer)
  const camera = new T.PerspectiveCamera(FOV, 1, 0.5, 200)

  const floor = new T.Mesh(new T.PlaneGeometry(80, 60), new T.ShadowMaterial({ color: '#4a3d2c', opacity: 0.26 }))
  floor.rotation.x = -Math.PI / 2; floor.position.y = -G; floor.receiveShadow = true; scene.add(floor)
  const key = new T.DirectionalLight('#fff1dc', 2.3); key.position.set(4.5, 7.5, 5.5); key.castShadow = true
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 6, bottom: -4, near: 1, far: 24 })
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.radius = 5
  const fill = new T.DirectionalLight('#e8eefc', 0.5); fill.position.set(-5, 3, 3)
  const glow = new T.PointLight(YELLOW, 0, 9); glow.position.set(-1.3, 0.1, 0.2)
  scene.add(key, fill, glow)

  const almo = buildAlmo(); almo.root.scale.setScalar(0.5); scene.add(almo.root)
  let shot: Shot = { place: 'home', who: 'Priya', mood: 'sleep' }
  let person = buildPerson(looks.Priya); scene.add(person.root)
  let set3d = buildPlace('home'); scene.add(set3d)

  const CN = 110
  const bits = new T.InstancedMesh(new T.PlaneGeometry(0.1, 0.15), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.7 }), CN)
  bits.visible = false; bits.frustumCulled = false; scene.add(bits)
  const cols = [YELLOW, YELLOW, '#ffffff', '#cfc7ba', '#3b3936']
  for (let i = 0; i < CN; i++) bits.setColorAt(i, new T.Color(cols[i % cols.length]))
  const fly = Array.from({ length: CN }, () => ({ p: new T.Vector3(), v: new T.Vector3(), r: new T.Euler() }))

  let grow = 1, leaving: T.Group | null = null, enter = 1, wake = 0
  const play = { hop: -1, shake: -1, party: -1 }
  const live = [{ blink: 3, pose: [...poses.sleep] }, { blink: 4.5, pose: [...poses.listen] }]
  const glance = { x: 0, y: 0 }
  const cam = [...cams.both]
  const cur: Box = { x: 0, y: 0, h: 0 }, from: Box = { x: 0, y: 0, h: 0 }
  let blend = 1, started = false

  const set = (s: Shot) => {
    const old = shot; shot = s
    if (s.place !== old.place) {
      if (leaving) { scene.remove(leaving); dispose(leaving) }
      leaving = set3d; set3d = buildPlace(s.place); scene.add(set3d); grow = 0
    }
    if (s.who !== old.who || s.place !== old.place) { scene.remove(person.root); dispose(person.root); person = buildPerson(looks[s.who] ?? looks.Priya, wears[s.place]); scene.add(person.root); enter = 0 }
    if (old.mood === 'sleep' && s.mood !== 'sleep') play.hop = 0
    if (s.move && s.move !== old.move) {
      if (s.move.startsWith('hop')) play.hop = 0
      if (s.move.startsWith('shake')) play.shake = 0
      if (s.move.startsWith('party')) { play.hop = play.party = 0; for (const f of fly) { f.p.set(0, 0.6, 0); f.v.set((Math.random() - 0.5) * 7, 3 + Math.random() * 5, (Math.random() - 0.5) * 5); f.r.set(Math.random() * 6, Math.random() * 6, 0) } }
    }
    if (calm) once()
  }
  /** Call when the screen changes, so the camera glides to the new spot. Scrolling stays locked to the page. */
  const cut = () => { Object.assign(from, cur); blend = started && !calm ? 0 : 1; if (calm) once() }

  function act(a: Actor, me: (typeof live)[number], mood: Mood, t: number, k: number, off: number, dt: number) {
    const goal = poses[mood]
    for (let i = 0; i < 4; i++) me.pose[i] += (goal[i] - me.pose[i]) * k
    const [l, r, tilt, nod] = me.pose
    let turn = 0
    if (play.shake >= 0) turn = Math.sin(play.shake * 19) * 0.32 * Math.max(0, 1 - play.shake)
    a.head.rotation.set(nod + glance.y * 0.16 + Math.sin(t * 1.1 + off) * 0.02, turn + glance.x * 0.35 + (off ? 0.12 : -0.16), tilt + Math.sin(t * 0.8 + off) * 0.03)
    const wave = mood === 'proud' ? Math.sin(t * 9 + off) * 0.14 : Math.sin(t * 1.7 + off) * 0.04
    a.arms[0].rotation.set(-0.12, 0, -l - wave); a.arms[1].rotation.set(-0.12, 0, r + wave)
    me.blink -= dt; if (me.blink < -0.14) me.blink = 2.4 + Math.random() * 3.5
    a.draw(mood, me.blink < 0 ? Math.max(0.1, Math.abs(me.blink + 0.07) / 0.07) : 1)
  }

  const M = new T.Matrix4(), Q = new T.Quaternion(), ONE = new T.Vector3(1, 1, 1)
  function frame(dt: number, t: number) {
    const w = innerWidth, h = innerHeight
    const k = (rate: number) => 1 - Math.exp(-dt * rate)
    wake += ((shot.mood === 'sleep' ? 0 : 1) - wake) * k(3)
    key.intensity = 0.04 + 2.3 * wake; fill.intensity = 0.1 + 0.4 * wake; scene.environmentIntensity = 0.07 + 0.58 * wake; glow.intensity = (1 - wake) * 26
    floor.material.opacity = 0.05 + 0.21 * wake

    for (const m of ['hop', 'shake'] as const) if (play[m] >= 0) { play[m] += dt * 1.5; if (play[m] > 1) play[m] = -1 }
    enter += (1 - enter) * k(5)
    const jump = (delay: number) => { const u = play.hop < 0 ? 0 : Math.max(0, Math.min(1, (play.hop - delay) / (1 - delay))); return Math.sin(u * Math.PI) }
    act(almo, live[0], shot.mood, t, k(9), 0, dt)
    act(person, live[1], shot.feels ?? answers[shot.mood], t, k(8), 2, dt)
    const j0 = jump(0), j1 = jump(0.18), land = Math.sin(t * 2.1) * 0.008
    almo.root.position.set(1.02, -0.95 + Math.sin(t * 1.7) * 0.03 * wake + j0 * 0.42 - (1 - wake) * 0.05, 0.45); almo.root.rotation.y = -0.22 + glance.x * 0.15
    person.root.position.set(-0.4 - (1 - enter) * 1.4, j1 * 0.24, 0); person.root.rotation.y = 0.1 + glance.x * 0.1 + (1 - enter) * 0.9
    person.root.scale.set(1 - land, 1 + land, 1 - land)

    grow += (1 - grow) * k(3.6)
    for (const [g, s] of [[set3d, grow], [leaving, 1 - grow]] as const) if (g) {
      g.visible = s > 0.02
      // Pieces rise out of the floor one after another, like a stage being set.
      g.children.forEach((o, i) => {
        const u = Math.max(0.001, Math.min(1, s * 1.6 - (i % 7) * 0.1)), size = (o.userData.size ??= o.scale.x)
        o.scale.setScalar(size * u)
        if (o.userData.y !== undefined) o.position.y = o.userData.y + Math.sin(t * 0.9 + o.userData.off) * 0.07
        const wheel = o.getObjectByName('wheel'); if (wheel) wheel.rotation.z += dt * 0.45 * (i % 2 ? 1 : -1)
      })
    }
    if (leaving && grow > 0.98) { scene.remove(leaving); dispose(leaving); leaving = null }

    if (play.party >= 0) {
      play.party += dt; bits.visible = play.party < 5
      for (let i = 0; i < CN; i++) { const f = fly[i]; f.v.y -= 5 * dt; f.v.multiplyScalar(Math.exp(-dt * 0.9)); f.p.addScaledVector(f.v, dt); if (f.p.y < -G + 0.02) { f.p.y = -G + 0.02; f.v.set(0, 0, 0); f.r.x = Math.PI / 2 } else { f.r.x += dt * 5; f.r.y += dt * 3 } bits.setMatrixAt(i, M.compose(f.p, Q.setFromEuler(f.r), ONE)) }
      bits.instanceMatrix.needsUpdate = true
      if (play.party > 5) play.party = -1
    }

    // Camera: put the subject exactly where the page left room for it.
    const p = place()
    blend = Math.min(1, blend + dt / 1.1)
    const e = ease(blend)
    if (!started) Object.assign(from, p)
    cur.x = from.x + (p.x - from.x) * e; cur.y = from.y + (p.y - from.y) * e; cur.h = from.h + (p.h - from.h) * e
    cams[shot.cam ?? 'both'].forEach((v, i) => { cam[i] += (v - cam[i]) * k(2.6) })
    const [cx, cy, zoom, side] = cam
    const dist = (TALL * h) / Math.max(60, cur.h) / zoom / (2 * Math.tan((FOV * Math.PI) / 360)) * (1 + Math.sin(e * Math.PI) * 0.08)
    const yaw = side + Math.sin(t * 0.17) * 0.03 + glance.x * 0.04, up = 0.13 + Math.sin(t * 0.23) * 0.012
    camera.aspect = w / h; camera.far = dist + 60
    camera.position.set(cx + Math.sin(yaw) * dist, cy + up * dist, Math.cos(yaw) * dist)
    camera.lookAt(cx, cy, 0)
    camera.setViewOffset(w, h, w / 2 - cur.x, h / 2 - cur.y, w, h)
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
    started = true
  }

  const size = () => { renderer.setSize(innerWidth, innerHeight, false); if (calm) once() }
  let last = 0, raf = 0, slow = 0, stopped = false
  function once() { requestAnimationFrame(() => { if (stopped) return; grow = enter = blend = 1; wake = shot.mood === 'sleep' ? 0 : 1; play.hop = play.shake = play.party = -1; cams[shot.cam ?? 'both'].forEach((v, i) => { cam[i] = v }); live[0].pose = [...poses[shot.mood]]; live[1].pose = [...poses[shot.feels ?? answers[shot.mood]]]; frame(0, 1) }) }
  const loop = (ms: number) => {
    raf = requestAnimationFrame(loop)
    const gap = (ms - last) / 1000; last = ms
    if (document.hidden) return
    // Drop resolution, not smoothness, on phones that cannot keep up.
    slow = gap > 0.03 && gap < 0.5 ? slow + 1 : Math.max(0, slow - 0.5)
    if (slow > 45 && quality > 0.8) { quality = Math.max(0.8, quality * 0.75); renderer.setPixelRatio(quality); size(); slow = 0 }
    frame(Math.min(gap, 0.05), ms / 1000)
  }
  const look = (e: PointerEvent) => { glance.x = (e.clientX / innerWidth) * 2 - 1; glance.y = (e.clientY / innerHeight) * 2 - 1 }
  size(); addEventListener('resize', size)
  if (calm) addEventListener('scroll', once, true); else { addEventListener('pointermove', look, { passive: true }); raf = requestAnimationFrame(loop) }
  return { set, cut, stop: () => { stopped = true; cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('scroll', once, true); removeEventListener('pointermove', look); renderer.dispose() } }
}
