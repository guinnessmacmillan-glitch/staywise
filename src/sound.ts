/** Small wooden notes, made on the spot. No files to load. */
const KEY = 'staywise:sound'
let on = true
try { on = localStorage.getItem(KEY) !== 'off' } catch { /* Private mode: sound stays on for this visit. */ }
let ctx: AudioContext | null = null

export const soundOn = () => on
export function setSound(v: boolean) {
  on = v
  try { localStorage.setItem(KEY, v ? 'on' : 'off') } catch { /* Fine. */ }
  if (v) play('tap')
}

const tunes = { tap: [[523, 0]], right: [[659, 0], [988, 0.09]], wrong: [[247, 0], [208, 0.12]], win: [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.32]] } as const
export function play(name: keyof typeof tunes) {
  if (!on) return
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
    for (const [hz, wait] of tunes[name]) for (const [k, loud] of [[1, 0.16], [3.9, 0.03]]) { // The high partial makes it sound like a marimba bar.
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + wait
      o.frequency.value = hz * k
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + (k > 1 ? 0.08 : 0.38))
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.4)
    }
  } catch { /* No sound on this device. */ }
}
