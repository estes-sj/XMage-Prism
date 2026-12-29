import { roomBus } from '../sounds'

/*
 * What a room answers to a great hit: one short sound, made in the browser and as quiet as the rest of the room.
 */
type Answer = 'roar' | 'growl' | 'thunder' | 'steam' | 'ice' | 'whale'

export const ANSWERS: Record<string, Answer> = {
  colosseum: 'roar',
  hoard: 'growl',
  blackspire: 'thunder',
  galleon: 'thunder',
  manor: 'thunder',
  foundry: 'steam',
  icehall: 'ice',
  sunken: 'whale',
}
const SECONDS: Record<Answer, number> = { roar: 4, growl: 3, thunder: 5, steam: 2.2, ice: 2.5, whale: 4 }
/** beside a song: noticed, not startling */
const LOUD = 0.26

/** how loud its loudest tenth of a second is */
export function loudest(d: Float32Array, rate: number) {
  const w = Math.round(rate / 10)
  let top = 1e-6
  for (let i = 0; i + w <= d.length; i += w) top = Math.max(top, Math.sqrt(d.subarray(i, i + w).reduce((m, v) => m + v * v, 0) / w))
  return top
}

/** Ends in silence, and as loud as the others. */
export function even(d: Float32Array, rate: number, out = 0.4) {
  const n = d.length
  for (let i = 0; i < n; i++) d[i] *= Math.min(1, (n - 1 - i) / (rate * out))
  const peak = d.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-6)
  const k = Math.min(0.9 / peak, 0.2 / loudest(d, rate))
  return d.map((v) => v * k)
}

/** What the sounds of a room are made with; each adds to `d`. */
export function bench(d: Float32Array, rate: number, random: () => number) {
  const n = d.length
  const TAU = Math.PI * 2
  const noise = () => random() * 2 - 1
  /** noise around `hz(t)`: a resonance, `wide` as a part of it */
  const band = (hz: (t: number) => number, wide: number, gain: (t: number) => number) => {
    let low = 0
    let mid = 0
    for (let i = 0; i < n; i++) {
      const t = i / rate
      const f = 2 * Math.sin((Math.PI * Math.min(hz(t), rate / 7)) / rate)
      low += f * mid
      mid += f * (noise() - low - wide * mid)
      d[i] += mid * gain(t)
    }
  }
  const swell = (rise: number, fall: number, from = 0) => (t: number) => (t < from ? 0 : Math.min(1, (t - from) / rise) * Math.exp(-Math.max(0, t - from - rise) / fall))
  /** a voice: its pitch glides, with softer overtones */
  const voice = (hz: (t: number) => number, tones: number[], gain: (t: number) => number) => {
    let turn = 0
    for (let i = 0; i < n; i++) {
      const t = i / rate
      turn += hz(t) / rate
      let v = 0
      tones.forEach((g, k) => (v += g * Math.sin(TAU * turn * (k + 1))))
      d[i] += v * gain(t)
    }
  }
  return { TAU, band, swell, voice }
}

/** One answer, `rate` samples a second: it begins and ends in silence, and all are about as loud. */
export function answer(kind: Answer, rate: number, random = Math.random): Float32Array {
  const n = Math.round(SECONDS[kind] * rate)
  const d = new Float32Array(n)
  const { TAU, band, swell, voice } = bench(d, rate, random)
  if (kind === 'roar') {
    // thousands of feet on the stands: two stomps and a pause, and the sand hums under them
    for (let beat = 0; beat < 9; beat++) {
      if (beat % 3 === 2) continue
      for (let k = 0; k < 5; k++) {
        const at = 0.12 + beat * 0.34 + random() * 0.05
        const g = 0.5 * Math.min(1, 0.5 + beat * 0.12)
        voice((t) => 44 + 46 * Math.exp(-Math.max(0, t - at) * 26) + k * 3, [1, 0.35, 0.12], ((s) => (t) => g * s(t))(swell(0.006, 0.09, at)))
      }
      band(() => 210, 0.9, ((s) => (t) => 0.55 * s(t))(swell(0.004, 0.05, 0.14 + beat * 0.34)))
    }
    // the vowels of a crowd, and single voices that rise out of it
    const up = swell(0.5, 1.1)
    for (const [hz, wide, g] of [[480, 0.35, 0.5], [760, 0.3, 0.6], [1150, 0.3, 0.35], [2500, 0.4, 0.1]]) band((t) => hz * (1 + 0.06 * up(t)), wide, (t) => g * up(t) * (0.85 + 0.15 * Math.sin(TAU * (2.1 + hz / 900) * t)))
    for (let k = 0; k < 14; k++) {
      const [hz, at] = [170 + random() * 260, random() * 0.9]
      voice((t) => hz * (1 + 0.12 * Math.min(1, Math.max(0, t - at) * 3) + 0.012 * Math.sin(TAU * 5.5 * t + k)), [0.4, 0.7, 0.5, 0.25, 0.12], ((s) => (t) => 0.035 * s(t))(swell(0.25, 0.5 + random() * 0.5, at)))
    }
  } else if (kind === 'growl') {
    const up = swell(0.6, 0.9)
    // the throat opens and shuts some twenty times a second
    const throat = (t: number) => 0.55 + 0.45 * Math.sin(TAU * (21 + 4 * Math.sin(t * 2)) * t)
    voice((t) => 52 - 9 * t + 2 * Math.sin(TAU * 3 * t), [1, 0.8, 0.6, 0.45, 0.3, 0.2], (t) => 0.3 * up(t) * throat(t))
    band((t) => 230 + 90 * up(t), 0.5, (t) => 0.8 * up(t) * throat(t))
  } else if (kind === 'thunder') {
    // far away: no crack, only what rolls behind the hills
    for (const at of [0, 0.35 + random() * 0.3, 1.1 + random() * 0.5, 2 + random() * 0.6]) band((t) => 95 - 9 * t, 1.1, ((s, g) => (t) => g * s(t))(swell(0.12 + at * 0.12, 0.8), 1 - at * 0.27))
  } else if (kind === 'steam') band((t) => 3000 - 700 * t, 1.1, swell(0.05, 0.5))
  else if (kind === 'ice') {
    // a crack runs through a frozen lake: high tones come first
    for (const at of [0, 0.22, 0.6]) voice((t) => 160 + 1500 * Math.exp(-Math.max(0, t - at) * 16), [1, 0.3], ((s) => (t) => 0.4 * (1 - at) * s(t))(swell(0.004, 0.16, at)))
    band(() => 120, 0.9, (t) => 0.6 * swell(0.02, 0.6)(t))
  } else {
    const up = swell(0.9, 1)
    voice((t) => 105 + 45 * Math.sin(Math.min(Math.PI, t * 1.1)) + 1.5 * Math.sin(TAU * 4.5 * t), [1, 0.35, 0.12, 0.05], up)
  }
  return even(d, rate)
}

const made = new Map<string, AudioBuffer>()

/** Plays a sound of the room, made at its first use; `pan` from -1 (left) to 1. */
export function playRoom(name: string, make: (rate: number) => Float32Array, pan = 0) {
  const bus = roomBus()
  if (!bus) return
  const { ctx } = bus
  let b = made.get(name)
  if (!b) {
    const d = make(22050) as Float32Array<ArrayBuffer>
    b = ctx.createBuffer(1, d.length, 22050)
    b.copyToChannel(d, 0)
    made.set(name, b)
  }
  const s = ctx.createBufferSource()
  s.buffer = b
  // never twice the same
  s.playbackRate.value = 0.92 + Math.random() * 0.16
  const g = ctx.createGain()
  g.gain.value = LOUD
  const side = ctx.createStereoPanner()
  side.pan.value = pan
  s.connect(g).connect(side).connect(bus.out)
  s.start()
}

/** The room answers, if it has something to say. */
export function playAnswer(room: string) {
  const kind = ANSWERS[room]
  if (kind) playRoom(kind, (rate) => answer(kind, rate))
}
