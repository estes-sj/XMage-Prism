/*
 * The table's own sounds, beside the modern pack in synth.ts: each a plain function of time, brought to one loudness
 * by its loudest 60 ms, so a short tick and a long bell sound equally loud.
 */
const TAU = Math.PI * 2
const sin = (f: number, t: number) => Math.sin(TAU * f * t)
const ex = Math.exp
const nz = () => Math.random() * 2 - 1
/** one-pole low-pass; call once per sample */
const lowpass = (sr: number, hz: number) => {
  const a = 1 - ex((-TAU * hz) / sr)
  let y = 0
  return (x: number) => (y += a * (x - y))
}
/** `f` from `s` seconds on */
const at = (t: number, s: number, f: (u: number) => number) => (t < s ? 0 : f(t - s))
const bell = (f: number, t: number, k: number) => (sin(f, t) + 0.5 * sin(f * 2.76, t) * ex(-t * k) + 0.25 * sin(f * 5.4, t) * ex(-t * k * 2)) * ex(-t * k) * Math.min(1, t / 0.002)
/** in over `a` seconds, then away at rate `k` */
const swell = (t: number, a: number, k: number) => Math.min(1, t / a) * ex(-Math.max(0, t - a) * k)
/** the chord a cast plays, `p` seconds into it */
const casts = (p: number) => [[329.63, 1], [440, 0.7], [659.25, 0.5], [110, 0.8], [220, 0.28]].reduce((v, [f, g]) => v + sin(f, p) * g, 0)

type Make = (sr: number) => (t: number) => number

/** in over `a` seconds without a corner, then away: for the soft fronts of the casting voices */
const soften = (t: number, a: number, k: number) => (t < 0 ? 0 : (t < a ? 0.5 - 0.5 * Math.cos((Math.PI * t) / a) : 1) * ex(-Math.max(0, t - a) * k))
/** the front every cast shares, the element of its colour follows it */
const castFront = (t: number) => ((sin(329.63, t) + 0.7 * sin(440, t) + 0.5 * sin(659.25, t)) * soften(t, 0.06, 8) + (sin(110, t) + 0.35 * sin(220, t) + 0.15 * sin(330, t)) * soften(t, 0.06, 5) * 0.8 + sin(55, t) * soften(t, 0.06, 4.5) * 0.4) * 0.3
const mallet = (f: number, t: number, k: number) => (t < 0 ? 0 : Math.min(1, t / 0.003) * (sin(f, t) * ex(-t * k) + 0.25 * sin(4 * f, t) * ex(-t * k * 6)))
const chime = (f: number, t: number, k: number) => (t < 0 ? 0 : (sin(f, t) + 0.4 * sin(f * 2.76, t) * ex(-t * k) + 0.15 * sin(f * 5.4, t) * ex(-t * k * 2)) * ex(-t * k) * Math.min(1, t / 0.004))
/** a tone whose pitch may change while it sounds */
const glide = (sr: number) => { let p = 0; return (f: number) => Math.sin((p += (TAU * f) / sr)) }
const pad = (f: number, t: number) => sin(f, t) + 0.4 * sin(f * 2.003, t) + 0.2 * sin(f * 2.996, t)
const horn = (f: number, t: number) => (t < 0 ? 0 : Math.min(1, t / 0.03) * (sin(f, t) + 0.35 * sin(2 * f, t) + 0.15 * sin(3 * f, t)) * ex(-t * 2.6))

const SOUNDS = {
  // the five casting voices: light, water, breath, fire, wood
  cast_w: [1.05, () => (t) => castFront(t) + [1046.5, 1318.5, 1568].reduce((v, f, i) => v + chime(f, t - 0.1 - i * 0.075, 6) * 0.1, 0) + (sin(523.25, t) + 0.22 * sin(1046.5, t)) * soften(t - 0.08, 0.14, 6) * 0.1],
  cast_u: [1, (sr) => { const drops = [0.1, 0.23, 0.31].map((s) => ({ s, tone: glide(sr) })); return (t) => castFront(t) + drops.reduce((v, { s, tone }, i) => v + at(t, s, (u) => tone(430 + i * 150 + 520 * (1 - ex(-u * 26))) * soften(u, 0.012, 17) * (0.24 - i * 0.05)), 0) }],
  cast_b: [1.1, (sr) => { const l = lowpass(sr, 900), m = lowpass(sr, 900), d = lowpass(sr, 140); return (t) => { const x = m(l(nz())); return castFront(t) + (x - d(x)) * soften(t - 0.04, 0.28, 6) * 1.5 + (sin(82.4, t) + 0.8 * sin(87.3, t)) * soften(t, 0.2, 4) * 0.2 } }],
  cast_r: [1, (sr) => { const l = lowpass(sr, 2600), b = lowpass(sr, 420); let spark = 0; return (t) => { if (Math.random() < (26 / sr) * (t < 0.6 ? 1.6 : 0.5)) spark = 1; spark *= 1 - 420 / sr; return castFront(t) + l(nz()) * spark * soften(t - 0.03, 0.05, 3.2) * 1.5 + b(nz()) * soften(t, 0.05, 6) * 1.1 } }],
  cast_g: [1, (sr) => { const l = lowpass(sr, 1900), d = lowpass(sr, 500); return (t) => { const x = l(nz()); return castFront(t) + mallet(196, t - 0.02, 9) * 0.3 + mallet(293.66, t - 0.12, 10) * 0.24 + (x - d(x)) * soften(t - 0.12, 0.14, 7) * (0.6 + 0.4 * sin(11, t)) * 0.55 } }],
  // somebody points at a card
  ping: [0.6, () => (t) => mallet(783.99, t, 7) + mallet(1046.5, t - 0.09, 7) * 0.8],
  // the last hit of a game
  final_blow: [1.6, (sr) => { const l = lowpass(sr, 500), h = lowpass(sr, 5000); return (t) => Math.tanh(sin(70 * ex(-t * 5) + 30, t) * ex(-t * 3) * 2.4) + l(nz()) * ex(-t * 5) * 1.8 + at(t, 0.05, (u) => h(nz()) * (Math.random() > 0.94 ? 3 : 0.15) * ex(-u * 4) * 0.7) }],
  // a counter put on a card: a soft chord, no click
  counter: [0.75, () => (t) => (sin(261.63, t) + 0.7 * sin(392, t) + 0.45 * sin(523.25, t) + 0.12 * sin(1046.5, t)) * swell(t, 0.07, 6.5)],
  // a spell countered: the cast's own chord winds down like a record stopping; the phase is the integral of a pitch that sinks
  countered: [1.0, (sr) => { const l = lowpass(sr, 500); return (t) => casts((1 - ex(-t * 3.4)) / 3.4) * Math.min(1, t / 0.015) * ex(-t * 2.6) * 0.6 + at(t, 0.5, (u) => sin(62, u) * ex(-u * 12) * 0.9 + l(nz()) * ex(-u * 30)) }],
  // a rumble that carries on through
  trample: [0.7, (sr) => { const l = lowpass(sr, 700), m = lowpass(sr, 1800); return (t) => Math.tanh(sin(90 * ex(-t * 9) + 38, t) * ex(-t * 9) * 2) + l(nz()) * swell(t, 0.02, 9) * 2 + at(t, 0.22, (u) => m(nz()) * swell(u, 0.05, 12) * 1.3 + sin(120 * ex(-u * 14) + 40, u) * ex(-u * 12)) }],
  // three bells rising
  lifelink: [1.1, () => (t) => bell(523.25, t, 5) * 0.7 + at(t, 0.11, (u) => bell(659.25, u, 5) * 0.7) + at(t, 0.22, (u) => bell(783.99, u, 4) * 0.8) + (sin(261.6, t) + sin(392, t)) * swell(t, 0.25, 4) * 0.25],
  // a hiss over two low tones that sink
  deathtouch: [1.0, (sr) => { let p = 0; const l = lowpass(sr, 5200); return (t) => { const x = l(nz()), h = x - p; p = x; return h * swell(t, 0.05, 5) * 1.6 + (sin(98 - 18 * t, t) + sin(103.8 - 20 * t, t)) * swell(t, 0.12, 4) * 0.55 } }],
  // a thin blade
  first_strike: [0.8, () => (t) => (sin(2480, t) * 0.5 + sin(3710, t) * 0.4 + sin(5230, t) * 0.25) * ex(-t * 9) * Math.min(1, t / 0.004) + nz() * ex(-t * 60) * 0.7],
  // a slam with crumbling after it
  heavy: [1.1, (sr) => { const l = lowpass(sr, 420), d = lowpass(sr, 1500); return (t) => Math.tanh(sin(66 * ex(-t * 6) + 30, t) * ex(-t * 4.5) * 2.6) + l(nz()) * ex(-t * 6) * 2.4 + at(t, 0.12, (u) => d(nz()) * (Math.random() > 0.985 ? 5 : 0.5) * ex(-u * 5) * 0.6) }],
  // a breath drawn in from below, then a bell
  risen: [1.5, (sr) => { const l = lowpass(sr, 900); return (t) => { const r = Math.min(1, t / 1.05), up = r * r; return l(nz()) * up * ex(-Math.max(0, t - 1.05) * 14) * 1.1 + (sin(110, t) + sin(164.8, t) * 0.7) * up * ex(-Math.max(0, t - 1.05) * 7) * 0.4 + at(t, 1.05, (u) => bell(440, u, 6) * 0.6) } }],
  // struck steel
  indestructible: [1.3, () => (t) => (sin(610, t) + 0.8 * sin(1523, t) * ex(-t * 3) + 0.6 * sin(2790, t) * ex(-t * 6) + 0.4 * sin(4310, t) * ex(-t * 10)) * ex(-t * 4.5) * 0.7 + nz() * ex(-t * 120)],
  loyalty_up: [1.0, () => (t) => [392, 523.25, 659.25, 880].reduce((v, f, i) => v + at(t, i * 0.075, (u) => bell(f, u, 7) * 0.5), 0)],
  loyalty_down: [1.1, () => (t) => [880, 659.25, 466.16, 311.13].reduce((v, f, i) => v + at(t, i * 0.085, (u) => bell(f, u, 6) * 0.5), 0) + sin(77.8, t) * swell(t, 0.3, 4) * 0.5],
  // a handful of coins
  coins: [0.7, () => (t) => [0, 0.05, 0.12, 0.17, 0.27].reduce((v, s, i) => v + at(t, s, (u) => (sin(3100 + i * 370, u) + 0.6 * sin(4900 + i * 510, u)) * ex(-u * 26) * (1 - i * 0.12)), 0)],
  // something small breaks
  crack: [0.45, (sr) => { const l = lowpass(sr, 3200); return (t) => l(nz()) * (ex(-t * 45) + at(t, 0.06, (u) => ex(-u * 60)) * 0.8 + at(t, 0.1, (u) => ex(-u * 30)) * 0.5) * 2 + sin(140, t) * ex(-t * 24) }],
  // a chip of glass
  wake: [0.6, () => (t) => [2093, 2637, 3136, 3951].reduce((v, f, i) => v + at(t, i * 0.028, (u) => sin(f, u) * ex(-u * 20)), 0) * 0.5 + nz() * ex(-t * 90) * 0.5],
  // a rising swell
  grow: [0.6, () => (t) => (sin(180 + 260 * t, t) + 0.4 * sin(360 + 520 * t, t)) * swell(t, 0.16, 9)],
  // a shield set against a blow
  shield: [0.45, () => (t) => (sin(330, t) + 0.6 * sin(845, t) + 0.3 * sin(1490, t)) * ex(-t * 16) + nz() * ex(-t * 140) * 0.7],
  // cards spread
  fan: [0.34, (sr) => { const l = lowpass(sr, 4200); return (t) => l(nz()) * [0, 0.045, 0.09, 0.135].reduce((v, s) => v + at(t, s, (u) => ex(-u * 130)), 0) * 2 }],
  // a card thrown down
  discard: [0.3, (sr) => { const l = lowpass(sr, 2400); return (t) => l(nz()) * swell(t, 0.03, 22) * 2 + sin(210 - 300 * t, t) * ex(-t * 22) * 0.4 }],
  // equipment strapped on
  buckle: [0.4, () => (t) => nz() * ex(-t * 160) * 0.8 + sin(260, t) * ex(-t * 40) + at(t, 0.09, (u) => (sin(1900, u) + sin(2870, u) * 0.6) * ex(-u * 30) * 0.8)],
  // a card turned over
  turn: [0.6, (sr) => { const l = lowpass(sr, 1700); return (t) => l(nz()) * Math.sin(Math.min(1, t / 0.32) * Math.PI) * 1.5 + at(t, 0.3, (u) => (sin(587.3, u) + sin(880, u) * 0.6) * ex(-u * 12) * 0.6) }],
  // a card swept back up
  bounce: [0.5, (sr) => { const l = lowpass(sr, 2600); return (t) => l(nz()) * Math.sin(Math.min(1, t / 0.3) * Math.PI) * (0.4 + t * 4) + sin(300 + 900 * t, t) * swell(t, 0.1, 16) * 0.35 }],
  // four light ticks up
  untap: [0.55, () => (t) => [0, 0.06, 0.12, 0.18].reduce((v, s, i) => v + at(t, s, (u) => sin(520 * 1.122 ** i, u) * ex(-u * 28)), 0) * 0.7],
  // two far bells
  scry: [1.2, () => (t) => bell(1046.5, t, 5) * 0.5 + at(t, 0.2, (u) => bell(1567.98, u, 4) * 0.45)],
  // the light sinks
  night: [1.8, () => (t) => [220, 261.6, 329.6].reduce((v, f) => v + sin(f - 5 * t, t), 0) * swell(t, 0.5, 2.6) * 0.35 + at(t, 0.6, (u) => bell(1318.5, u, 3.5) * 0.3)],
  plains: [0.7, () => (t) => bell(783.99, t, 7) * 0.7 + at(t, 0.05, (u) => bell(1174.66, u, 8) * 0.4)],
  island: [0.6, () => (t) => sin(420 + 900 * Math.min(t, 0.09) * 6, t) * swell(t, 0.02, 20) + at(t, 0.13, (u) => sin(640 + 700 * Math.min(u, 0.06) * 6, u) * swell(u, 0.015, 26) * 0.6)],
  swamp: [0.7, () => (t) => [0, 0.13, 0.22].reduce((v, s, i) => v + at(t, s, (u) => sin(90 + i * 24 + 420 * Math.min(u, 0.07), u) * swell(u, 0.03, 18)), 0)],
  mountain: [0.55, (sr) => { const l = lowpass(sr, 900); return (t) => sin(150 * ex(-t * 16) + 58, t) * ex(-t * 14) + l(nz()) * (ex(-t * 40) + at(t, 0.1, (u) => ex(-u * 34)) * 0.7) * 2.2 }],
  forest: [0.6, (sr) => { const l = lowpass(sr, 3000); return (t) => (sin(392, t) + 0.35 * sin(1568, t) * ex(-t * 30)) * ex(-t * 15) + at(t, 0.07, (u) => l(nz()) * swell(u, 0.08, 12) * 0.5) }],
} satisfies Record<string, [seconds: number, make: Make]>

export type TableSound = keyof typeof SOUNDS
export const TABLE_SOUNDS = Object.keys(SOUNDS) as TableSound[]
export const isTableSound = (key: string): key is TableSound => key in SOUNDS

/** the usual loudness, near the pack's own, and the sounds that sit below or above it: what plays often is quieter */
const LOUD = 0.17
const LOUDNESS: Partial<Record<TableSound, number>> = { counter: 0.13, fan: 0.06, untap: 0.07, wake: 0.09, scry: 0.1, night: 0.12, bounce: 0.13, crack: 0.14, heavy: 0.4, trample: 0.25, ping: 0.13, final_blow: 0.42 }

/** each colour is one note; a commander's colours make its theme */
const NOTE: Record<string, number> = { W: 523.25, U: 587.33, B: 311.13, R: 392, G: 440 }

/** A commander's theme: one horn note for each of its colours, rising, then all of them together. */
export function themeSound(sr: number, colors: string): Float32Array {
  const notes = [...(colors || 'W')].map((c) => NOTE[c] ?? NOTE.W)
  const line = notes.length < 3 ? [...notes, ...notes.map((f) => f * 1.5)].slice(0, 3) : notes
  const end = line.length * 0.17
  return render(sr, end + 1.6, () => (t) => line.reduce((v, f, i) => v + horn(f / 2, t - i * 0.17) * 0.7, 0) + at(t, end, (u) => line.reduce((v, f) => v + (pad(f / 2, u) * swell(u, 0.05, 2.4)) / line.length, 0)), LOUD)
}

export function tableSound(sr: number, key: TableSound): Float32Array {
  const [seconds, make] = SOUNDS[key]
  return render(sr, seconds, make, LOUDNESS[key] ?? LOUD)
}

function render(sr: number, seconds: number, make: Make, loudness: number): Float32Array {
  const f = make(sr)
  const n = Math.floor(sr * seconds)
  const d = new Float32Array(n)
  const w = Math.floor(sr * 0.06)
  let run = 0, loudest = 0, peak = 0
  for (let i = 0; i < n; i++) {
    d[i] = f(i / sr) * Math.min(1, (n - i) / (sr * 0.03))
    peak = Math.max(peak, Math.abs(d[i]))
    run += d[i] ** 2 - (i >= w ? d[i - w] ** 2 : 0)
    loudest = Math.max(loudest, run / w)
  }
  const g = Math.min(loudness / Math.sqrt(loudest || 1), 0.85 / (peak || 1))
  return d.map((v) => v * g)
}
