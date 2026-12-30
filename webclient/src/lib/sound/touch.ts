import { bench, even } from './answers'

/*
 * What the things in a 3D room sound like when somebody clicks them. Made in the browser, as short and as quiet as the room.
 */
const SECONDS = { whoosh: 1.7, puff: 0.8, plop: 1.1, blub: 1.2, cloth: 0.9, creak: 1.4, hum: 2.2, chime: 2.4, zap: 0.6, hiss: 1.8, bubble: 1.3, moan: 2.6, dig: 1.4, tick: 0.5, growl: 2.2, purr: 3.2, yip: 0.9, squeak: 0.6, skitter: 0.8, squawk: 1.2, caw: 1.3, hoot: 2, crane: 1.7, coo: 1.5, beep: 1, bell: 3, wind: 1.6, scribble: 1.3, buzz: 1.1, clang: 1.6, knock: 0.7, clank: 0.9, coins: 1.1, strum: 2.4 }
export type Touch = keyof typeof SECONDS
export const TOUCHES = Object.keys(SECONDS) as Touch[]

export function touch(kind: Touch, rate: number, random = Math.random): Float32Array {
  const d = new Float32Array(Math.round(SECONDS[kind] * rate))
  const { TAU, band, swell, voice } = bench(d, rate, random)
  const scaled = (g: number, s: (t: number) => number) => (t: number) => g * s(t)
  /** a tone that rings: its overtones die sooner */
  const bell = (hz: number, tones: [number, number][], at: number, fall: number, g = 1) => tones.forEach(([k, v]) => voice(() => hz * k, [1], scaled(g * v, swell(0.004, fall / Math.sqrt(k), at))))
  switch (kind) {
    case 'whoosh':
      // the air goes by first, then the fire takes a deep breath and settles with a crackle
      band((t) => 350 + 1500 * Math.exp(-(((t - 0.16) / 0.12) ** 2)), 0.9, swell(0.12, 0.13))
      band((t) => 150 + 160 * Math.exp(-Math.max(0, t - 0.3) * 3), 0.8, scaled(1.7, swell(0.22, 0.38, 0.2)))
      for (let i = 0; i < 16; i++) band(() => 1400 + 1800 * random(), 0.5, scaled(0.25 + 0.5 * random(), swell(0.001, 0.006 + 0.008 * random(), 0.45 + random() * 1)))
      break
    case 'puff':
      band((t) => 900 - 600 * Math.min(1, t * 4), 1.2, swell(0.04, 0.09))
      break
    case 'plop':
      // a drop: the hollow it makes rings higher as it closes, and a smaller one follows
      for (const [at, hz, g] of [[0.01, 420, 1], [0.2, 640, 0.4], [0.37, 780, 0.2]]) voice((t) => hz * (1 + 1.4 * Math.max(0, t - at) * 6), [1, 0.15], scaled(g, swell(0.006, 0.045, at)))
      band(() => 1700, 1, scaled(0.18, swell(0.01, 0.16)))
      break
    case 'blub':
      for (const [at, hz, g] of [[0.02, 95, 1], [0.24, 130, 0.6], [0.5, 110, 0.7]]) voice((t) => hz * (1 + 1.1 * Math.max(0, t - at) * 4), [1, 0.35, 0.1], scaled(g, swell(0.03, 0.08, at)))
      band(() => 260, 0.8, scaled(0.5, swell(0.1, 0.35)))
      break
    case 'cloth':
      for (const at of [0, 0.16, 0.36]) band((t) => 700 + 500 * Math.sin((t - at) * 14), 1.1, scaled(1 - at * 1.6, swell(0.05, 0.06, at)))
      break
    case 'creak':
      // wood that gives way, a little at a time
      for (let i = 0; i < 15; i++) voice(() => 170 + i * 9, [1, 0.7, 0.5, 0.3], scaled(0.4 + 0.4 * random(), swell(0.002, 0.018, 0.05 + 1.1 * (i / 15) ** 1.4)))
      band(() => 300, 0.6, scaled(0.4, swell(0.3, 0.4)))
      break
    case 'hum':
      voice((t) => 110 + 70 * Math.sin(Math.min(Math.PI, t * 1.6)), [1, 0.5, 0.35, 0.2], swell(0.5, 0.6))
      voice((t) => 331 + 140 * Math.sin(Math.min(Math.PI, t * 1.6)), [0.25], swell(0.5, 0.6))
      break
    case 'chime':
      for (const [at, hz] of [[0, 659], [0.09, 988], [0.2, 1319]]) bell(hz, [[1, 1], [2.76, 0.3], [5.4, 0.1]], at, 0.7, 0.6)
      break
    case 'zap':
      band((t) => 2600 - 1800 * t, 0.7, (t) => (random() < 0.35 ? 1 : 0.2) * swell(0.002, 0.14)(t))
      voice(() => 100, [0.6, 0.5, 0.5, 0.4, 0.4], swell(0.002, 0.13))
      break
    case 'hiss':
      band((t) => 3000 - 700 * t, 1.1, swell(0.05, 0.45))
      break
    case 'bubble':
      for (let i = 0; i < 9; i++) {
        const [at, hz] = [0.02 + i * 0.1 + random() * 0.05, 380 + random() * 520]
        voice((t) => hz * (1 + Math.max(0, t - at) * 7), [1], scaled(0.4 + 0.5 * random(), swell(0.008, 0.03, at)))
      }
      break
    case 'moan':
      voice((t) => 240 + 60 * Math.sin(t * 1.9) + 5 * Math.sin(TAU * 5 * t), [1, 0.25, 0.1], scaled(0.5, swell(0.7, 0.6)))
      band((t) => 520 + 160 * Math.sin(t * 1.9), 0.12, scaled(0.6, swell(0.7, 0.6)))
      break
    case 'dig':
      for (let i = 0; i < 10; i++) band(() => 250 + 500 * random(), 1, scaled(0.4 + 0.6 * random(), swell(0.006, 0.04, 0.02 + i * 0.09 + random() * 0.05)))
      voice(() => 58, [1, 0.4], swell(0.05, 0.3))
      break
    case 'tick':
      bell(2100, [[1, 1], [2.4, 0.5]], 0, 0.05)
      bell(1900, [[1, 1], [2.4, 0.5]], 0.13, 0.05, 0.7)
      break
    case 'growl': {
      const throat = (t: number) => 0.55 + 0.45 * Math.sin(TAU * 24 * t)
      const up = swell(0.35, 0.6)
      voice((t) => 74 - 12 * t, [1, 0.8, 0.6, 0.4, 0.25], (t) => 0.3 * up(t) * throat(t))
      band(() => 300, 0.5, (t) => 0.7 * up(t) * throat(t))
      break
    }
    case 'purr': {
      // in and out, each breath a row of soft beats
      const breath = (t: number) => 0.35 + 0.65 * Math.sin((TAU * t) / 1.55) ** 2
      const whole = (t: number) => Math.min(1, t / 0.4) * Math.min(1, Math.max(0, 3.1 - t) / 0.7)
      const beat = (t: number) => Math.max(0, Math.sin(TAU * (25 + 2 * Math.sin((TAU * t) / 3.1)) * t)) ** 3
      band(() => 210, 0.9, (t) => whole(t) * breath(t) * beat(t))
      band(() => 620, 0.7, (t) => 0.35 * whole(t) * breath(t) * beat(t))
      break
    }
    case 'yip':
      // two short barks, high and hoarse
      for (const [from, high] of [[0.02, 1], [0.27, 1.12]]) {
        const bark = swell(0.012, 0.07, from)
        const fall = (t: number) => high * (1 + 0.55 * Math.exp(-Math.max(0, t - from) / 0.03))
        voice((t) => 520 * fall(t), [1, 0.6, 0.45, 0.25], scaled(0.6, bark))
        band((t) => 1500 * fall(t), 1.2, scaled(0.8, bark))
      }
      break
    case 'squeak':
      for (const from of [0.01, 0.14, 0.22]) voice((t) => 2700 + 900 * Math.sin(Math.min(Math.PI, Math.max(0, t - from) * 40)), [1, 0.2], scaled(0.5, swell(0.008, 0.035, from)))
      break
    case 'squawk':
      // hoarse, up and down again
      for (const [from, high] of [[0.02, 1], [0.36, 1.18], [0.62, 0.9]]) {
        const cry = (t: number) => high * (1 + 0.35 * Math.sin(Math.min(Math.PI, Math.max(0, t - from) * 13)))
        voice((t) => 760 * cry(t) * (1 + 0.06 * Math.sin(TAU * 74 * t)), [1, 0.8, 0.7, 0.5, 0.35], scaled(0.4, swell(0.02, 0.09, from)))
        band((t) => 2300 * cry(t), 0.8, scaled(0.7, swell(0.02, 0.08, from)))
      }
      break
    case 'caw':
      for (const from of [0.03, 0.55]) {
        const rough = (t: number) => (0.55 + 0.45 * Math.sin(TAU * 62 * t)) * swell(0.03, 0.13, from)(t)
        voice((t) => 400 - 110 * Math.max(0, t - from), [1, 0.9, 0.8, 0.6, 0.4, 0.3], scaled(0.5, rough))
        band(() => 1250, 0.9, scaled(0.8, rough))
      }
      break
    case 'hoot':
      for (const [from, long, g] of [[0.04, 0.1, 0.6], [0.5, 0.07, 0.4], [0.74, 0.3, 1]]) voice((t) => 305 + 22 * Math.exp(-Math.max(0, t - from) * 9), [1, 0.12, 0.05], scaled(g, swell(0.05, long, from)))
      break
    case 'crane':
      // a rolling trumpet
      voice((t) => 520 + 170 * Math.min(1, t * 2.2) + 26 * Math.sin(TAU * 23 * t), [1, 0.8, 0.6, 0.4, 0.2], (t) => 0.5 * (0.6 + 0.4 * Math.sin(TAU * 23 * t)) * swell(0.12, 0.35)(t))
      break
    case 'coo':
      for (const [from, long] of [[0.03, 0.12], [0.36, 0.26]]) voice((t) => 330 + 70 * Math.sin(Math.min(Math.PI, Math.max(0, t - from) * 6)) + 12 * Math.sin(TAU * 26 * t), [1, 0.25, 0.08], scaled(0.7, swell(0.05, long, from)))
      for (let i = 0; i < 9; i++) band(() => 900, 0.9, scaled(0.5 - i * 0.04, swell(0.012, 0.022, 0.3 + i * 0.085)))
      break
    case 'beep':
      for (const [from, hz] of [[0.02, 880], [0.16, 1320], [0.3, 1175], [0.5, 1760]]) voice((t) => hz * (1 + 0.04 * Math.sin(TAU * 11 * t)), [1, 0, 0.18], scaled(0.5, swell(0.008, 0.06, from)))
      break
    case 'bell':
      for (const at of [0.01, 0.62]) bell(620, [[1, 0.6], [2.01, 0.5], [2.76, 0.35], [5.4, 0.2]], at, 1.1, at < 0.1 ? 1 : 0.8)
      break
    case 'wind':
      // a spring wound up, click by click
      for (let i = 0; i < 17; i++) band(() => 1500 + 60 * i, 1, scaled(0.4 + 0.03 * i, swell(0.001, 0.01, 0.03 + i * 0.075 + 0.012 * random())))
      break
    case 'scribble':
      for (let i = 0; i < 11; i++) band((t) => 2600 + 700 * Math.sin(t * 50 + i), 0.9, scaled(0.3 + 0.4 * random(), swell(0.02, 0.03, 0.02 + i * 0.1)))
      break
    case 'buzz':
      // a tube of light that catches
      for (const [from, long] of [[0.02, 0.03], [0.16, 0.02], [0.3, 0.3]]) voice(() => 120, [0.6, 1, 0.5, 0.7, 0.3, 0.4], scaled(0.4, swell(0.004, long, from)))
      break
    case 'skitter':
      // small claws on stone, faster and then gone
      for (let n = 0, at = 0.02; n < 14; n++, at += 0.045 + 0.02 * random()) {
        const from = at
        band(() => 2300 + 260 * (n % 3), 0.6, scaled(1 - n / 16, swell(0.002, 0.008, from)))
      }
      break
    case 'clang':
      bell(523, [[1, 1], [2.32, 0.7], [3.85, 0.5], [5.1, 0.3]], 0, 0.4)
      band(() => 3200, 1, scaled(0.5, swell(0.001, 0.02)))
      break
    case 'knock':
      // hollow wood that lands on its foot again, twice
      for (const [at, g] of [[0, 1], [0.23, 0.45], [0.42, 0.2]]) {
        bell(185, [[1, 1], [2.1, 0.5], [3.3, 0.2]], at, 0.05, g)
        band(() => 700, 1, scaled(0.5 * g, swell(0.001, 0.012, at)))
      }
      break
    case 'clank':
      for (const [at, g] of [[0, 1], [0.22, 0.4], [0.4, 0.2]]) bell(310, [[1, 1], [1.83, 0.6], [2.9, 0.5], [4.7, 0.25]], at, 0.12, g)
      break
    case 'coins':
      for (let i = 0; i < 18; i++) bell(2600 + 2400 * random(), [[1, 1], [1.7, 0.5]], 0.02 + 0.65 * random() ** 1.5, 0.05, 0.3 + 0.7 * random())
      break
    case 'strum':
      // up the strings of a lute, a D minor chord
      for (const [i, hz] of [146.8, 220, 293.7, 349.2, 440].entries()) for (const [k, g] of [[1, 1], [2, 0.5], [3, 0.3], [4, 0.15], [5, 0.08]]) voice(() => hz * k, [1], scaled(0.5 * g, swell(0.003, 0.75 / k, i * 0.045)))
      break
  }
  return even(d, rate, 0.15)
}
