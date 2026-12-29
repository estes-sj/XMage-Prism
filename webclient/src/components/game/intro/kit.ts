/** What the game start and game end animations share: easing, the engraved gold ring, runes and the sound helpers. */

export const TAU = Math.PI * 2
export const MANA: Record<string, string> = { W: '#f3ecd0', U: '#3f86d4', B: '#4a3f4f', R: '#e0553a', G: '#3f9a5a' }
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const pr = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
export const eOut = (x: number) => 1 - (1 - x) ** 3
export const eIn = (x: number) => x ** 3
export const eIO = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2)
export const eBack = (x: number) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k

/** a seeded random source, so every run draws the same particles */
export function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

export const GRID = [[-0.5, -0.5], [0, -0.5], [0.5, -0.5], [-0.5, 0], [0, 0], [0.5, 0], [-0.5, 0.5], [0, 0.5], [0.5, 0.5]]
/** rune glyphs as strokes between points of a 3 by 3 grid */
export function makeRunes(rnd: () => number, count: number): number[][][] {
  return Array.from({ length: count }, () => {
    const segs = [[1, 7]]
    const k = 1 + ((rnd() * 3) | 0)
    for (let j = 0; j < k; j++) {
      const a = (rnd() * 9) | 0
      const b = (rnd() * 9) | 0
      if (a !== b) segs.push([a, b])
    }
    return segs
  })
}

export function drawRune(g: CanvasRenderingContext2D, segs: number[][], rs: number) {
  g.beginPath()
  for (const [p, q] of segs) {
    g.moveTo(GRID[p][0] * rs * 0.7, GRID[p][1] * rs)
    g.lineTo(GRID[q][0] * rs * 0.7, GRID[q][1] * rs)
  }
  g.stroke()
}

/** an engraved metal ring: dark groove, gold (or steel) gradient, light edge */
export function goldStroke(g: CanvasRenderingContext2D, x: number, y: number, r: number, w: number, a0: number, a1: number, alpha: number, steel = false) {
  const gr = g.createLinearGradient(x - r, y - r, x + r, y + r)
  ;(steel ? ['#f2f5f8', '#9aa3ad', '#3b4148', '#c3cad2', '#f2f5f8'] : ['#fff4cf', '#d8a63f', '#7a5418', '#e2b764', '#fff4cf']).forEach((c, k) => gr.addColorStop(k / 4, c))
  g.globalAlpha = alpha
  g.lineCap = 'round'
  g.strokeStyle = 'rgba(16,10,2,.85)'
  g.lineWidth = w + 2.5
  g.beginPath()
  g.arc(x, y, r, a0, a1)
  g.stroke()
  g.strokeStyle = gr
  g.lineWidth = w
  g.beginPath()
  g.arc(x, y, r, a0, a1)
  g.stroke()
  g.strokeStyle = 'rgba(255,248,228,.48)'
  g.lineWidth = Math.max(0.6, w * 0.25)
  g.beginPath()
  g.arc(x, y, r - w * 0.2, a0, a1)
  g.stroke()
  g.globalAlpha = 1
}

/** A canvas filling its parent at the screen's pixel density (at most 2). */
export function fitCanvas(c: HTMLCanvasElement, w: number, h: number, most = 2) {
  const dpr = Math.min(most, devicePixelRatio || 1)
  c.width = Math.round(w * dpr)
  c.height = Math.round(h * dpr)
  return dpr
}

/** Runs draw(t) every frame from `from` to `end` seconds at the given speed; returns a control to jump ahead or stop. */
export function timeline(end: number, speed: number, draw: (t: number) => void, done: () => void) {
  let t = 0
  let last = performance.now()
  let raf = 0
  let running = true
  /** how far the scene is behind the clock on the wall */
  let behind = 0
  const frame = (now: number) => {
    if (!running) return
    // a hitch holds the picture for a moment, but a device that is always slow still ends the scene in its time
    const dt = Math.min(0.5, (now - last) / 1000)
    const step = Math.max(Math.min(0.05, dt), behind + dt - 0.5)
    behind += dt - step
    t = Math.min(end, t + step * speed)
    last = now
    draw(t)
    if (t >= end) {
      running = false
      done()
    } else raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
  return {
    get t() {
      return t
    },
    jump(to: number) {
      t = Math.max(t, to)
    },
    stop() {
      running = false
      cancelAnimationFrame(raf)
    },
  }
}

// ---------- sound ----------

interface Assets { nb: AudioBuffer; ir: AudioBuffer; curve: Float32Array<ArrayBuffer> }
const made = new WeakMap<BaseAudioContext, Assets>()
function assets(ac: BaseAudioContext): Assets {
  let a = made.get(ac)
  if (a) return a
  const sr = ac.sampleRate
  const nb = ac.createBuffer(1, sr * 2, sr)
  const d = nb.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  // a 3 s hall: decaying filtered noise
  const ir = ac.createBuffer(2, sr * 3, sr)
  for (let c = 0; c < 2; c++) {
    const x = ir.getChannelData(c)
    let lp = 0
    for (let i = 0; i < x.length; i++) {
      lp += 0.35 * (Math.random() * 2 - 1 - lp)
      x[i] = lp * (1 - i / x.length) ** 3.2
    }
  }
  const curve = new Float32Array(1024)
  for (let i = 0; i < 1024; i++) curve[i] = Math.tanh((i / 511.5 - 1) * 3.5)
  a = { nb, ir, curve }
  made.set(ac, a)
  return a
}

/**
 * The building blocks of a score: everything goes through one compressor and a hall into `bus`. Times are in seconds of
 * the animation; `from` skips what came before it (after a skip) and `sp` follows the animation speed. `hall` is the
 * reverb return of this one score.
 */
export function mixer(ac: BaseAudioContext, out: AudioNode, t0: number, sp: number, from: number, hall = 0.55) {
  const A = assets(ac)
  const at = (s: number) => t0 + Math.max(0, s - from) / sp
  const live = (s: number) => s >= from
  const bus = ac.createGain()
  bus.connect(out)
  const comp = ac.createDynamicsCompressor()
  comp.threshold.value = -12
  comp.knee.value = 8
  comp.ratio.value = 4
  comp.attack.value = 0.004
  comp.release.value = 0.22
  const mix = ac.createGain()
  mix.gain.value = 0.9
  comp.connect(mix).connect(bus)
  const dry = ac.createGain()
  dry.connect(comp)
  const rev = ac.createConvolver()
  rev.buffer = A.ir
  const wet = ac.createGain()
  wet.gain.value = hall
  rev.connect(wet).connect(comp)
  const gain = (v = 0) => {
    const g = ac.createGain()
    g.gain.value = v
    return g
  }
  const panner = (): AudioNode & { pan?: AudioParam } => ac.createStereoPanner()
  const route = (node: AudioNode, d = 1, w = 0, pan = 0) => {
    let o = node
    if (pan) {
      const p = ac.createStereoPanner()
      p.pan.value = clamp(pan, -1, 1)
      node.connect(p)
      o = p
    }
    if (d) o.connect(gain(d)).connect(dry)
    if (w) o.connect(gain(w)).connect(rev)
  }
  const osc = (type: OscillatorType, f: number, s: number, dur: number) => {
    const o = ac.createOscillator()
    o.type = type
    o.frequency.value = f
    o.start(at(s))
    o.stop(at(s + dur))
    return o
  }
  const noise = (s: number, dur: number) => {
    const b = ac.createBufferSource()
    b.buffer = A.nb
    b.loop = true
    b.start(at(s), Math.random())
    b.stop(at(s + dur))
    return b
  }
  const filt = (type: BiquadFilterType, f: number, q = 0.7) => {
    const b = ac.createBiquadFilter()
    b.type = type
    b.frequency.value = f
    b.Q.value = q
    return b
  }
  const hitEnv = (g: GainNode, s: number, peak: number, dec: number, att = 0.004) => {
    g.gain.setValueAtTime(0, at(s))
    g.gain.linearRampToValueAtTime(peak, at(s) + att)
    g.gain.setTargetAtTime(0, at(s) + att, dec / 3)
  }
  const ping = (f: number, s: number, peak: number, dec: number, pan: number, w = 0.8) => {
    const g = gain()
    osc('sine', f, s, dec + 0.2).connect(g)
    osc('sine', f * 2.003, s, dec + 0.2).connect(gain(0.25)).connect(g)
    hitEnv(g, s, peak, dec)
    route(g, 0.7, w, pan)
  }
  const bell = (f: number, s: number, peak: number, dec: number, pan: number) => {
    const car = osc('sine', f, s, dec + 0.3)
    const mod = osc('sine', f * 1.4, s, dec + 0.3)
    const mg = gain()
    mg.gain.setValueAtTime(f * 3, at(s))
    mg.gain.setTargetAtTime(f * 0.2, at(s), dec / 4)
    mod.connect(mg).connect(car.frequency)
    const g = gain()
    car.connect(g)
    hitEnv(g, s, peak, dec, 0.002)
    route(g, 0.8, 0.7, pan)
  }
  /** the trailer hit: sub kick, clipped thump, noise crack and an inharmonic metal ring */
  const strike = (s: number, kick: number, crack: number, metal: number) => {
    const k = osc('sine', 140, s, 1.6)
    const kg = gain()
    k.frequency.setValueAtTime(140, at(s))
    k.frequency.exponentialRampToValueAtTime(32, at(s + 0.35))
    k.connect(kg)
    hitEnv(kg, s, kick, 1.3, 0.002)
    route(kg, 1, 0.15)
    const b = osc('triangle', 90, s, 0.6)
    const ws = ac.createWaveShaper()
    const bg = gain()
    b.frequency.exponentialRampToValueAtTime(45, at(s + 0.25))
    ws.curve = A.curve
    b.connect(ws).connect(bg)
    hitEnv(bg, s, 0.35, 0.35)
    route(bg, 1, 0.2)
    const cg = gain()
    noise(s, 0.25).connect(filt('highpass', 1500, 0.8)).connect(cg)
    hitEnv(cg, s, crack, 0.09, 0.001)
    route(cg, 1, 0.8)
    ;[180, 487, 731, 1043, 1419, 2213].forEach((f, j) => {
      const g = gain()
      osc('sine', f, s, 2.8).connect(g)
      hitEnv(g, s, metal / (1 + j * 0.3), 2.2 - j * 0.2)
      route(g, 0.5, 1, j % 2 ? 0.3 : -0.3)
    })
  }
  return { ac, at, live, bus, gain, panner, route, osc, noise, filt, hitEnv, ping, bell, strike, curve: A.curve }
}

/** Fades a playing score out over `sec` seconds and lets it go. */
export function fadeOut(ac: BaseAudioContext, bus: GainNode | null, sec = 0.12) {
  if (!bus) return
  const g = bus.gain
  const now = ac.currentTime
  g.cancelScheduledValues(now)
  g.setValueAtTime(g.value, now)
  g.linearRampToValueAtTime(0, now + sec)
  setTimeout(() => bus.disconnect(), sec * 1000 + 300)
}
