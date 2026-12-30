import * as T from 'three'
import { faces, type Mood } from '../faces.ts'
import { worlds } from '../worlds.ts'

export interface Shot { world: string; mood: Mood; wears?: string; level?: number; move?: string }
export interface Box { x: number; y: number; h: number }

const FOV = 30
/** Height in world units that fits Almo, the pedestal's edge and a hat. */
const TALL = 3.5
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
const noise = (x: number, y: number, z: number) => Math.sin(x * 2.1 + z * 1.3) * Math.cos(y * 1.9 + x * 0.7) + 0.5 * Math.sin(x * 4.7 + y * 5.1 + z * 3.9)

/** Soft studio panels to reflect, which is what makes gloss read as gloss. */
function studio(renderer: T.WebGLRenderer) {
  const s = new T.Scene()
  s.background = new T.Color('#0a0c14')
  const panel = (c: string, power: number, w: number, h: number, p: [number, number, number]) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(power), side: T.DoubleSide }))
    m.position.set(...p); m.lookAt(0, 0, 0); s.add(m)
  }
  panel('#ffffff', 7, 5, 2.4, [0, 6, 3]); panel('#a8c8ff', 4, 1.6, 6, [-6, 1, 1]); panel('#ffb0d8', 3.5, 1.4, 6, [6, 0, 0]); panel('#7affea', 2, 4, 1, [0, -4, 4])
  const g = new T.PMREMGenerator(renderer)
  const env = g.fromScene(s, 0.03).texture
  g.dispose()
  return env
}

function rough(g: T.BufferGeometry, amount: number, seed: number) {
  const p = g.attributes.position as T.BufferAttribute
  const v = new T.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    v.multiplyScalar(1 + amount * noise(v.x + seed, v.y - seed, v.z + seed * 2))
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

/** The one material nobody else owns: opal. Almo's core, the shards and the visor use it. */
const opal = (color: string, o: T.MeshPhysicalMaterialParameters = {}) => new T.MeshPhysicalMaterial({
  color, metalness: 0.75, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 620, ...o })
const gloss = (color: string, o: T.MeshPhysicalMaterialParameters = {}) => new T.MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.15, ...o })

function add(parent: T.Object3D, g: T.BufferGeometry, m: T.Material, p: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0], s: [number, number, number] = [1, 1, 1]) {
  const mesh = new T.Mesh(g, m)
  mesh.position.set(...p); mesh.rotation.set(...r); mesh.scale.set(...s); mesh.castShadow = true
  parent.add(mesh)
  return mesh
}

function buildAlmo() {
  const root = new T.Group()
  const shell = gloss('#f4f6fb', { roughness: 0.22 })
  const dark = gloss('#11131c', { roughness: 0.25 })
  const head = new T.Group(); head.position.y = 0.5; root.add(head)
  add(head, new T.SphereGeometry(1, 64, 48), shell, [0, 0, 0], [0, 0, 0], [1.12, 0.88, 0.95])
  add(head, new T.SphereGeometry(1, 64, 48), new T.MeshPhysicalMaterial({ color: '#07080f', roughness: 0.06, clearcoat: 1, iridescence: 0.5, iridescenceIOR: 1.6 }), [0, -0.02, 0.2], [0, 0, 0], [0.93, 0.66, 0.84])

  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 256
  const tex = new T.CanvasTexture(canvas); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4
  // A patch of the visor's own curve, so the face bends with the glass.
  add(head, new T.SphereGeometry(1.004, 40, 24, Math.PI * 0.2, Math.PI * 0.6, Math.PI * 0.25, Math.PI * 0.5),
    new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }), [0, -0.02, 0.2], [0, 0, 0], [0.93, 0.66, 0.84]).castShadow = false

  for (const s of [-1, 1]) {
    add(head, new T.CylinderGeometry(0.24, 0.27, 0.16, 32), dark, [s * 1.12, 0, 0], [0, 0, Math.PI / 2])
    add(head, new T.TorusGeometry(0.17, 0.035, 12, 32), opal('#bcd0ff'), [s * 1.21, 0, 0], [0, Math.PI / 2, 0])
  }
  const antenna = new T.Group(); head.add(antenna)
  add(antenna, new T.CylinderGeometry(0.035, 0.05, 0.34, 12), dark, [0, 1, 0])
  const bulb = new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 1.5 })
  add(antenna, new T.SphereGeometry(0.1, 24, 16), bulb, [0, 1.2, 0])

  const body = new T.Group(); body.position.y = -0.78; root.add(body)
  const points = [[0, -0.62], [0.2, -0.58], [0.4, -0.4], [0.54, -0.1], [0.55, 0.18], [0.42, 0.42], [0.2, 0.52], [0, 0.53]].map(([x, y]) => new T.Vector2(x, y))
  add(body, new T.LatheGeometry(new T.SplineCurve(points).getPoints(40).map(p => (p.x = Math.max(p.x, 0), p)), 56), shell)
  add(body, new T.TorusGeometry(0.21, 0.045, 16, 48), dark, [0, 0.03, 0.5], [-0.05, 0, 0])
  const core = opal('#9ab8ff', { emissiveIntensity: 0.5 })
  const heart = add(body, new T.SphereGeometry(0.18, 40, 28), core, [0, 0.03, 0.48])

  const arms = [-1, 1].map(s => {
    const a = new T.Group(); a.position.set(s * 0.52, -0.52, 0); root.add(a)
    add(a, new T.CapsuleGeometry(0.095, 0.3, 8, 20), shell, [0, -0.24, 0])
    add(a, new T.SphereGeometry(0.15, 28, 20), dark, [0, -0.52, 0])
    return a
  })

  const gear: Record<string, T.Group> = {}
  const put = (id: string, parent: T.Object3D) => { const g = new T.Group(); parent.add(g); g.visible = false; gear[id] = g; return g }
  const amber = gloss('#ffb21a'), red = gloss('#e4362c', { roughness: 0.7, clearcoat: 0.1 }), steel = gloss('#cfd6e4', { metalness: 0.8 })
  const hat = put('field', head)
  add(hat, new T.SphereGeometry(0.98, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), amber, [0, 0.32, -0.02], [-0.08, 0, 0], [1, 0.82, 1])
  add(hat, new T.CylinderGeometry(1.14, 1.14, 0.07, 56), amber, [0, 0.34, 0.07], [-0.08, 0, 0], [0.98, 1, 1.02])
  add(hat, new T.TorusGeometry(0.84, 0.09, 12, 40, Math.PI), amber, [0, 0.32, -0.02], [0, Math.PI / 2, 0])
  const beret = put('creative', head)
  add(beret, new T.SphereGeometry(0.85, 48, 24), red, [0.16, 0.8, -0.05], [0, 0, -0.22], [1.1, 0.3, 1.05])
  add(beret, new T.CapsuleGeometry(0.035, 0.12, 6, 12), red, [0.24, 1.09, -0.05], [0, 0, -0.3])
  const phones = put('automation', head)
  add(phones, new T.TorusGeometry(1.16, 0.075, 16, 64, Math.PI), dark, [0, 0.02, 0], [0, 0, 0], [1.02, 0.95, 1])
  for (const s of [-1, 1]) add(phones, new T.SphereGeometry(0.34, 32, 20), amber, [s * 1.17, -0.02, 0], [0, 0, 0], [0.5, 1, 1])
  const glass = put('quality', arms[1])
  add(glass, new T.TorusGeometry(0.27, 0.05, 16, 40), steel, [0, -1.0, 0.1])
  add(glass, new T.CircleGeometry(0.26, 40), new T.MeshPhysicalMaterial({ color: '#d9f1ff', transparent: true, opacity: 0.35, roughness: 0, iridescence: 1, side: T.DoubleSide }), [0, -1.0, 0.1])
  add(glass, new T.CylinderGeometry(0.045, 0.045, 0.24, 16), dark, [0, -0.63, 0.08])
  const cap = put('coach', head)
  add(cap, new T.SphereGeometry(0.95, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), red, [0, 0.34, -0.06], [-0.1, 0, 0], [1.02, 0.72, 0.98])
  add(cap, new T.CylinderGeometry(0.62, 0.62, 0.05, 40), red, [0, 0.42, 0.82], [0.16, 0, 0], [1.05, 1, 0.95])
  add(cap, new T.SphereGeometry(0.075, 20, 14), shell, [0, 1.02, -0.13])
  const tie = put('risk', body)
  add(tie, new T.OctahedronGeometry(0.1), amber, [0, 0.4, 0.42], [0, 0, 0], [1, 0.8, 0.6])
  add(tie, new T.ConeGeometry(0.13, 0.3, 4), amber, [0, 0.27, 0.5], [0.1, Math.PI / 4, 0], [1, 1, 0.5])

  const ctx = canvas.getContext('2d')!
  const draw = (mood: Mood, open: number, glow: string) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 512, 256)
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.shadowColor = glow; ctx.shadowBlur = 22; ctx.fillStyle = ctx.strokeStyle = '#f2fbff'
    for (const m of faces[mood]) {
      ctx.setTransform(2.56, 0, 0, 2.56 * (m.eye ? open : 1), 0, m.eye ? 2.56 * 44 * (1 - open) : 0)
      const p = new Path2D(m.d)
      if (m.fill) ctx.fill(p); else { ctx.lineWidth = m.w ?? 6; ctx.stroke(p) }
    }
    tex.needsUpdate = true
  }
  return { root, head, body, arms, gear, antenna, bulb, core, heart, draw }
}

const G = 2.4 // Ground depth.

/** What floats or stands around Almo in each world. */
function buildProps(id: string): T.Group {
  const g = new T.Group()
  const w = worlds[id]
  const a = gloss(w.a), b = opal(w.b)
  const float = (o: T.Object3D, x: number, y: number, z: number, spin = 0.3) => { o.position.set(x, y, z); o.userData = { y, spin, off: x * 3 + y }; g.add(o); return o }
  if (id === 'home') for (const [x, y, z, s] of [[-1.9, 1.3, -1.2, 0.34], [2, 0.5, -1.6, 0.42], [-2.5, -0.5, -2, 0.3], [1.5, 2, -2.2, 0.26], [3.4, 1.9, -3, 0.5], [-3.7, 2.2, -3.4, 0.5]]) {
    const o = new T.Group(); add(o, new T.OctahedronGeometry(s, 0), opal('#c9d8ff', { flatShading: true }), [0, 0, 0], [0.3, 0, 0.2], [0.7, 1.4, 0.7]); float(o, x, y, z)
  }
  if (id === 'automation') for (const [x, y, z, s] of [[-1.85, 1.1, -1.3, 0.5], [2, 0.3, -1.5, 0.62], [1.4, 2, -2, 0.36], [-3, -0.4, -2.6, 0.7], [3.8, 2, -3, 0.7]]) {
    const o = new T.Group(); const wheel = new T.Group(); o.add(wheel); wheel.name = 'wheel'
    add(wheel, new T.TorusGeometry(s * 0.7, s * 0.2, 16, 40), a); add(wheel, new T.SphereGeometry(s * 0.26, 24, 16), b)
    for (let i = 0; i < 8; i++) { const t = (i / 8) * Math.PI * 2; add(wheel, new T.BoxGeometry(s * 0.26, s * 0.24, s * 0.28), a, [Math.cos(t) * s, Math.sin(t) * s, 0], [0, 0, t]) }
    float(o, x, y, z, 0).rotation.y = x > 0 ? -0.5 : 0.5
  }
  if (id === 'quality') for (const [x, y, z, s] of [[-1.9, 1, -1.4, 0.55], [2.1, 0.4, -1.7, 0.75], [1.4, 2.1, -2.3, 0.36], [-3.2, -0.2, -2.8, 0.8], [4, 2.2, -3.4, 0.9]]) {
    const o = new T.Group()
    add(o, new T.TorusGeometry(s, s * 0.1, 16, 56), a); add(o, new T.TorusGeometry(s * 0.6, s * 0.05, 12, 48), b); add(o, new T.SphereGeometry(s * 0.2, 28, 20), b); float(o, x, y, z, 0.5)
  }
  if (id === 'coach') for (const [x, y, z, s, k] of [[-1.9, 1.2, -1.2, 0.5, 0], [2, 0.6, -1.5, 0.6, 1], [1.4, 2.1, -2.1, 0.36, 0], [-3.2, -0.2, -2.6, 0.7, 1], [3.9, 2.2, -3.2, 0.8, 0]]) {
    const o = new T.Group(); const m = k ? b : a
    add(o, new T.SphereGeometry(s, 40, 28), m, [0, 0, 0], [0, 0, 0], [1.15, 0.8, 0.5]); add(o, new T.ConeGeometry(s * 0.25, s * 0.5, 20), m, [-s * 0.45, -s * 0.8, 0], [0, 0, Math.PI - 0.5])
    for (const d of [-0.42, 0, 0.42]) add(o, new T.SphereGeometry(s * 0.1, 16, 12), gloss('#1a0f08'), [d * s, 0, s * 0.5]); float(o, x, y, z, 0)
  }
  if (id === 'creative') {
    const hues = ['#ff5fae', '#ffc53d', '#5fd4ff', '#c39bff', '#ff7a5c', '#7dffb8']
    for (const [i, [x, y, z, s]] of ([[-1.8, 1.2, -1.2, 0.36], [2, 0.5, -1.5, 0.34], [1.35, 2, -2, 0.42], [-3, 0, -2.6, 0.5], [3.8, 2.1, -3, 0.6], [-2.4, 2.5, -2.9, 0.3]] as const).entries()) {
      const o = new T.Group(); add(o, i % 2 ? new T.TorusKnotGeometry(s * 0.7, s * 0.24, 90, 14) : rough(new T.SphereGeometry(s, 48, 32), 0.12, i), i % 3 ? gloss(hues[i]) : opal(hues[i])); float(o, x, y, z, 0.5)
    }
  }
  if (id === 'risk') {
    const sh = new T.Shape(); sh.moveTo(0, 1); sh.quadraticCurveTo(0.45, 0.75, 0.8, 0.75); sh.quadraticCurveTo(0.85, -0.5, 0, -1); sh.quadraticCurveTo(-0.85, -0.5, -0.8, 0.75); sh.quadraticCurveTo(-0.45, 0.75, 0, 1)
    for (const [x, y, z, s, k] of [[-1.9, 1.1, -1.3, 0.55, 0], [2.05, 0.5, -1.6, 0.7, 1], [1.4, 2.1, -2.2, 0.36, 0], [-3.3, -0.1, -2.8, 0.8, 1], [4, 2.2, -3.4, 0.9, 0]]) {
      const o = new T.Group(); const e = new T.ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 4, curveSegments: 20 }); e.center()
      add(o, e, k ? b : a, [0, 0, 0], [0, 0, 0], [s, s, s]); float(o, x, y, z, 0.4)
    }
  }
  if (id === 'field') {
    const leaf = gloss('#1f6b62', { roughness: 0.8, clearcoat: 0 }), snow = gloss('#eefaff', { roughness: 0.7, clearcoat: 0.2 }), bark = gloss('#3d2b22', { roughness: 0.9, clearcoat: 0 })
    for (const [x, z, s] of [[-2.1, -1.8, 1], [2.3, -2.2, 1.25], [-3.7, -3.4, 1.6], [3.9, -3.8, 1.8], [-1.5, -4.4, 1.3], [1.5, -5, 1.5], [5.8, -4.6, 2], [-5.8, -4.4, 2]]) {
      const t = new T.Group(); add(t, new T.CylinderGeometry(0.1, 0.14, 0.5, 10), bark, [0, 0.2, 0])
      for (let i = 0; i < 3; i++) { const r = 0.72 - i * 0.17, y = 0.75 + i * 0.5; add(t, new T.ConeGeometry(r, 0.85, 9), leaf, [0, y, 0]); add(t, new T.ConeGeometry(r * 0.72, 0.5, 9), snow, [0, y + 0.19, 0]) }
      t.position.set(x, -G, z); t.scale.setScalar(s); g.add(t)
    }
  }
  return g
}

function dispose(o: T.Object3D) {
  o.traverse(c => { const m = c as T.Mesh; m.geometry?.dispose(); if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => x.dispose()) })
}

/** Poses: left arm, right arm, head tilt, head nod. */
const poses: Record<Mood, [number, number, number, number]> = {
  happy: [0.35, 0.35, 0.05, 0], listen: [0.3, 0.3, 0.2, -0.08], sure: [0.45, 2.3, -0.1, -0.12], oops: [2.35, 2.35, 0, 0.1],
  proud: [2.7, 2.7, 0, -0.16], worried: [0.12, 0.12, 0.12, 0.2], sleep: [0.12, 0.12, 0.24, 0.3],
}

/** Starts the scene. Throws if the device has no WebGL. `place` says where Almo should be, in CSS pixels. */
export function startScene(canvas: HTMLCanvasElement, place: () => Box) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  let quality = Math.min(devicePixelRatio, 2)
  renderer.setPixelRatio(quality)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene()
  scene.environment = studio(renderer)
  scene.environmentIntensity = 0.55
  const camera = new T.PerspectiveCamera(FOV, 1, 0.5, 400)

  const now = { a: new T.Color(), b: new T.Color(), top: new T.Color(), horizon: new T.Color(), rock: new T.Color() }
  const goal = { a: new T.Color(), b: new T.Color(), top: new T.Color(), horizon: new T.Color(), rock: new T.Color() }
  const aim = (id: string, snap = false) => { for (const k of ['a', 'b', 'top', 'horizon', 'rock'] as const) { goal[k].set(worlds[id][k]); if (snap) now[k].copy(goal[k]) } }

  const time = { value: 0 }
  const dim = { value: 1 }
  scene.add(new T.Mesh(new T.SphereGeometry(200, 32, 24), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, uniforms: { top: { value: now.top }, hor: { value: now.horizon }, glow: { value: now.b }, t: time, dim },
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 p; uniform vec3 top, hor, glow; uniform float t, dim;
      float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5); }
      float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){
        vec2 q = vec2(atan(p.x, -p.z), p.y);
        vec3 c = mix(hor, top, smoothstep(-.02, .42, p.y));
        c += hor * .7 * exp(-pow((p.y - .02) * 14., 2.)) * exp(-pow(q.x * 2.4, 2.));
        float band = n(vec2(q.x * 5. + t * .03, q.y * 9. - t * .02)) * n(vec2(q.x * 13. - t * .05, q.y * 4.));
        c += glow * band * band * smoothstep(.02, .2, p.y) * smoothstep(.6, .2, p.y) * .9;
        vec2 s = q * vec2(150., 170.); float star = step(.992, h(floor(s))) * smoothstep(.45, .0, length(fract(s) - .5));
        c += star * smoothstep(.08, .3, p.y) * (.55 + .45 * sin(t * 2. + h(floor(s)) * 90.));
        gl_FragColor = vec4(c * dim, 1.);
        #include <colorspace_fragment>
      }`,
  })))

  // Far ridges, each paler and closer to the sky than the one in front.
  const ridges = [[-46, 9, 0.62], [-32, 6, 0.36], [-20, 3.6, 0.16]].map(([z, tall, mix], k) => {
    const s = new T.Shape(); s.moveTo(-70, -12)
    for (let x = -70; x <= 70; x += 0.7) {
      const peak = Math.abs(Math.sin(x * 0.13 + k * 2.1)) * 0.6 + Math.abs(Math.sin(x * 0.31 + k)) * 0.28 + Math.abs(Math.sin(x * 1.1 + k * 3)) * 0.09
      s.lineTo(x, -G + peak * tall * (0.55 + 0.45 * Math.min(1, Math.abs(x) / 14)))
    }
    s.lineTo(70, -12)
    const m = new T.MeshBasicMaterial(); const mesh = new T.Mesh(new T.ShapeGeometry(s), m); mesh.position.z = z; scene.add(mesh)
    return { m, mix }
  })

  const stone = new T.MeshStandardMaterial({ roughness: 0.92, flatShading: true, envMapIntensity: 0.4 })
  const ground = new T.PlaneGeometry(90, 60, 90, 60); ground.rotateX(-Math.PI / 2)
  const gp = ground.attributes.position as T.BufferAttribute
  for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i); gp.setY(i, 0.28 * noise(x * 0.5, 1, z * 0.5) * Math.min(1, Math.hypot(x, z) / 5)) }
  ground.computeVertexNormals()
  const floor = new T.Mesh(ground, stone); floor.position.y = -G; floor.receiveShadow = true; scene.add(floor)
  const pg = rough(new T.CylinderGeometry(1.25, 1.75, 0.85, 26, 4), 0.045, 3)
  const pedestal = new T.Mesh(pg, stone); pedestal.position.y = -G + 0.4; pedestal.castShadow = pedestal.receiveShadow = true; scene.add(pedestal)
  for (const [x, y, z, s] of [[-3.1, -G, 0.4, 0.8], [3.3, -G, -0.4, 1.05], [-4.8, -G + 0.3, -1.4, 1.6], [5.4, -G + 0.4, -2, 2], [-2, -G, 1.5, 0.35], [2.1, -G, 1.7, 0.42], [-8, -G + 1, -5, 3.2], [8.6, -G + 1.2, -6, 3.6]]) {
    const r = add(scene, rough(new T.IcosahedronGeometry(s, 3), 0.16, s * 7), stone, [x, y, z], [s, x, 0], [1, 1.15, 1]); r.receiveShadow = true
  }
  const ring = add(scene, new T.TorusGeometry(1.02, 0.025, 10, 90), new T.MeshBasicMaterial({ toneMapped: false }), [0, -G + 0.86, 0], [Math.PI / 2, 0, 0]); ring.castShadow = false

  const key = new T.SpotLight('#fff4e6', 130, 40, 0.5, 0.7); key.position.set(3, 7.5, 5.5); key.castShadow = true
  key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 6
  const rimA = new T.PointLight('#fff', 90, 30), rimB = new T.PointLight('#fff', 70, 30), under = new T.PointLight('#fff', 7, 7)
  rimA.position.set(-4.2, 2.2, -2.6); rimB.position.set(4.2, 1.6, -2.4); under.position.set(0, -1.1, 1.3)
  const sky = new T.HemisphereLight('#fff', '#000', 0.9)
  scene.add(key, key.target, rimA, rimB, under, sky)

  const almo = buildAlmo(); scene.add(almo.root)

  const N = 420
  const at = new Float32Array(N * 3); const seed = Array.from({ length: N }, () => Math.random())
  for (let i = 0; i < N; i++) { at[i * 3] = (Math.random() - 0.5) * 18; at[i * 3 + 1] = Math.random() * 10 - G; at[i * 3 + 2] = Math.random() * 13 - 9 }
  const pts = new T.BufferGeometry(); pts.setAttribute('position', new T.BufferAttribute(at, 3))
  const dot = document.createElement('canvas'); dot.width = dot.height = 64
  const dc = dot.getContext('2d')!; const gr = dc.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'transparent'); dc.fillStyle = gr; dc.fillRect(0, 0, 64, 64)
  const pm = new T.PointsMaterial({ size: 0.07, map: new T.CanvasTexture(dot), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.9 })
  const cloud = new T.Points(pts, pm); cloud.frustumCulled = false; scene.add(cloud)

  const CN = 130
  const bits = new T.InstancedMesh(new T.PlaneGeometry(0.11, 0.17), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.4 }), CN)
  bits.visible = false; bits.frustumCulled = false; scene.add(bits)
  const cols = ['#ffffff', '#ffc53d', '#ff6f8f', '#6fd9ff', '#a98bff', '#7dffb8']
  for (let i = 0; i < CN; i++) bits.setColorAt(i, new T.Color(cols[i % cols.length]))
  const fly = Array.from({ length: CN }, () => ({ p: new T.Vector3(), v: new T.Vector3(), r: new T.Euler() }))

  let shot: Shot = { world: 'home', mood: 'sleep' }
  aim('home', true)
  let props = buildProps('home'); scene.add(props)
  let grow = 1
  let leaving: T.Group | null = null
  let spin = 0, hop = -1, shake = -1, party = -1, wake = 0
  let blink = 3, drawn = ''
  const glance = { x: 0, y: 0 }
  const pose: [number, number, number, number] = [...poses.sleep]

  const cur: Box = { x: 0, y: 0, h: 0 }; const from: Box = { x: 0, y: 0, h: 0 }
  let blend = 1, started = false

  const set = (s: Shot) => {
    const old = shot; shot = s
    if (s.world !== old.world) {
      aim(s.world, !started)
      if (leaving) { scene.remove(leaving); dispose(leaving) }
      leaving = props; props = buildProps(s.world); scene.add(props); grow = 0
      if (started) spin = Math.PI * 2
    }
    if (old.mood === 'sleep' && s.mood !== 'sleep') hop = 0
    if (s.move && s.move !== old.move) {
      if (s.move.startsWith('hop')) hop = 0
      if (s.move.startsWith('shake')) shake = 0
      if (s.move.startsWith('party')) {
        hop = 0; spin = Math.PI * 2; party = 0
        for (const f of fly) { f.p.set(0, 0.4, 0); f.v.set((Math.random() - 0.5) * 7, 3 + Math.random() * 5.5, (Math.random() - 0.5) * 5); f.r.set(Math.random() * 6, Math.random() * 6, 0) }
      }
    }
    for (const [id, g] of Object.entries(almo.gear)) g.visible = id === s.wears
    almo.antenna.visible = !['field', 'creative', 'coach'].includes(s.wears ?? '')
    if (calm) once()
  }
  /** Call when the screen changes, so the camera glides to the new spot. Scrolling stays locked to the page. */
  const cut = () => { Object.assign(from, cur); blend = started && !calm ? 0 : 1; if (calm) once() }

  const M = new T.Matrix4(), Q = new T.Quaternion(), ONE = new T.Vector3(1, 1, 1)
  function frame(dt: number, t: number) {
    const w = innerWidth, h = innerHeight
    const k = (rate: number) => 1 - Math.exp(-dt * rate)
    time.value = t
    for (const c of ['a', 'b', 'top', 'horizon', 'rock'] as const) now[c].lerp(goal[c], k(3))
    wake += ((shot.mood === 'sleep' ? 0.16 : 1) - wake) * k(2.4)
    dim.value = 0.35 + wake * 0.65
    for (const r of ridges) r.m.color.copy(now.top).lerp(now.horizon, r.mix).multiplyScalar(dim.value)
    stone.color.copy(now.rock)
    key.intensity = 130 * wake; rimA.color.copy(now.a); rimB.color.copy(now.b); rimA.intensity = 90 * (0.35 + wake * 0.65); rimB.intensity = 70 * wake
    under.color.copy(now.a); under.intensity = 7 * wake; sky.color.copy(now.horizon).lerp(now.a, 0.3); sky.intensity = 1.1 * wake
    scene.environmentIntensity = 0.12 + 0.43 * wake
    ;(ring.material as T.MeshBasicMaterial).color.copy(now.a).multiplyScalar(0.25 + wake * (0.75 + Math.sin(t * 2) * 0.15))
    pm.color.copy(now.b)

    // Almo.
    const target = poses[shot.mood]
    for (let i = 0; i < 4; i++) pose[i] += (target[i] - pose[i]) * k(9)
    const bob = Math.sin(t * 1.7) * 0.05 * wake
    let jump = 0, squash = 0
    if (hop >= 0) { hop += dt * 1.5; const u = Math.min(hop, 1); jump = Math.sin(u * Math.PI) * 0.62; squash = u > 0.8 ? Math.sin((u - 0.8) * 5 * Math.PI) * 0.1 : 0; if (hop > 1) hop = -1 }
    let turn = 0
    if (shake >= 0) { shake += dt * 1.6; turn = Math.sin(shake * 19) * 0.36 * Math.max(0, 1 - shake); if (shake > 1) shake = -1 }
    spin *= Math.exp(-dt * 4.2); if (spin < 0.002) spin = 0
    almo.root.position.y = bob + jump - (1 - wake) * 0.12
    almo.root.scale.set(1 + squash, 1 - squash, 1 + squash)
    almo.root.rotation.y = spin + glance.x * 0.18 + (cur.x > w * 0.6 ? -0.25 : cur.x < w * 0.4 ? 0.25 : 0)
    almo.head.rotation.set(pose[3] + glance.y * 0.2 + Math.sin(t * 1.1) * 0.02, turn + glance.x * 0.35, pose[2] + Math.sin(t * 0.8) * 0.03)
    almo.arms[0].rotation.set(-0.15, 0, -pose[0] - Math.sin(t * 1.7) * 0.05); almo.arms[1].rotation.set(-0.15, 0, pose[1] + Math.sin(t * 1.7 + 1) * 0.05)
    const beat = 0.35 + (shot.level ?? 0) * 0.35 + Math.sin(t * 2.4) * 0.2
    almo.core.emissive.copy(now.a); almo.core.emissiveIntensity = beat * wake; almo.bulb.emissive.copy(now.a); almo.bulb.emissiveIntensity = 1.6 * wake
    almo.heart.scale.setScalar(1 + Math.sin(t * 2.4) * 0.03)
    blink -= dt; if (blink < -0.14) blink = 2.4 + Math.random() * 3.5
    const open = blink < 0 ? Math.max(0.08, Math.abs(blink + 0.07) / 0.07) : 1
    const glow = worlds[shot.world].a
    const id = `${shot.mood}${open.toFixed(1)}${glow}`
    if (id !== drawn) { almo.draw(shot.mood, open, glow); drawn = id }

    grow += (1 - grow) * k(3.4)
    for (const [g, s] of [[props, grow], [leaving, 1 - grow]] as const) if (g) {
      g.visible = s > 0.12; g.scale.setScalar(Math.max(0.001, s)); g.position.y = (s - 1) * 1.6
      for (const o of g.children) if (o.userData.spin !== undefined) { o.position.y = o.userData.y + Math.sin(t * 0.9 + o.userData.off) * 0.13; o.rotation.y += dt * o.userData.spin; const wheel = o.getObjectByName('wheel'); if (wheel) wheel.rotation.z += dt * 0.5 * (o.position.x > 0 ? 1 : -1) }
    }
    if (leaving && grow > 0.98) { scene.remove(leaving); dispose(leaving); leaving = null }

    const kind = worlds[shot.world].drift
    const vy = kind === 'snow' ? -0.75 : kind === 'embers' ? 0.42 : 0.06
    pm.size += ((kind === 'snow' ? 0.13 : 0.07) - pm.size) * k(2)
    for (let i = 0; i < N; i++) {
      at[i * 3] += Math.sin(t * 0.6 + seed[i] * 20) * dt * 0.22
      let y = at[i * 3 + 1] + vy * (0.5 + seed[i]) * dt
      if (y < -G) y += 10; if (y > 10 - G) y -= 10
      at[i * 3 + 1] = y
    }
    pts.attributes.position.needsUpdate = true

    if (party >= 0) {
      party += dt; bits.visible = party < 5
      for (let i = 0; i < CN; i++) { const f = fly[i]; f.v.y -= 5 * dt; f.v.multiplyScalar(Math.exp(-dt * 0.9)); f.p.addScaledVector(f.v, dt); if (f.p.y < -G + 0.1) { f.p.y = -G + 0.1; f.v.set(0, 0, 0) } else { f.r.x += dt * 5; f.r.y += dt * 3 } bits.setMatrixAt(i, M.compose(f.p, Q.setFromEuler(f.r), ONE)) }
      bits.instanceMatrix.needsUpdate = true
      if (party > 5) party = -1
    }

    // Camera: size and place Almo exactly where the page left room for it.
    const p = place()
    blend = Math.min(1, blend + dt / 1.1)
    const e = ease(blend)
    if (!started) Object.assign(from, p)
    cur.x = from.x + (p.x - from.x) * e; cur.y = from.y + (p.y - from.y) * e; cur.h = from.h + (p.h - from.h) * e
    const dist = (TALL * h) / Math.max(60, cur.h) / (2 * Math.tan((FOV * Math.PI) / 360)) * (1 + Math.sin(e * Math.PI) * 0.12)
    camera.aspect = w / h
    camera.position.set(Math.sin(t * 0.17) * 0.3 + glance.x * 0.5, 0.35 + Math.sin(t * 0.23) * 0.12, dist)
    camera.lookAt(0, -0.05, 0)
    camera.setViewOffset(w, h, w / 2 - cur.x, h / 2 - cur.y, w, h)
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
    started = true
  }

  const size = () => { renderer.setSize(innerWidth, innerHeight, false); if (calm) once() }
  let last = 0, raf = 0, slow = 0, stopped = false
  function once() { requestAnimationFrame(() => { if (!stopped) { grow = 1; wake = shot.mood === 'sleep' ? 0.16 : 1; for (const c of ['a', 'b', 'top', 'horizon', 'rock'] as const) now[c].copy(goal[c]); poses[shot.mood].forEach((v, i) => { pose[i] = v }); hop = shake = party = -1; spin = 0; blend = 1; frame(0, 1) } }) }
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
  if (calm) { addEventListener('scroll', once, true) } else { addEventListener('pointermove', look, { passive: true }); raf = requestAnimationFrame(loop) }
  return { set, cut, stop: () => { stopped = true; cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('scroll', once, true); removeEventListener('pointermove', look); renderer.dispose() } }
}
