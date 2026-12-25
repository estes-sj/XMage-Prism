/*
 * The tavern's bard: two tunes of his own in old modes, plucked on a lute that is made in the browser, with a rest after
 * each. What he plays follows from the clock alone, so his hands, his head and the sound keep the same time.
 */
type Tune = { /** seconds for an eighth; every bar has six */ eighth: number; /** eighths between two nods */ nod: number; chords: string; melody: string; /** plays along from this bar */ drum: number }

export const TUNES: Tune[] = [
  {
    // a jig in the Dorian mode
    eighth: 0.245, nod: 3, drum: 16,
    chords: 'Dm C Dm Am Dm C Am Dm Dm C Dm Am Dm C Am Dm F C G Dm F C Am Dm F C G Dm F C Am Dm',
    melody: `d4:2 f4 a4:2 g4 | e4:2 g4 c5:3 | a4 g4 f4 e4:2 f4 | e4:3 a3:3 | d4:2 f4 a4:2 b4 | c5:2 g4 e4:3 | c4 d4 e4 g4:2 e4 | d4:6 |
      d4 e4 f4 a4:2 g4 | e4:2 g4 c5:2 b4 | a4 g4 f4 e4 f4 g4 | e4:3 a3:3 | d4 e4 f4 a4:2 b4 | c5 b4 g4 e4:3 | c4 d4 e4 g4:2 e4 | d4:6 |
      a4:2 c5 f5:3 | e5:2 d5 c5:3 | b4 c5 d5 b4:2 g4 | a4:3 d4:3 | a4:2 c5 f5:2 e5 | d5 c5 g4 e4:3 | c5:2 b4 a4 g4 e4 | d4:6 |
      a4 b4 c5 f5:2 e5 | e5 d5 c5 c5:2 g4 | b4 c5 d5 g5:2 d5 | a4:3 d4:3 | a4 b4 c5 f5:2 e5 | d5 c5 g4 e4 g4 c5 | c5:2 b4 a4 g4 e4 | d4:6`,
  },
  {
    // a slow ballad
    eighth: 0.36, nod: 6, drum: 99,
    chords: 'Am Em F C Dm Am G Am Am G F C Dm F G Am',
    melody: `a4:4 c5:2 | b4:3 g4 e4:2 | f4:2 a4:2 c5:2 | g4:6 | f4:2 a4:2 d5:2 | c5:3 b4 a4:2 | g4:2 b4:2 g4:2 | a4:6 |
      e5:4 d5:2 | b4:4 g4:2 | a4:2 c5:2 f5:2 | e5:6 | d5:2 c5:2 a4:2 | c5:4 f4:2 | g4:3 a4 b4:2 | a4:6`,
  },
]
const REST = 45
const bars = (t: Tune) => t.chords.split(' ').length
/** seconds a tune plays, without its last ring */
export const lasts = (t: Tune) => bars(t) * 6 * t.eighth
const ROUND = TUNES.reduce((s, t) => s + lasts(t) + REST, 0)

/** What he does at a moment, in seconds: the tune, how far into it, or a rest (at < 0 counts down to the next). */
export function songAt(seconds: number): { tune: number; at: number } | null {
  let s = seconds % ROUND
  for (const [tune, t] of TUNES.entries()) {
    if (s < lasts(t)) return { tune, at: s }
    s -= lasts(t) + REST
    if (s < 0) return null
  }
  return null
}

/** For the picture: how much he plays (0 to 1), his nods so far, and the eighths so far. */
export function playingNow(seconds = performance.now() / 1000): [number, number, number] {
  const now = songAt(seconds)
  if (!now) return [0, 0, 0]
  const t = TUNES[now.tune]
  const soft = Math.min(1, now.at / 1.5, (lasts(t) - now.at) / 1.5)
  return [Math.max(0, soft), now.at / t.eighth / t.nod, now.at / t.eighth]
}

const STEP: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }
const note = (name: string) => 12 * (Number(name[1]) + 1) + STEP[name[0]]
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

/** Every pluck of a tune: when (in eighths), which note, how loud. */
export function plucks(t: Tune): { at: number; midi: number; gain: number }[] {
  const out: { at: number; midi: number; gain: number }[] = []
  t.melody.split('|').forEach((bar, b) => {
    let at = b * 6
    for (const word of bar.trim().split(/\s+/)) {
      const [name, long] = word.split(':')
      out.push({ at, midi: note(name), gain: at % 3 === 0 ? 0.5 : 0.4 })
      at += Number(long ?? 1)
    }
    if (at !== (b + 1) * 6) throw new Error(`bar ${b + 1} has ${at - b * 6} eighths`)
  })
  t.chords.split(' ').forEach((name, b) => {
    const root = 48 + STEP[name[0].toLowerCase()] - (STEP[name[0].toLowerCase()] > 6 ? 12 : 0)
    const third = name.endsWith('m') ? 3 : 4
    const last = b === bars(t) - 1
    // the thumb on the root, the fingers over it; the last chord is only struck
    for (const [at, up, gain] of last ? [[0, 0, 0.42], [0.12, 7, 0.26], [0.24, 12, 0.24], [0.36, 12 + third, 0.2]] : [[0, 0, 0.4], [1, 7, 0.17], [2, 12, 0.19], [3, 7, 0.24], [4, 12, 0.17], [5, 12 + third, 0.18]]) out.push({ at: b * 6 + at, midi: root + up, gain })
  })
  return out
}

/** One plucked string: a burst that runs round a loop as long as the note and loses its edge on every turn. */
export function pluck(midi: number, rate: number, random = Math.random): Float32Array {
  const loop = rate / hz(midi) - 0.5
  const n = Math.ceil(loop)
  const part = n - loop
  let soft = 0
  const burst = Array.from({ length: n }, () => (soft += 0.45 * (random() * 2 - 1 - soft)))
  // plucked a sixth of the way along, which takes the wire out of it
  const pick = Math.max(1, Math.round(n / 6))
  const string = burst.map((v, i) => v - burst[(i + pick) % n])
  const hold = Math.exp(-6.9 / ((midi < 60 ? 3.2 : 2.2) * hz(midi)))
  const d = new Float32Array(Math.round(rate * 2.6))
  let last = 0
  for (let i = 0, j = 0; i < d.length; i++) {
    const next = (j + 1) % n
    // between two samples, so that it is in tune
    const v = string[j] * (1 - part) + string[next] * part
    d[i] = v * Math.min(1, (d.length - i) / (rate * 0.3))
    string[j] = hold * 0.5 * (v + last)
    last = v
    j = next
  }
  return d
}

/** The whole tune with its last ring, `rate` samples a second. */
export function lute(t: Tune, rate: number, random = Math.random): Float32Array {
  const d = new Float32Array(Math.ceil((lasts(t) + 4) * rate))
  for (const p of plucks(t)) {
    const start = Math.max(0, Math.round((p.at * t.eighth + (random() - 0.3) * 0.012) * rate))
    pluck(p.midi, rate, random).forEach((v, i) => start + i < d.length && (d[start + i] += v * p.gain))
  }
  // a hand on a drum
  for (let b = t.drum; b < bars(t) - 1; b++)
    for (const [at, gain, tone] of [[0, 0.24, 78], [3, 0.13, 92], [5, 0.07, 120]]) {
      const start = Math.round((b * 6 + at) * t.eighth * rate)
      for (let i = 0; i < rate * 0.35 && start + i < d.length; i++) d[start + i] += Math.sin((Math.PI * 2 * tone * i) / rate) * Math.exp((-i / rate) * 14) * gain
    }
  // the wood of the lute, and the room around it
  for (const [ms, back] of [[29, 0.2], [47, 0.17], [83, 0.13], [131, 0.1]]) {
    const n = Math.round((ms / 1000) * rate)
    for (let i = n; i < d.length; i++) d[i] += d[i - n] * back
  }
  let y = 0
  let peak = 0
  for (let i = 0; i < d.length; i++) {
    y += 0.55 * (d[i] - y)
    d[i] = y
    peak = Math.max(peak, Math.abs(y))
  }
  return d.map((v) => (v * 0.9) / peak)
}
