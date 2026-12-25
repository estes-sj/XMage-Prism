/*
 * The sounds of the table's effects, the opening and the endings. They are richer than the pack in synth.ts (bowed
 * strings, brass, choirs) and take up to a second each to compute, so they are made in a worker (made.ts), in stereo
 * at half the usual rate: nothing in them lies above 5 kHz.
 */
export const RATE = 22050
const SR = RATE
const TAU = Math.PI * 2
const N = { C2: 65.4, D2: 73.4, F2: 87.3, G2: 98, A2: 110, C3: 130.8, D3: 146.8, Eb3: 155.6, F3: 174.6, G3: 196, Ab3: 207.7, A3: 220, B3: 246.9, C4: 261.6, D4: 293.7, E4: 329.6, G4: 392, A4: 440, B4: 493.9, D5: 587.3, E5: 659.3, G5: 784 }
type Env = (k: number, u: number) => number
type Hz = number | ((k: number) => number)
let L = new Float32Array(0)
let R = new Float32Array(0)

const cl = (v: number) => Math.max(-1, Math.min(1, v))
const nz = () => Math.random() * 2 - 1
/** adds `f`, a function of its own seconds, from `at` s for `len` s */
function put(at: number, len: number, pan: number, f: (u: number) => number) {
  const o = Math.round(at * SR)
  const n = Math.min(Math.round(len * SR), L.length - o)
  const l = Math.sqrt((1 - cl(pan)) / 2)
  const r = Math.sqrt((1 + cl(pan)) / 2)
  for (let i = 0; i < n; i++) {
    const v = f(i / SR) * Math.min(1, (n - i) / 200)
    L[i + o] += v * l
    R[i + o] += v * r
  }
}
const lp = () => {
  let y = 0
  return (x: number, hz: number) => (y += (1 - Math.exp((-TAU * hz) / SR)) * (x - y))
}
/** a resonance at `fr`, `bw` Hz wide */
const reson = () => {
  let a = 0
  let b = 0
  return (x: number, fr: number, bw: number) => {
    const r = Math.exp((-Math.PI * bw) / SR)
    const y = x * (1 - r) + 2 * r * Math.cos((TAU * fr) / SR) * a - r * r * b
    b = a
    a = y
    return y
  }
}
/** noise through a moving band: air, fire, water, stone */
function air(at: number, len: number, lo: Hz, hi: Hz, env: Env, v = 1, pan = 0) {
  const [a, b, c] = [lp(), lp(), lp()]
  const of = (h: Hz, k: number) => (typeof h === 'function' ? h(k) : h)
  put(at, len, pan, (u) => {
    const k = u / len
    const x = nz()
    const f = of(hi, k)
    return c(b(x - a(x, of(lo, k)), f), f) * env(k, u) * v * 2
  })
}
/** a drum: skin, body and a little stick */
function drum(at: number, f: number, v = 1, len = 0.9, pan = 0) {
  const n = lp()
  put(at, len, pan, (u) => Math.tanh((Math.sin(TAU * (f * u + (f * 0.9 * (1 - Math.exp(-u * 26))) / 26)) * Math.exp((-u * 5) / len) + 0.4 * Math.sin(TAU * f * 1.6 * u) * Math.exp(-u * 16) + n(nz(), 900) * Math.exp(-u * 60) * 1.6) * 1.5) * v * Math.min(1, u / 0.002))
}
/** a plucked string */
function pluck(at: number, f: number, v = 0.5, len = 1.6, soft = 0.5, pan = 0) {
  const n = Math.round(SR / f)
  const b = new Float32Array(n)
  let y = 0
  for (let i = 0; i < n; i++) b[i] = y += (nz() - y) * (0.3 + 0.6 * (1 - soft))
  const dc = b.reduce((q, x) => q + x, 0) / n
  let m = 0
  for (let i = 0; i < n; i++) m = Math.max(m, Math.abs((b[i] -= dc)))
  let i = 0
  put(at, len, pan, () => {
    const j = i % n
    const o = b[j] / m
    b[j] = (b[j] + b[(j + 1) % n]) * 0.5 * 0.9975
    i++
    return o * v
  })
}
/** a struck wooden or bronze body */
function bar(at: number, f: number, v = 0.5, dec = 3, bronze = 0, pan = 0) {
  const parts = bronze ? [[1, 1, 1], [2, 0.5, 1.4], [2.4, 0.35, 1.7], [3, 0.2, 2.4], [4.5, 0.1, 4]] : [[1, 1, 1], [4, 0.22, 6]]
  put(at, Math.min(5, 6 / dec), pan, (u) => parts.reduce((s, [m, a, d]) => s + Math.sin(TAU * f * m * u) * a * Math.exp(-u * dec * d), 0) * v * Math.min(1, u / 0.003))
}
interface Bow { v?: number; hz?: number; att?: number; rel?: number; open?: number; form?: number[]; vib?: number; bend?: number }
/** bowed strings, brass or a choir (`form` its vowel): detuned saws through a filter that opens and closes */
function swell(at: number, len: number, fs: number[], { v = 0.2, hz = 1200, att = 0.25, rel = 0.5, open = 0, form, vib = 0.004, bend = 0 }: Bow = {}) {
  fs.forEach((f, q) => [-1, 0, 1].forEach((d) => {
    const [a, b] = [lp(), lp()]
    const [c1, c2, c3] = [reson(), reson(), reson()]
    let ph = Math.random()
    put(at, len, d * 0.5 + (q % 2 ? 0.15 : -0.15), (u) => {
      const env = Math.min(1, u / att) * Math.min(1, (len - u) / rel)
      ph += (f * (1 + d * 0.0035 + vib * Math.sin(TAU * 5.1 * u + q + d) * Math.min(1, u) + bend * (u / len))) / SR
      const x = 2 * (ph % 1) - 1
      if (form) return (c1(x, form[0], 90) * 5 + c2(x, form[1], 120) * 3 + c3(x, form[2], 200)) * env * v
      const h = hz * (0.45 + 0.55 * env) * (1 + open * Math.exp(-u * 4))
      return b(a(x, h), h) * env * v
    })
  }))
}
const AH = [650, 1080, 2500]
const OO = [330, 700, 2200]
const choir = (at: number, len: number, fs: number[], o: Bow = {}) => swell(at, len, fs, { form: AH, att: 0.35, rel: 0.7, v: 0.13, ...o })
const brass = (at: number, len: number, fs: number[], o: Bow = {}) => swell(at, len, fs, { hz: 1500, att: 0.04, rel: 0.16, open: 0.8, v: 0.24, vib: 0.002, ...o })
/** many small knocks: crackle, gravel, ice */
function grains(at: number, len: number, n: number, lo: number, hi: number, dec: number, v = 0.4, env = (k: number) => 1 - k) {
  for (let i = 0; i < n; i++) {
    const k = Math.random()
    const f = lo * (hi / lo) ** Math.random()
    put(at + k * len, 5 / dec, Math.random() * 1.6 - 0.8, (u) => (Math.sin(TAU * f * u) * 0.6 + nz() * 0.4) * Math.exp(-u * dec) * v * env(k))
  }
}
const fall = (p = 2): Env => (k) => (1 - k) ** p * Math.min(1, k * 60)
const arch = (k: number) => Math.sin(Math.PI * Math.min(1, k)) ** 1.5
const rise: Env = (k) => k ** 2.5 * Math.min(1, (1 - k) * 25)
function sub(at: number, a: number, b: number, len: number, v = 0.8) {
  let ph = 0
  put(at, len, 0, (u) => {
    ph += (b + (a - b) * Math.exp((-u * 7) / len)) / SR
    return Math.tanh(Math.sin(TAU * ph) * 1.6) * Math.exp((-u * 4) / len) * Math.min(1, u / 0.004) * v
  })
}
/** the throat of something large */
function growl(at: number, len: number, f: number, v = 0.5, forms = [420, 900, 2100], bend = -0.35) {
  for (const d of [0.985, 1.014, 0.5]) {
    let ph = 0
    const [a, b, w] = [reson(), reson(), lp()]
    put(at, len, d > 1 ? 0.3 : -0.3, (u) => {
      const k = u / len
      ph += (f * d * (1 + bend * k + 0.4 * w(nz(), 30))) / SR
      const x = (2 * (ph % 1) - 1) * (0.7 + 0.3 * Math.sin(TAU * 27 * u)) + nz() * 0.25
      return Math.tanh((a(x, forms[0] * (1 + 0.5 * arch(k)), 130) * 7 + b(x, forms[1] * (1 + 0.3 * arch(k)), 190) * 5) * 1.3) * Math.sin(Math.PI * Math.min(1, k * 1.05 + 0.02)) ** 0.7 * v
    })
  }
}

/** each sound: its length in seconds and what plays in it */
const SOUNDS = {
  fire: [2.6, () => { air(0.2, 0.7, 200, (k) => 500 + 2200 * k, rise, 0.9); sub(0.85, 120, 34, 1.2, 0.9); air(0.85, 1.5, 90, (k) => 3200 * (1 - k) + 300, fall(1.6), 1.6); grains(1, 1.5, 60, 500, 2400, 160, 0.3) }],
  ice: [2.9, () => { for (let i = 0; i < 9; i++) bar(0.05 + i * 0.045, 700 + i * 70, 0.07, 7, 0, i / 5 - 0.8); for (let i = 0; i < 9; i++) { air(0.52 + i * 0.05, 0.28, 900, 3800, arch, 0.35, i / 5 - 0.8); drum(0.82 + i * 0.05, 210 + i * 14, 0.22, 0.14, 0.2) } air(1, 0.8, 1500, 4200, (k) => 0.5 * arch(k), 0.35); drum(1.85, 80, 0.7, 0.4); grains(1.85, 0.75, 80, 900, 3400, 45, 0.24) }],
  thorns: [2.7, () => { sub(0.1, 60, 34, 0.9, 0.6); grains(0.1, 1, 60, 90, 420, 55, 0.5, () => 1); for (let i = 0; i < 6; i++) air(0.35 + i * 0.13, 0.2, 240, 1300 + i * 90, arch, 0.8, i % 2 ? 0.6 : -0.6); drum(1.15, 95, 0.8, 0.5); for (let i = 0; i < 5; i++) drum(1.15 + i * 0.055, 340 - i * 38, 0.35, 0.12, i / 3 - 0.6); air(1.2, 0.9, 1200, 3200, fall(3), 0.35) }],
  shadow: [2.9, () => { swell(0, 2.5, [N.C2, N.C2 * 1.06, N.G2], { hz: 380, att: 0.8, rel: 1.2, v: 0.5, bend: -0.1 }); air(0.1, 1.5, 250, (k) => 700 + 900 * k, rise, 0.9); choir(0.4, 1.9, [N.C3, N.Eb3, 185], { form: OO, v: 0.15, bend: -0.08 }); sub(1, 80, 28, 1.4, 0.8); air(1.05, 1.4, 120, (k) => 1300 * (1 - k) + 150, fall(2), 0.8) }],
  light: [2.8, () => { choir(0, 1.9, [N.C4, N.E4, N.G4], { att: 0.55, v: 0.12 }); sub(0.7, 105, 38, 1, 0.8); air(0.45, 0.3, 700, 4000, rise, 0.7); bar(0.7, N.C4, 0.35, 1.5, 1); bar(0.71, N.G4, 0.22, 1.7, 1, 0.4); grains(0.8, 1.2, 24, 900, 2100, 30, 0.07) }],
  wipeFire: [3, () => { air(0, 2.8, 70, (k) => 500 + 2600 * Math.sin(Math.PI * k), arch, 2.2, -0.2); sub(0.35, 75, 30, 2, 0.9); swell(0.1, 2.4, [N.C2, N.G2], { hz: 500, att: 0.9, rel: 1, v: 0.35 }); grains(0.3, 2.3, 130, 400, 2300, 150, 0.3, (k) => Math.sin(Math.PI * k)) }],
  wipeFlood: [3.1, () => { air(0, 2.9, (k) => 300 - 220 * k, (k) => 900 + 2600 * Math.sin(Math.PI * k ** 1.3), (k) => Math.sin(Math.PI * k ** 1.3), 2.1); sub(0.7, 62, 30, 1.8, 0.8); for (let i = 0; i < 26; i++) { const f = 240 + Math.random() * 420; put(0.7 + Math.random() * 1.9, 0.12, Math.random() * 1.6 - 0.8, (u) => Math.sin(TAU * (f * u + f * 2.6 * u * u)) * Math.sin(Math.PI * Math.min(1, u / 0.12)) * 0.16) } }],
  wipeLight: [3.2, () => { choir(0, 2.8, [N.C3, N.G3, N.C4, N.E4], { att: 1, rel: 1.2, v: 0.13 }); for (let i = 0; i < 6; i++) { bar(0.35 + i * 0.14, [N.C4, N.E4, N.G4, N.B4, N.D5, N.E5][i], 0.26, 1.3, 1, i / 3 - 0.8); drum(0.35 + i * 0.14, 90, 0.35, 0.35) } air(0.9, 2, 500, 3200, arch, 0.4) }],
  wipeVoid: [3.1, () => { swell(0, 2.2, [N.C2, N.C2 * 1.03, 92.5], { hz: 420, att: 1.4, rel: 0.1, v: 0.6, bend: 0.5 }); air(0.1, 2.05, 150, (k) => 300 + 3300 * k ** 2, rise, 1.7); sub(2.2, 130, 24, 0.9, 1.1); air(2.2, 0.8, 80, (k) => 2600 * (1 - k) + 200, fall(2), 1.4) }],
  charge: [2.9, () => { for (let i = 0; i < 11; i++) { pluck(i * 0.15, 110 * 2 ** ([0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24][i] / 12), 0.35, 1.1, 0.7, i % 2 ? 0.6 : -0.6); drum(i * 0.15, 70 + i * 5, 0.16 + i * 0.03, 0.25) } swell(0.2, 1.8, [N.A2, 164.8], { hz: 900, att: 1.6, rel: 0.05, v: 0.35 }); sub(2, 120, 30, 0.9, 1); brass(2, 0.8, [N.A2, N.A3, N.E4], { rel: 0.6 }); air(2, 0.8, 100, 2600, fall(2), 1.1) }],
  auraChain: [2.6, () => { for (let i = 0; i < 16; i++) { bar(0.2 + i * 0.047, 520 + Math.random() * 520, 0.09, 26, 1, Math.random() - 0.5); drum(0.2 + i * 0.047, 260, 0.1, 0.06) } drum(0.97, 105, 0.9, 0.5); bar(0.97, 196, 0.4, 3.5, 1); bar(0.99, 330, 0.18, 6, 1); bar(1.13, 247, 0.2, 9, 1) }],
  auraWild: [2.5, () => { air(0.1, 1, 120, (k) => 600 + 1600 * k, rise, 1); drum(0.2, 70, 0.5); drum(0.45, 70, 0.6); drum(0.7, 78, 0.8); growl(0.98, 1.1, 82, 0.7); pluck(1, N.D3, 0.5, 1.5, 0.4) }],
  auraWings: [2.8, () => { for (let i = 0; i < 6; i++) pluck(0.2 + i * 0.09, [N.C4, N.E4, N.G4, N.B4, N.D5, N.G5][i], 0.28, 1.8, 0.85, i / 3 - 0.8); choir(0.4, 1.9, [N.C4, N.G4], { v: 0.1 }); for (const a of [0.75, 1.3, 1.85]) air(a, 0.42, 130, 900, arch, 0.9) }],
  dragon: [3.4, () => { for (const a of [0, 0.4]) air(a, 0.38, 70, 620, arch, 1.5); growl(0.35, 1.4, 74, 1, [480, 1050, 2100], -0.4); air(0.5, 1, 160, (k) => 900 + 1900 * Math.sin(Math.PI * k), arch, 1.3); sub(1.25, 105, 26, 1.5, 1.1); drum(1.25, 58, 0.9, 1); grains(1.3, 1.7, 60, 400, 2000, 150, 0.22) }],
  angel: [3.5, () => { choir(0, 3, [N.G3, N.D4, N.G4, N.B4], { att: 0.9, rel: 1.3, v: 0.13 }); [N.G4, N.B4, N.D5, N.G5, N.D5].forEach((f, i) => pluck(0.35 + i * 0.2, f, 0.24, 2, 0.85, i / 3 - 0.7)); air(0.8, 0.8, 180, 800, arch, 0.6); drum(1.5, 80, 0.45, 0.8); bar(1.5, N.G3, 0.28, 1.2, 1) }],
  undead: [3.3, () => { swell(0, 2.8, [N.C2, 69.3], { hz: 260, att: 0.8, rel: 1, v: 0.6 }); grains(0.2, 1.9, 80, 70, 380, 60, 0.45, () => 1); growl(0.7, 1.6, 58, 0.55, [360, 780, 1700], 0.15); growl(1.2, 1.3, 66, 0.3, [420, 700, 1800], -0.3); for (let i = 0; i < 5; i++) drum(0.4 + i * 0.16, 300 + i * 30, 0.2, 0.08, i / 2.5 - 0.8) }],
  sea: [3, () => { air(0.05, 0.42, 120, 800, rise, 0.9); sub(0.44, 95, 34, 0.8, 0.9); air(0.44, 1.7, (k) => 200 + 700 * k, (k) => 3600 - 1900 * k, fall(1.4), 1.5); for (let i = 0; i < 22; i++) { const f = 260 + Math.random() * 460; put(0.8 + Math.random() * 1.7, 0.11, Math.random() * 1.6 - 0.8, (u) => Math.sin(TAU * (f * u + f * 2.8 * u * u)) * Math.sin(Math.PI * Math.min(1, u / 0.11)) * 0.17) } growl(0.95, 0.9, 105, 0.3, [380, 820, 1900], 0.25) }],
  golem: [2.7, () => { for (let i = 0; i < 20; i++) { const a = 0.6 + Math.random() * 0.75; bar(a, 240 + Math.random() * 420, 0.13, 20, 1, Math.random() * 1.4 - 0.7); drum(a, 230, 0.15, 0.08) } for (let i = 0; i < 10; i++) drum(0.1 + i * 0.12, i % 2 ? 420 : 350, 0.12, 0.05, 0.5); air(0.2, 1.2, 100, 500, arch, 0.6); drum(1.45, 72, 1, 0.8); bar(1.45, 147, 0.5, 2, 1); bar(1.46, 220, 0.25, 2.6, 1) }],
  eldrazi: [3.6, () => { swell(0, 3.2, [36.7, 38.9, 55, 58.3], { hz: 480, att: 0.7, rel: 0.9, v: 0.6, bend: -0.12 }); choir(0.4, 2.4, [N.D3, N.Eb3, N.Ab3, N.A3], { form: OO, v: 0.15, bend: 0.12 }); air(0.3, 2.1, 300, (k) => 500 + 2800 * k ** 2, rise, 1); growl(1, 1.6, 44, 0.8, [300, 640, 1500], -0.5); sub(2.6, 100, 22, 0.9, 1.1); air(2.6, 0.7, 90, 1800, fall(2), 1) }],
  fly: [2.3, () => { air(0.1, 0.85, 200, (k) => 600 + 2400 * k, rise, 1.2, -0.3); air(0.15, 0.25, 90, 700, arch, 1.2, -0.5); drum(0.95, 90, 0.95, 0.5, 0.4); air(0.95, 0.4, 300, 2400, fall(3), 1, 0.4); for (const a of [1.3, 1.7]) air(a, 0.32, 90, 650, arch, 0.9) }],
  haste: [2, () => { air(0.02, 0.28, 150, 700, rise, 0.7, -0.6); air(0.28, 0.24, 300, (k) => 900 + 3000 * k, rise, 1.6, -0.1); drum(0.52, 105, 1, 0.4, 0.5); air(0.52, 0.6, 150, 2300, fall(2.4), 1.1, 0.4); grains(0.55, 0.6, 26, 500, 2100, 140, 0.25) }],
  double: [2.2, () => { for (const [a, p, f] of [[0.42, 0.3, 100], [0.92, 0.6, 84]]) { air(a - 0.16, 0.16, 600, 3000, rise, 0.9, p); bar(a, 320 + f, 0.13, 9, 1, p); drum(a, f, 0.95, 0.5, p); air(a, 0.25, 300, 2200, fall(3), 0.9, p) } }],
  sneak: [2.4, () => { air(0.1, 1, 200, (k) => 500 + 900 * Math.sin(Math.PI * k), arch, 1.1, -0.2); choir(0.2, 1.1, [N.D3, N.Eb3], { form: OO, v: 0.08 }); for (let i = 0; i < 3; i++) air(1.12 + i * 0.035, 0.12, 900, 3300, fall(2), 1.1, 0.4); drum(1.17, 120, 0.7, 0.3, 0.4) }],
  fight: [2, () => { growl(0, 0.35, 98, 0.45, [500, 1100, 2200], 0.3); growl(0.03, 0.35, 70, 0.5, [380, 850, 2000], 0.2); [0.32, 0.52, 0.74].forEach((a, i) => { drum(a, 92 - i * 14, 0.8 + i * 0.15, 0.4 + i * 0.25, i % 2 ? -0.3 : 0.3); air(a, 0.3, 300, 2300, fall(3), 1); air(a + 0.03, 0.16, 800, 3000, arch, 0.6) }); growl(0.86, 0.9, 68, 0.6) }],
  portal: [2.9, () => { swell(0.05, 2.2, [N.G2, N.D3, N.A3], { hz: 1100, att: 0.7, rel: 0.7, v: 0.22 }); air(0.05, 1.5, 250, (k) => 800 + 1700 * Math.sin(Math.PI * k), arch, 0.9); for (let i = 0; i < 8; i++) pluck(0.2 + i * 0.12, [N.D4, N.E4, N.A4, N.B4, N.D5, N.B4, N.A4, N.E5][i], 0.2, 1.6, 0.85, Math.sin(i)); drum(1.45, 76, 0.8, 0.8); choir(1.4, 1.2, [N.D4, N.A4], { att: 0.1, v: 0.13 }); bar(1.45, N.D3, 0.35, 1.4, 1) }],
  poison: [2.6, () => { [0.62, 0.92, 1.22].forEach((a, i) => { const f = 300 - i * 45; put(a, 0.16, i * 0.4 - 0.4, (u) => Math.sin(TAU * (f * u + f * 2.4 * u * u)) * Math.sin(Math.PI * u / 0.16) * 0.5); air(a + 0.04, 0.7, 700, 2700, fall(1.5), 0.4) }); swell(0.6, 1.8, [N.C2, N.C2 * 1.06], { hz: 420, att: 0.7, rel: 0.9, v: 0.4 }); for (let i = 0; i < 14; i++) { const f = 160 + Math.random() * 220; put(0.9 + Math.random() * 1.3, 0.1, Math.random() - 0.5, (u) => Math.sin(TAU * (f * u + f * 3 * u * u)) * Math.sin(Math.PI * Math.min(1, u / 0.1)) * 0.16) } }],
  energy: [2.5, () => { [0.3, 0.6, 0.9].forEach((a, i) => { pluck(a, [N.D3, N.A3, N.D4][i], 0.4, 1.2, 0.3, i * 0.5 - 0.5); for (let j = 0; j < 9; j++) air(a + Math.random() * 0.2, 0.025, 700, 3300, arch, 1.1, Math.random() - 0.5) }); put(0.4, 1.8, 0, (u) => Math.tanh(Math.sin(TAU * 110 * u) * 2 + Math.sin(TAU * 55.4 * u)) * 0.1 * Math.min(1, u * 3) * Math.min(1, 1.8 - u)) }],
  wheel: [3, () => { for (let i = 0, a = 0.3; i < 34; i++) { drum(a, 300 + (i % 4) * 26, 0.17, 0.06, Math.sin(i * 0.8)); air(a, 0.05, 700, 2600, fall(2), 0.6, Math.sin(i * 0.8)); a += 0.038 + 0.05 * Math.abs(i / 17 - 1) ** 2 } swell(0.4, 1.7, [N.D3, N.A3], { hz: 900, att: 1, rel: 0.4, v: 0.25 }); [0, 1, 2, 3, 4].forEach((i) => { air(1.75 + i * 0.08, 0.12, 400, 2200, arch, 0.9, i / 2.5 - 0.8); pluck(1.78 + i * 0.08, [N.D4, N.E4, N.A4, N.B4, N.D5][i], 0.22, 1, 0.8, i / 2.5 - 0.8) }) }],
  cascade: [3, () => { for (let i = 0; i < 5; i++) { air(0.3 + i * 0.26, 0.17, 350, 2400, arch, 1, i / 3 - 0.7); pluck(0.4 + i * 0.26, [N.D3, N.F3, N.G3, N.A3, N.C4][i], 0.35, 0.9, 0.6, i / 3 - 0.7) } const e = 1.79; drum(e, 72, 0.85, 0.8); brass(e, 0.9, [N.D3, N.A3, N.D4], { rel: 0.6 }); bar(e, N.D4, 0.22, 1.6, 1); air(e, 0.8, 200, 2600, fall(2), 0.7) }],
  booster: [3.2, () => { for (let i = 0; i < 5; i++) air(0.08 + i * 0.09, 0.07, 1100, 3600, arch, 0.4, 0.2); air(0.5, 0.46, 900, (k) => 2200 + 1700 * k, (k) => (0.5 + 0.5 * Math.random()) * arch(k), 1.3, 0.2); for (let i = 0; i < 5; i++) air(1.05 + i * 0.07, 0.11, 350, 2200, arch, 0.8, i / 2.5 - 0.8); swell(1.4, 0.75, [N.G3, N.D4], { hz: 1300, att: 0.65, rel: 0.06, v: 0.25 }); [N.G3, N.D4, N.G4, N.B4, N.D5].forEach((f, i) => pluck(2.1 + i * 0.05, f, 0.3, 1.1, 0.7, i / 2.5 - 0.8)); choir(2.1, 1.05, [N.G4, N.B4], { att: 0.08, v: 0.14 }); drum(2.1, 82, 0.6, 0.7) }],
  finCommander: [3.2, () => { air(0.35, 0.4, 200, (k) => 600 + 2500 * k, rise, 1.4); sub(0.75, 120, 24, 1.6, 1.1); drum(0.75, 60, 1, 1); bar(0.75, 208, 0.3, 2.2, 1); brass(0.78, 1.2, [N.D2, N.D3, N.A3], { rel: 0.8, v: 0.3 }); drum(1.5, 66, 0.7, 0.7); grains(1.5, 0.9, 40, 160, 900, 60, 0.35) }],
  finPoison: [3.2, () => { swell(0.1, 2.7, [N.C2, 69.3, N.Eb3], { hz: 420, att: 0.7, rel: 1.2, v: 0.5, bend: -0.25 }); air(0.4, 2.2, 600, 2600, arch, 0.6); for (let i = 0; i < 40; i++) { const f = 120 + Math.random() * 260; put(0.4 + Math.random() * 2, 0.12, Math.random() * 1.4 - 0.7, (u) => Math.sin(TAU * (f * u + f * 2.5 * u * u)) * Math.sin(Math.PI * Math.min(1, u / 0.12)) * 0.2) } sub(1.4, 70, 26, 1.6, 0.8) }],
  finMill: [3.2, () => { for (let i = 0; i < 9; i++) air(0.15 + i * 0.12, 0.13, 400, 2400, arch, 0.8, i / 9); air(1, 1.9, (k) => 300 + 500 * k, (k) => 2400 - 1300 * k, arch, 0.7); swell(1.1, 1.9, [N.A3, N.C4], { hz: 700, att: 0.7, rel: 1, v: 0.2, bend: -0.06 }); bar(1.5, N.A2, 0.4, 0.9, 1) }],
  finBurn: [3.2, () => { sub(0.35, 110, 28, 1.3, 1); air(0.3, 2.7, 80, (k) => 1200 + 1900 * Math.sin(Math.PI * k), (k) => Math.min(1, k * 12) * (1 - k) ** 1.2, 2); grains(0.4, 2.3, 130, 400, 2200, 150, 0.32); swell(0.6, 2, [N.D2, N.A2], { hz: 420, att: 0.6, rel: 1.2, v: 0.35 }) }],
  crew: [3, () => { drum(0.25, 210, 0.4, 0.12, -0.5); drum(0.45, 230, 0.4, 0.12, 0.5); let ph = 0; put(0.85, 2.1, 0, (u) => { const f = 24 + 44 * Math.min(1, u / 1) ** 0.6; ph += f / SR; return Math.tanh((2 * (ph % 1) - 1 + 0.6 * Math.sin(TAU * ph * 2)) * 1.4) * 0.3 * Math.min(1, u * 9) * Math.min(1, (2.1 - u) * 1.6) * (0.75 + 0.25 * Math.sin(TAU * ph * 0.5)) }); air(1.2, 1.6, 200, (k) => 700 + 1300 * k, arch, 1); drum(0.88, 80, 0.6, 0.4) }],
  // a warm chord swells while the sign flies, and a firm low knock as it lands on the stack
  trigger: [1.2, () => {
    put(0, 1.2, 0, (u) => [130.81, 196, 261.63].reduce((v, f, i) => v + (Math.sin(TAU * f * u) + 0.3 * Math.sin(TAU * f * 2.003 * u)) * [1, 0.7, 0.35][i], 0) * (u < 0.45 ? 0.5 - 0.5 * Math.cos((Math.PI * u) / 0.45) : Math.exp(-(u - 0.45) * 6)) * 0.8)
    const l = lp()
    put(0.5, 0.7, 0, (u) => Math.sin(TAU * (120 * Math.exp(-u * 12) + 70) * u) * Math.exp(-u * 14) * 1.5 + l(nz(), 700) * Math.exp(-u * 60) * 1.4)
  }],
  // moments and creature types chosen by ear from a list, see fx/signs.ts and fx/arrivals.ts
  ring: [2.8,() => {air(0,0.7,300,(k) => 700+1500*k,rise,0.6);bar(0.72,196,0.5,1.3,1);bar(0.73,294,0.25,1.6,1,0.3);bar(1.02,196,0.16,3,1,-0.3);choir(0.75,1.9,[N.D3,N.Eb3],{form:OO,v:0.16,att:0.5,bend:-0.06});air(0.9,1.6,900,2600,arch,0.35);grains(1,1.2,30,500,1700,120,0.18)}],
  scry: [2.2,() => {air(0,1.1,300,(k) => 500+900*k,arch,0.35);bar(0.12,1046.5,0.16,2.4,0,-0.3);bar(0.34,N.G5*2,0.12,2.6,0,0.3);swell(0.15,1.6,[N.C4,N.G4],{hz:800,att:0.6,rel:0.8,v:0.1});air(1.25,0.22,500,2600,fall(2),0.8,0.4);air(1.5,0.25,300,1700,fall(2),0.8,0.4)}],
  steal: [2.2,() => {swell(0,1.15,[N.C3,N.Eb3],{hz:900,att:0.8,rel:0.08,v:0.3,bend:0.35});for(let i=0;i<6;i++)pluck(0.1+i*0.09,[N.C3,N.Eb3,N.G3,N.Ab3,N.C4,N.D4][i],0.3,0.7,0.3,0.8-i*0.25);drum(1.15,72,1,0.6);bar(1.15,155,0.35,2.5,1);brass(1.17,0.6,[N.C3,N.G3],{rel:0.45,v:0.18})}],
  ultimate: [3.2,() => {air(0,0.95,150,(k) => 400+3000*k*k,rise,1.5);swell(0,1,[N.D2,N.A2,N.D3],{hz:900,att:0.9,rel:0.06,v:0.35,bend:0.06});sub(0.95,120,26,1.6,1.1);drum(0.95,56,1,1.1);brass(0.97,1.3,[N.D3,N.A3,N.D4],{rel:0.8,v:0.24});choir(0.95,2.1,[N.D4,N.A4,N.D5],{att:0.12,v:0.13});grains(1,1.4,40,600,2300,80,0.12)}],
  low: [2.6,() => {for (const a of [0.2, 1.25]){sub(a,62,34,0.3,0.9);sub(a+0.24,54,32,0.28,0.6)}swell(0.1,2.4,[N.C2,69.3],{hz:260,att:0.8,rel:1.2,v:0.28})}],
  extra: [2.6,() => {for(let i=0;i<9;i++)bar(0.08+i*0.12*(1-i*0.045),1200-i*40,0.12,26,0,i%2?0.4:-0.4);air(0.1,0.95,300,(k) => 2600-2000*k,arch,0.6);bar(1.15,N.G3,0.5,1.1,1);bar(1.17,N.D4,0.28,1.3,1,0.3);bar(1.55,N.G4,0.2,1.6,1,-0.3)}],
  dawn: [2.6,() => {swell(0,2.3,[N.F3,N.C4,N.F3*2.5],{hz:1300,att:1.1,rel:1,v:0.13});[N.F3*2,N.A4,N.C4*2,N.F3*4].forEach((f, i) => pluck(0.5+i*0.17,f,0.2,1.5,0.85,i/2-0.8));for(let i=0;i<3;i++){let q=0;put(1.35+i*0.16,0.1,0.5, (u) => {q+=(1900+500*Math.sin(u*70)+i*150)/SR;return Math.sin(TAU*q)*Math.sin(Math.PI*u/0.1)*0.05})}}],
  cmd: [1.5,() => {air(0,0.35,300,(k) => 700+2300*k,rise,0.9,-0.3);bar(0.35,415,0.4,3.2,1);bar(0.36,622,0.2,4,1,0.3);drum(0.35,82,0.8,0.45);brass(0.4,0.6,[N.D3,N.Ab3],{rel:0.45,v:0.13})}],
  prolif: [2,() => {[N.D4,N.E4,N.A4,N.D5].forEach((f, i) => {pluck(0.1+i*0.24,f,0.42,1.1,0.7,i/1.8-0.8);bar(0.1+i*0.24,f*2,0.09,7,0,i/1.8-0.8);air(0.08+i*0.24,0.3,300,1500,arch,0.3,i/1.8-0.8)});swell(0.1,1.6,[N.D3,N.A3],{hz:700,att:0.9,rel:0.6,v:0.13})}],
  storm: [3,() => {air(0,2.7,60,(k) => 400+500*k,arch,1.2);sub(0.1,48,30,1.2,0.6);for(let i=0;i<5;i++){const a=0.6+i*0.3;air(a-0.03,0.05,1200,4000,fall(1),2,i/2.5-0.8);air(a,0.35,300,2600,fall(3),0.8,i/2.5-0.8);bar(a,[N.D3,N.F3,N.G3,N.A3,N.D4][i],0.3,5,1,i/2.5-0.8);drum(a,70+i*9,0.4+i*0.12,0.35)}sub(1.82,90,28,1.1,0.9)}],
  station: [3,() => {let ph=0;put(0,2.9,0, (u) => {const f=38+62*Math.min(1,u/1.5)**2;ph+=f/SR;return Math.tanh((Math.sin(TAU*ph)+0.5*Math.sin(TAU*ph*2)+0.25*Math.sin(TAU*ph*3))*1.3)*0.32*Math.min(1,u*3)*Math.min(1,(2.9-u)*1.4)});for(let i=0;i<6;i++)bar(0.15+i*0.22,[N.D4,N.E4,N.G4,N.A4,N.B4,N.D5][i],0.14,7,0,i/3-0.8);drum(1.55,62,0.9,0.8);swell(1.5,1.4,[N.G3,N.D4,N.G4],{hz:1500,att:0.1,rel:1,v:0.16});air(1.5,1.2,120,900,fall(1.2),0.9)}],
  beast: [2.4,() => {[0.1,0.42,0.74].forEach((a, i) => {drum(a,60-i*4,0.55+i*0.2,0.35,0.7-i*0.35);air(a,0.18,80,600,fall(2),0.8)});sub(1,95,26,0.9,1.1);drum(1,50,1,0.7);growl(1.02,1.1,88,0.85,[460,980,2100],-0.35);grains(1,0.7,34,150,800,70,0.3)}],
  goblin: [2,() => {air(0.05,0.85,1500,4200,() => 0.5+0.5*Math.random(),0.45,-0.2);for(let i=0;i<4;i++){let q=0;put(0.12+i*0.17,0.09,i/3-0.6, (u) => {q+=(420+i*60+1500*u)/SR;return Math.tanh(Math.sin(TAU*q)*2)*Math.sin(Math.PI*u/0.09)*0.13})}sub(0.95,150,38,0.5,1.1);air(0.95,0.6,150,(k) => 3200*(1-k)+300,fall(2.4),1.6);grains(1,0.7,26,400,1900,110,0.3)}],
  elf: [2.2,() => {air(0.05,1.5,500,(k) => 1300+1200*Math.sin(Math.PI*k),arch,0.5);[N.G3,N.B3,N.D4,N.G4,N.B4].forEach((f, i) => bar(0.15+i*0.15,f,0.38,5,0,i/2.5-0.8));grains(0.1,1,34,140,520,60,0.2,() => 1);swell(0.7,1.3,[N.G3,N.D4],{hz:900,att:0.3,rel:0.8,v:0.12});drum(0.95,120,0.35,0.2)}],
  wizard: [2.3,() => {air(0,0.95,400,(k) => 700+2300*k,rise,0.6);for(let i=0;i<10;i++)pluck(0.06+i*0.085,[N.A3,N.C4,N.E4,N.G4,N.A4,N.C4*2,N.E5,N.G5,N.E5*1.334,N.A4*2.5][i],0.2,1.3,0.75,Math.sin(i*1.3)*0.8);bar(0.95,N.A3,0.4,1.6,1);bar(0.96,N.E4,0.25,1.8,1,0.4);choir(0.95,1.2,[N.A3,N.E4],{att:0.08,v:0.08})}],
  spirit: [2.6,() => {choir(0,2.4,[N.A3,N.E4],{form:OO,v:0.15,att:0.9,rel:1.1,bend:0.05});choir(0.5,1.9,[N.C4],{form:OO,v:0.1,att:0.6,rel:1,vib:0.012});air(0.1,2,500,(k) => 900+800*Math.sin(Math.PI*k),arch,0.5);bar(1.1,N.E5,0.1,1.8,0,0.4)}],
  riffle: [1.9,() => {for(let i=0,a=0.1;i<16;i++){air(a,0.045,700,2900-i*60,fall(2),0.8-i*0.02,0.3);a+=0.03+0.09*(i/16)**2.4}drum(1.02,170,0.35,0.12);bar(1.05,N.D5,0.2,2.6,0);air(1.3,0.35,300,1900,arch,0.6,-0.2)}],
  sleep: [1.6,() => {swell(0,1.5,[N.G2,N.D3],{hz:420,att:0.35,rel:0.9,v:0.3,bend:-0.12});drum(0.42,72,0.4,0.4)}],
  // what the board does not name, see fx/omens.ts
  goad: [1.7,()=>{air(0.08,0.34,300,k=>700+3000*k,rise,1);air(0.42,0.06,900,3600,fall(1),1.8);drum(0.42,110,0.8,0.3);growl(0.5,0.6,120,0.4,[420,900,2100],0.2);brass(0.5,0.45,[N.D3,N.Eb3],{rel:0.3,v:0.09})}],
  blessing: [2.9,()=>{[N.D3,N.A3,N.D4].forEach((f,i)=>brass(0.1+i*0.2,1.6-i*0.2,[f],{att:0.12,rel:0.7,v:0.12}));choir(0.5,2,[N.D4,N.A4],{v:0.1,att:0.4,rel:0.9});bar(0.7,N.D4,0.35,1.2,1);bar(1.75,N.D5,0.22,1.6,1,-0.4)}],
  speed: [2.3,()=>{let p=0;put(0,1.9,0,u=>{const k=Math.min(1,u/0.9),f=55+95*k*k+4*Math.sin(u*40);p+=f/SR;return Math.tanh((Math.sin(TAU*p)+0.6*Math.sin(TAU*p*2)+0.35*Math.sin(TAU*p*3))*1.4)*0.3*Math.min(1,u*5)*Math.min(1,(1.9-u)*1.3)});air(0.2,1.3,200,k=>600+2200*k,arch,0.7);bar(0.92,N.A4,0.25,3,1);drum(0.92,75,0.8,0.5)}],
  door: [2.1,()=>{bar(0.16,1500,0.16,18,1,0.2);bar(0.24,1050,0.2,16,1,0.2);drum(0.27,170,0.4,0.12);let p=0;put(0.45,0.6,0.2,u=>{p+=(150+70*Math.sin(u*7)+30*u)/SR;return((p%1)*2-1)*0.05*Math.sin(Math.PI*u/0.6)*(0.5+0.5*Math.sin(u*95))});air(0.5,0.8,150,k=>500+1200*k,arch,0.5);swell(0.85,1.1,[N.G3,N.D4],{hz:1100,att:0.4,rel:0.6,v:0.12});drum(1.12,82,0.5,0.3)}],
  copied: [1.5,()=>{air(0.05,0.85,500,k=>1000+1600*k,arch,0.45);bar(0.1,N.A4,0.32,2.6,0,-0.5);bar(0.9,N.A4,0.3,2.6,0,0.5);bar(0.92,N.E5,0.16,2.8,0,0.5)}],
  chapter: [2.1,()=>{air(0.1,0.42,350,k=>900+2200*k,arch,1,0.3);air(0.5,0.08,700,2600,fall(2),0.8,-0.2);[N.D4,N.G4,N.A4].forEach((f,i)=>pluck(0.52+i*0.11,f,0.34,1.4,0.7,i/2-0.5));swell(0.5,1.2,[N.D3],{hz:700,att:0.3,rel:0.7,v:0.1})}],
  room: [2.5,()=>{for(let i=0;i<4;i++){drum(0.55+i*0.24,120+(i%2)*14,0.45,0.16,i/3-0.5);grains(0.56+i*0.24,0.1,6,300,1300,90,0.18)}air(0,2.2,90,420,arch,0.5);bar(1.42,N.D3,0.4,1.4,1);swell(1.4,0.9,[N.D3,N.Eb3*2],{hz:700,att:0.15,rel:0.6,v:0.1});let q=0;put(1.95,0.12,0.6,u=>{q+=(900+2600*u)/SR;return Math.sin(TAU*q)*Math.exp(-u*30)*0.14})}],
  graveCast: [2.4,()=>{air(0,1.9,120,k=>500+900*Math.sin(Math.PI*k),arch,0.9);grains(0.1,1.5,46,400,1700,110,0.22,k=>Math.sin(Math.PI*k));choir(0.4,1.6,[N.D3,N.Ab3],{form:OO,v:0.13,att:0.5,rel:0.7,bend:0.12});sub(1.2,80,38,0.5,0.6)}],
  glint: [1.1,()=>{air(0.02,0.22,400,1500,arch,0.4);bar(0.36,N.D5*2,0.13,4.5,1,0.1);bar(0.38,N.A4*2,0.06,5,1,-0.2)}],
  explore: [2.3,()=>{for(let i=0;i<4;i++)drum(0.08+i*0.17,150+(i%2)*20,0.26,0.1,i/3-0.4);air(0.7,0.35,350,k=>900+1700*k,arch,0.8,0.4);pluck(1.12,N.D4,0.32,1.1,0.75,0.3);pluck(1.24,N.A4,0.28,1.1,0.75,0.3);bar(1.92,N.D5,0.22,4,0,-0.2);swell(1.1,1,[N.D3,N.A3],{hz:800,att:0.3,rel:0.5,v:0.08})}],
  prevent: [1.8,()=>{air(0.08,0.42,250,k=>500+1500*k,rise,0.7,0.4);drum(0.5,150,0.5,0.25);bar(0.5,N.G3,0.4,1.8,1);bar(0.51,N.D4,0.22,2,1,-0.3);choir(0.45,1.1,[N.G4,N.D5],{v:0.06,att:0.08,rel:0.8})}],
  stun: [1.7,()=>{air(0,0.3,900,k=>3200-2400*k,rise,0.6);drum(0.3,95,0.7,0.25);bar(0.3,310,0.3,3.5,1);let q=0;put(0.35,1.1,0,u=>{q+=(720+90*Math.sin(u*26))/SR;return Math.sin(TAU*q)*Math.exp(-u*3)*0.09})}],
  combatAgain: [2.3,()=>{air(0.08,0.32,400,k=>900+2600*k,rise,1);bar(0.42,1180,0.3,4,1,-0.3);bar(0.42,1610,0.22,5,1,0.3);bar(0.43,2470,0.12,6,1);drum(0.42,70,0.9,0.6);brass(0.62,0.35,[N.D3,N.A3],{rel:0.1,v:0.2});brass(1,0.7,[N.F3,N.C4],{rel:0.5,v:0.22})}],
  skipped: [2.1,()=>{air(0.62,0.5,500,k=>3200-1900*k,fall(1.2),1.3);grains(0.62,0.45,40,700,2800,160,0.25);swell(0.9,0.9,[N.G3,N.D3],{hz:600,att:0.1,rel:0.7,v:0.16,bend:-0.12});drum(1.25,72,0.45,0.35)}],
  level: [2,()=>{[N.G3,N.D4,N.G4].forEach((f,i)=>{bar(0.45+i*0.13,f,0.34,3,0,i/2-0.5);pluck(0.45+i*0.13,f*2,0.14,1.1,0.8,i/2-0.5)});air(0.4,0.6,400,k=>700+1900*k,arch,0.5);swell(0.7,1,[N.G3,N.D4],{hz:1000,att:0.2,rel:0.6,v:0.1})}],
  rad: [1.9,()=>{for(let i=0;i<30;i++){const a=0.05+1.5*Math.random()**0.9;put(a,0.012,Math.random()-0.5,u=>nz()*Math.exp(-u*420)*0.5)}swell(0.05,1.5,[N.C3,69.3*2],{hz:480,att:0.4,rel:0.7,v:0.16});bar(0.3,N.Eb3*2,0.12,3,1)}],
  ninja: [1.5,()=>{air(0.02,0.3,300,1400,arch,0.4,-0.4);drum(0.36,200,0.35,0.1);air(0.36,0.55,150,k=>1500-1000*k,fall(1.6),1.1);air(0.78,0.12,1800,4600,fall(1.4),1.2,0.3);bar(0.8,1900,0.1,7,1,0.3)}],
  cycle: [1.6,()=>{air(0.12,0.45,400,k=>900+1500*k,arch,0.9,-0.5);air(0.55,0.45,400,k=>2300-1300*k,arch,0.9,0.5);pluck(0.55,N.D4,0.24,0.9,0.8,-0.2);pluck(1.02,N.G4,0.28,1,0.8,0.2);drum(1.03,200,0.2,0.08)}],
  convoke: [2.2,()=>{[N.D3,N.G3,N.B3].forEach((f,i)=>{choir(0.25+i*0.2,1.5-i*0.2,[f*2],{v:0.09,att:0.15,rel:0.6});pluck(0.25+i*0.2,f*2,0.24,1.1,0.8,i/1.5-0.6)});swell(0.4,1.1,[N.G2,N.G3],{hz:800,att:0.8,rel:0.4,v:0.12});bar(1.25,N.G4,0.3,1.8,1);bar(1.26,N.D5,0.16,2,1,0.3)}],
  rewind: [2.4,()=>{air(0.1,1.45,300,k=>900+2300*Math.sin(Math.PI*k),arch,0.9);for(let i=0;i<14;i++)bar(0.15+i*0.1,700+i*28,0.09,26,0,i%2?0.4:-0.4);let q=0;put(0.1,1.45,0,u=>{q+=(160+260*(u/1.45)**2)/SR;return Math.sin(TAU*q)*Math.sin(Math.PI*u/1.45)*0.12});bar(1.58,N.D3,0.45,1.2,1);bar(1.59,N.A3,0.22,1.5,1,0.3)}],
  regrow: [1.7,()=>{air(0.1,0.9,300,k=>700+1500*k,arch,0.6,0.4);[N.D4,N.G4,N.B4].forEach((f,i)=>pluck(0.3+i*0.16,f,0.26,1.1,0.8,0.5-i*0.4));drum(1.04,200,0.22,0.08,-0.2)}],
  graveExiled: [1.7,()=>{air(0.05,1.2,200,k=>2400-2000*k,arch,1,0.4);for(let i=0;i<7;i++)air(0.15+i*0.09,0.07,700,2400-i*200,fall(2),0.5,0.4);swell(0.1,1.1,[N.D3,N.Ab3],{hz:600,att:0.6,rel:0.12,v:0.16,bend:-0.3});sub(1.22,90,34,0.4,0.7)}],
  tuck: [1.5,()=>{air(0.15,0.5,350,k=>900+1300*k,arch,0.8);air(0.74,0.28,500,k=>2100-1100*k,fall(1.3),0.9,0.4);drum(1.03,150,0.4,0.14,0.4);bar(1.04,N.G3,0.16,3,0,0.4)}],
  commandBack: [1.8,()=>{air(0.2,0.8,300,k=>600+1300*k,arch,0.6,-0.3);brass(0.3,0.55,[N.D3,N.A3],{att:0.15,rel:0.3,v:0.1});bar(1.05,N.D4,0.34,1.8,1,-0.5);bar(1.06,N.A4,0.16,2.2,1,-0.3);drum(1.05,95,0.4,0.25,-0.4)}],
  phaseOut: [1.3, () => { choir(0, 1.1, [N.A3, N.E4], { form: OO, v: 0.13, att: 0.15, rel: 0.7, bend: -0.12 }); air(0.1, 0.9, 400, (k) => 2600 - 2100 * k, arch, 0.6, -0.4) }],
  phaseIn: [1.3, () => { choir(0, 1.1, [N.A3, N.E4], { form: OO, v: 0.13, att: 0.6, rel: 0.3, bend: 0.1 }); air(0, 0.8, 400, (k) => 500 + 2100 * k, arch, 0.6, 0.4); bar(0.75, N.E5, 0.16, 3, 0) }],
  suspend: [0.7, () => { bar(0.35, 900, 0.22, 22, 0); drum(0.35, 240, 0.22, 0.06); bar(0.44, 675, 0.09, 24, 0) }],
  suspendLast: [1.7, () => { bar(0.35, 1200, 0.22, 22, 0); drum(0.35, 240, 0.22, 0.06); bar(0.37, N.A3, 0.35, 1.6, 1); bar(0.37, N.E4, 0.18, 1.8, 1, 0.3) }],
  // signals for the person at the table, see `signal` in lib/sounds.ts
  myTurn: [1.4,()=>{air(0,0.35,400,k=>800+1500*k,arch,0.4);bar(0.16,N.G4,0.3,3,0,-0.2);bar(0.3,N.D5,0.3,2.6,0,0.2);swell(0.1,0.8,[N.G3],{hz:700,att:0.2,rel:0.5,v:0.07})}],
  danger: [1.4,()=>{for(const a of[0.05,0.55]){sub(a,75,42,0.28,0.9);brass(a,0.22,[N.D3,N.Eb3],{att:0.03,rel:0.2,v:0.12})}}],
  asked: [1.4,()=>{bar(0.05,N.D5,0.26,3.4,0,-0.2);bar(0.21,N.A4,0.26,3,0,0.2)}],
  chatLine: [0.8,()=>{let q=0;put(0.03,0.1,-0.4,u=>{q+=(520+2600*u)/SR;return Math.sin(TAU*q)*Math.sin(Math.PI*u/0.1)*0.22});drum(0.1,260,0.14,0.06,-0.4)}],
  cardDown: [1.1,()=>{air(0,0.14,900,2600,fall(1.6),0.6,0.2);drum(0.75,165,0.45,0.12);air(0.74,0.12,500,1900,fall(2),0.8)}],
  aimed: [0.9,()=>{bar(0.2,N.E5,0.16,9,0);drum(0.22,230,0.3,0.07);air(0.04,0.18,1400,3400,rise,0.25)}],
  nextPack: [1.3,()=>{for(let i=0;i<8;i++)air(0.06+i*0.05,0.06,900,2900,fall(2),0.6,i/4-1);drum(0.52,190,0.3,0.09);bar(0.55,N.G4,0.18,3,0,0.1)}],
  impulse: [1.9,()=>{air(0.12,0.45,400,k=>800+2000*k,arch,0.8,0.4);air(0.42,0.06,800,2800,fall(2),0.8,0.3);swell(0.55,1.1,[N.D3,N.A3],{hz:1200,att:0.12,rel:0.8,v:0.13});[N.A4,N.D5].forEach((f,i)=>pluck(0.66+i*0.11,f,0.24,1,0.7,0.2));grains(0.6,0.7,16,600,2200,160,0.14)}],
  nightTear: [2,()=>{swell(0,0.55,[N.D3,N.G3],{hz:900,att:0.45,rel:0.08,v:0.18,bend:0.12});air(0.05,0.5,300,k=>500+2600*k,rise,0.7,0.5);bar(0.5,N.G4,0.22,2,1,0.4);air(0.5,0.7,400,k=>2400-1500*k,arch,0.6);choir(0.6,1.1,[N.G3,N.D4],{form:OO,v:0.1,att:0.2,rel:0.7})}],
  handLibrary: [1.4,()=>{air(0.18,0.6,350,k=>800+1400*k,arch,0.75,0.2);air(0.9,0.09,700,2300,fall(2),0.7,0.5);drum(0.95,175,0.32,0.1,0.5)}],
  handExile: [1.6,()=>{air(0.12,0.5,400,k=>900+1500*k,arch,0.7);air(0.42,0.06,800,2700,fall(2),0.7,0.2);swell(0.6,0.8,[N.A3,N.E4],{hz:900,att:0.1,rel:0.5,v:0.1});bar(0.82,N.E5,0.18,4,0,0.3)}],
  graveLibrary: [1.7,()=>{for(let i=0;i<4;i++)air(0.15+i*0.13,0.42,350,k=>700+1500*k,arch,0.6,0.3);for(let i=0;i<4;i++)air(0.72+i*0.13,0.05,800,2600,fall(2),0.7,0.5);bar(1.13,N.G3,0.24,2.6,0,0.4);drum(1.12,140,0.3,0.12,0.4)}],
  blink: [1.5,()=>{air(0.05,0.34,900,k=>1800+3200*k,rise,0.45);bar(0.4,N.D5,0.22,2.6,1);bar(0.41,N.A4,0.14,2.4,1,0.3);choir(0.35,0.9,[N.D4,N.A4],{v:0.07,att:0.05,rel:0.7})}],
  animate: [1.8,()=>{drum(0.26,62,0.6,0.25);drum(0.62,54,0.9,0.45);sub(0.62,85,34,0.6,0.8);growl(0.68,0.7,95,0.35,[430,900,1900],0);grains(0.6,0.6,26,150,900,80,0.25);air(0.15,0.4,120,600,rise,0.7)}],
  become: [1.7,()=>{for(const d of[-1,1]){let q=0;put(0.15,0.95,d*0.5,u=>{q+=(300+d*90*Math.sin(u*7)+120*u)/SR;return Math.sin(TAU*q)*Math.sin(Math.PI*u/0.95)*0.12})}air(0.15,0.9,400,k=>800+1800*Math.sin(Math.PI*k),arch,0.6);bar(0.96,N.Eb3*2,0.24,2.2,1);bar(0.97,N.G4,0.14,2.4,1,0.2)}],
  cloak: [1.7,()=>{air(0.08,0.7,150,k=>400+700*Math.sin(Math.PI*k),arch,1.1,0.2);swell(0.4,1.1,[N.D3,N.F3],{hz:420,att:0.35,rel:0.6,v:0.18});drum(0.65,130,0.3,0.12)}],
  fallsOff: [1.2,()=>{air(0.18,0.4,500,k=>1100+900*Math.sin(k*12),arch,0.4);bar(0.62,980,0.24,9,1,0.1);bar(0.63,1440,0.14,11,1,0.2);drum(0.62,160,0.4,0.14);bar(0.78,985,0.1,13,1,0.1);bar(0.88,990,0.05,15,1,0.1)}],
  regenerate: [1.9,()=>{grains(0.12,0.25,14,500,2200,150,0.3);air(0.35,0.85,350,k=>600+2100*k,arch,0.6);[N.G3,N.B3,N.D4,N.G4].forEach((f,i)=>pluck(0.5+i*0.14,f,0.26,1.1,0.8,i/2-0.7));swell(0.5,1,[N.G3,N.D4],{hz:900,att:0.4,rel:0.5,v:0.1});drum(1.15,120,0.35,0.15)}],
  mark: [1.3,()=>{air(0.05,0.3,300,k=>700+1900*k,rise,0.6);drum(0.35,130,0.7,0.16);bar(0.35,240,0.24,9,0);air(0.35,0.1,300,1500,fall(2),0.9)}],
  reveal: [1.6,()=>{air(0.02,0.35,400,k=>800+1700*k,arch,0.6);air(0.36,0.06,900,3000,fall(2),0.8);bar(0.5,N.D4,0.24,2.4,0,-0.2);bar(0.51,N.A4,0.18,2.4,0,0.2);swell(0.42,0.9,[N.D4],{hz:1000,att:0.12,rel:0.6,v:0.06})}],
  emblem: [2.6,()=>{swell(0.05,0.6,[N.D3,N.A3],{hz:900,att:0.5,rel:0.1,v:0.14});bar(0.6,N.D3,0.45,1.1,1);bar(0.61,N.A3,0.25,1.3,1,0.3);bar(0.62,N.D4,0.18,1.5,1,-0.3);choir(0.55,1.5,[N.D4,N.A4],{v:0.09,att:0.15,rel:0.9});drum(0.6,80,0.6,0.4);bar(1.9,N.D5,0.12,2.6,0,-0.5)}],
  vote: [2.2,()=>{[0.6,0.88,1.16].forEach((a,i)=>{bar(a,[N.G4,N.Eb3*2,N.G4][i],0.26,6,0,i-1);drum(a,230,0.3,0.08,i-1)});bar(1.42,N.G3,0.35,1.7,1);bar(1.43,N.D4,0.2,1.9,1,0.2)}],
  thin: [1.5,()=>{for(const a of[0.16,0.76]){bar(a,N.D4,0.22,4,0,0.4);bar(a+0.12,N.B3,0.2,4,0,0.4);drum(a,200,0.2,0.07,0.4)}}],
  nope: [0.7,()=>{for(const a of[0.05,0.17]){drum(a,150,0.5,0.07);bar(a,N.D3,0.2,16,0)}}],
  solved: [2.4,()=>{[N.G3,N.D4,N.G4,N.B4,N.D5].forEach((f,i)=>{bar(0.3+i*0.09,f,0.3,2.6,0,i/2.5-0.8);pluck(0.3+i*0.09,f,0.16,1.3,0.8,i/2.5-0.8)});choir(0.7,1.4,[N.G4,N.D5],{v:0.07,att:0.1,rel:0.9});air(0.2,0.5,500,k=>900+2600*k,arch,0.4)}],
  seat: [1.2,()=>{air(0.18,0.3,200,k=>500+600*k,arch,0.7,0.2);drum(0.5,140,0.5,0.13,0.2);bar(0.52,N.D4,0.24,3.4,0,0.2);bar(0.64,N.G4,0.2,3.4,0,0.3)}],
  doorbell: [1.9,()=>{bar(0.2,N.E5,0.34,1.9,1,0.2);bar(0.2,N.E5*2.01,0.08,4,0,0.2);bar(0.58,N.C4*2,0.34,1.5,1,0.1);bar(0.58,N.C4*4.02,0.07,4,0,0.1)}],
  away: [0.8, () => { let q = 0; put(0.12, 0.45, -0.4, (u) => { q += (430 - 330 * u) / SR; return Math.sin(TAU * q) * Math.sin(Math.PI * u / 0.45) * 0.2 }) }],
  backAgain: [1, () => { let q = 0; put(0.1, 0.32, -0.4, (u) => { q += (300 + 520 * u) / SR; return Math.sin(TAU * q) * Math.sin(Math.PI * u / 0.32) * 0.18 }); bar(0.37, N.D5, 0.12, 3.4, 0, -0.4) }],
  vicDrums: [5, () => { const b = 0.23; [0, 1, 1.5, 2, 3, 3.5, 4, 5, 5.5, 6, 6.5, 7, 7.25, 7.5, 7.75].forEach((a, i) => drum(a * b * 1.2, i % 3 ? 86 : 58, 0.55 + i * 0.025, 0.7, i % 2 ? 0.45 : -0.45)); const e = 8 * b * 1.2; for (let i = 0; i < 3; i++) drum(e, 48 + i * 11, 0.85, 1.6, i * 0.5 - 0.5); swell(0.9, e - 0.9, [N.D3, N.A3], { hz: 1000, att: 1.2, rel: 0.05, v: 0.3 }); brass(e, 2, [N.D2, N.D3, N.A3, N.D4, 370], { rel: 1.3, v: 0.22 }); brass(e + 0.02, 0.5, [N.D5], { v: 0.15 }); choir(e, 2.1, [N.D4, 370, N.A4], { att: 0.06, rel: 1.4, v: 0.14 }); air(e, 1.6, 200, 3000, fall(2), 0.8) }],
  defCello: [5.8, () => { [[0, 1.05, N.G3], [0.95, 0.75, N.F3], [1.6, 0.75, N.Eb3], [2.25, 1.1, N.D3], [3.2, 2.5, N.C3]].forEach(([a, l, f]) => swell(a, l, [f], { hz: 1050, att: 0.16, rel: 0.4, v: 0.42, vib: 0.006 })); swell(1.5, 4, [N.C2, N.G2], { hz: 420, att: 1.4, rel: 2, v: 0.3 }); swell(3.2, 2.5, [N.Eb3, N.G3], { hz: 700, att: 0.7, rel: 1.6, v: 0.14 }); drum(3.2, 52, 0.5, 1.6); air(3.4, 2.2, 300, 1300, arch, 0.22) }],
  start: [3.6, () => { drum(0, 60, 0.7, 1.1, -0.3); drum(0.45, 60, 0.75, 1.1, 0.3); drum(0.9, 66, 0.85, 1.1); for (let i = 0; i < 10; i++) drum(1.05 + i * 0.03, 78, 0.12 + i * 0.04, 0.2, i / 5 - 1); drum(1.4, 52, 1, 1.5); brass(1.4, 0.5, [N.D3, N.A3]); brass(1.85, 1.4, [N.D3, N.A3, N.D4], { rel: 0.9 }); swell(0.3, 3, [N.D2, N.A2], { hz: 520, att: 1, rel: 1.2, v: 0.3 }) }],
} satisfies Record<string, [number, () => void]>

export type EffectSound = keyof typeof SOUNDS
export const EFFECT_SOUNDS = Object.keys(SOUNDS) as EffectSound[]

/** the loudness of the loudest 60 ms, like the table's sounds */
const LOUD = 0.17
/** what comes often is quieter: abilities that trigger, creatures arriving in character, cards that stay tapped */
const LOUDNESS: Partial<Record<EffectSound, number>> = {
  trigger: 0.14, scry: 0.09, dawn: 0.11, prolif: 0.13, low: 0.15, extra: 0.13, riffle: 0.1, sleep: 0.08,
  dragon: 0.1, angel: 0.1, undead: 0.1, sea: 0.1, golem: 0.1, eldrazi: 0.1, beast: 0.1, goblin: 0.095, elf: 0.07, wizard: 0.075, spirit: 0.055,
  phaseOut: 0.09, phaseIn: 0.09, goad: 0.12, blessing: 0.12, speed: 0.11, door: 0.1, copied: 0.08, chapter: 0.09, room: 0.1, graveCast: 0.11, glint: 0.045, explore: 0.08,
  prevent: 0.1, stun: 0.09, combatAgain: 0.14, skipped: 0.1, level: 0.09, rad: 0.07, suspend: 0.05, suspendLast: 0.07, ninja: 0.1, cycle: 0.06, convoke: 0.09, rewind: 0.1,
  regrow: 0.08, graveExiled: 0.1, tuck: 0.08, commandBack: 0.09,
  myTurn: 0.07, danger: 0.1, asked: 0.06, chatLine: 0.045, cardDown: 0.05, aimed: 0.035, nextPack: 0.07,
  impulse: 0.08, nightTear: 0.1, handLibrary: 0.05, handExile: 0.07, graveLibrary: 0.08, blink: 0.08, animate: 0.1, become: 0.08, cloak: 0.08, fallsOff: 0.07, regenerate: 0.09, mark: 0.09, reveal: 0.06, emblem: 0.11, vote: 0.08, thin: 0.07, nope: 0.05, solved: 0.09, seat: 0.06, doorbell: 0.06, away: 0.06, backAgain: 0.06,
}

export function renderEffect(key: EffectSound): [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>] {
  const [seconds, make] = SOUNDS[key]
  const l = (L = new Float32Array(Math.ceil(seconds * SR)))
  const r = (R = new Float32Array(L.length))
  make()
  const w = Math.round(SR * 0.06)
  let peak = 0
  let loud = 0
  for (let i = 0; i < l.length; i += w) {
    let s = 0
    for (let j = i; j < Math.min(l.length, i + w); j++) {
      s += (l[j] * l[j] + r[j] * r[j]) / 2
      peak = Math.max(peak, Math.abs(l[j]), Math.abs(r[j]))
    }
    loud = Math.max(loud, Math.sqrt(s / w))
  }
  const g = Math.min((LOUDNESS[key] ?? LOUD) / (loud || 1), 0.9 / (peak || 1))
  for (let i = 0; i < l.length; i++) {
    l[i] *= g
    r[i] *= g
  }
  return [l, r]
}
