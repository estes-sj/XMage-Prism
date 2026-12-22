/*
 * The modern sound pack: every sound is made in the browser with Web Audio, no files.
 *
 * Ported from xmage-nexus (https://github.com/Adamychen/xmage-nexus, web/src/audio/soundSynthesizer.ts), which is
 * released under the MIT License, the same licence as XMage. Thanks to its authors.
 * Victory follows the shape of the CC0 "game-win" recording on Openverse, defeat the MIT earshot "lose/descend"; both made anew here.
 */

import { TABLE_SOUNDS, isTableSound, tableSound, type TableSound } from './table'

type PackSound =
  | 'tap'
  | 'play_card'
  | 'draw'
  | 'stack_cast'
  | 'priority'
  | 'combat_hit'
  | 'life_gain'
  | 'life_loss'
  | 'destroy'
  | 'game_start'
  | 'victory'
  | 'defeat'
  | 'timer_tick'
  | 'ui_click'
  | 'prompt_open'
  | 'whisper'
  | 'player_join'
  | 'player_leave'
  | 'impact_heavy'
  | 'impact_epic'
  | 'heartbeat'
  | 'exile'
  | 'projectile_launch'
  | 'projectile_impact'
  | 'card_land'
  | 'coin_flip'
  | 'shuffle'
  | 'dice_roll'

export type SoundKey = PackSound | TableSound

export const SOUND_KEYS: SoundKey[] = [...TABLE_SOUNDS, 'tap', 'play_card', 'draw', 'stack_cast', 'priority', 'combat_hit', 'life_gain', 'life_loss', 'destroy', 'game_start', 'victory', 'defeat', 'timer_tick', 'ui_click', 'prompt_open', 'whisper', 'player_join', 'player_leave', 'impact_heavy', 'impact_epic', 'heartbeat', 'exile', 'projectile_launch', 'projectile_impact', 'card_land', 'coin_flip', 'shuffle', 'dice_roll']

const TAU = 2 * Math.PI
const rnd = () => Math.random() * 2 - 1

function make(sr: number, dur: number, f: (t: number) => number) {
  const d = new Float32Array(Math.floor(sr * dur))
  for (let i = 0; i < d.length; i++) d[i] = f(i / sr)
  return d
}
/** one-pole low-pass; call once per sample */
function lp(sr: number, hz: number) {
  const a = 1 - Math.exp((-TAU * hz) / sr)
  let y = 0
  return (x: number) => (y += a * (x - y))
}
function hp(sr: number, hz: number) {
  const l = lp(sr, hz)
  return (x: number) => x - l(x)
}
/** band of noise: high-pass then two low-passes */
function band(sr: number, lo: number, hi: number) {
  const h = hp(sr, lo), l1 = lp(sr, hi), l2 = lp(sr, hi)
  return (x: number) => l2(l1(h(x)))
}
/** a marimba-like struck bar: fundamental, the 4x partial that dies fast, a felt mallet click */
function mallet(f: number, t: number, ring = 2 + f / 260) {
  if (t < 0) return 0
  const att = Math.min(1, t / 0.002)
  return att * (Math.sin(TAU * f * t) * Math.exp(-t * ring) + 0.3 * Math.sin(TAU * 4 * f * t) * Math.exp(-t * ring * 6) + 0.08 * Math.sin(TAU * 9.9 * f * t) * Math.exp(-t * 90))
}
/** soft brass-like tone: a few harmonics, swelling in and released at `off` */
function horn(f: number, t: number, off: number, rel = 0.18) {
  if (t < 0) return 0
  const env = Math.min(1, t / 0.025) * (t < off ? 1 - 0.25 * (t / off) : 0.75 * Math.exp(-(t - off) / rel))
  return env * (Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * 2 * f * t) + 0.13 * Math.sin(TAU * 3 * f * t) + 0.08 * Math.sin(TAU * 4 * f * t)) + (Math.sin(TAU * 5 * f * t) * 0.25 + Math.sin(TAU * 8 * f * t) * 0.12) * Math.exp(-t * 25) * Math.min(1, t / 0.004)
}
/** a chord with a raised-cosine (click-free) attack */
function chord(t: number, att: number, decay: number, notes: number[], gains: number[]) {
  if (t < 0) return 0
  let v = 0
  notes.forEach((f, i) => (v += Math.sin(TAU * f * t) * gains[i]))
  return v * swell(t, att) * Math.exp(-t * decay)
}
const swell = (t: number, att: number) => (t < att ? 0.5 - 0.5 * Math.cos((Math.PI * t) / att) : 1)
/** a hum with its 2nd and 3rd harmonics, so the weight is still heard on small speakers */
const hum = (f: number, t: number) => Math.sin(TAU * f * t) + 0.35 * Math.sin(TAU * 2 * f * t) + 0.15 * Math.sin(TAU * 3 * f * t)
function fade(d: Float32Array, sr: number, ms = 30) {
  const n = Math.min(d.length, Math.floor((sr * ms) / 1000))
  for (let i = 0; i < n; i++) d[d.length - 1 - i] *= i / n
  return d
}
const peak = (d: Float32Array) => d.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
/** resample: pitch and length move together */
function pitch(d: Float32Array, semis: number) {
  const r = 2 ** (semis / 12), o = new Float32Array(Math.floor(d.length / r))
  for (let i = 0; i < o.length; i++) {
    const x = i * r, j = Math.floor(x), f = x - j
    o[i] = (d[j] ?? 0) * (1 - f) + (d[j + 1] ?? 0) * f
  }
  return o
}
/** two-pole low-pass at 1800 Hz, the peak kept */
function mellow(d: Float32Array, sr: number) {
  const a = 1 - Math.exp((-TAU * 1800) / sr)
  let y1 = 0, y2 = 0
  const o = d.map((v) => (y2 += a * ((y1 += a * (v - y1)) - y2)))
  const g = peak(d) / (peak(o) || 1)
  return o.map((v) => v * g)
}

const C3 = 130.81, C4 = 261.63, D4 = 293.66, Eb4 = 311.13, G4 = 392, A4 = 440, B4 = 493.88, C5 = 523.25, D5 = 587.33, Eb5 = 622.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5

type Gen = (sr: number) => Float32Array
const GEN: Record<Exclude<PackSound, 'exile'>, Gen> = {
  tap: (sr) => make(sr, 0.05, (t) => (Math.sin(TAU * (580 * Math.exp(-t * 90) + 120) * t) * 0.8 + rnd() * Math.exp(-t * 350) * 0.4) * Math.exp(-t * 85) * 0.9),
  // a thump with a crisp card slap on top
  play_card: (sr) => {
    const h = hp(sr, 2500)
    return make(sr, 0.12, (t) => Math.tanh((Math.sin(TAU * (140 * Math.exp(-t * 40) + 50) * t) * Math.exp(-t * 38) * 0.8 + h(rnd()) * Math.exp(-t * 260) * 0.9) * 1.3) * 0.85)
  },
  // a low smooth paper slide out of the deck, a small edge flick at the end
  draw: (sr) => {
    const b = band(sr, 250, 750), flick = hp(sr, 750)
    return fade(make(sr, 0.12, (t) => {
      const slide = t < 0.09 ? b(rnd()) * Math.sin(Math.PI * Math.min(1, t / 0.09)) ** 0.7 * 0.8 : 0
      const u = t - 0.085
      const fl = flick(rnd())
      return slide + (u >= 0 ? fl * 0.9 * Math.exp(-u * 500) : 0)
    }), sr, 20)
  },
  // an A minor chord fading in over a low hum
  stack_cast: (sr) => fade(make(sr, 0.65, (t) => (chord(t, 0.06, 8, [329.63, 440, 659.25], [1, 0.7, 0.5]) + hum(110, t) * swell(t, 0.06) * Math.exp(-t * 5) * 0.8 + Math.sin(TAU * 55 * t) * swell(t, 0.06) * Math.exp(-t * 4.5) * 0.4) * 0.3), sr, 80),
  priority: (sr) => make(sr, 0.3, (t) => (Math.sin(TAU * C5 * t) + Math.sin(TAU * G5 * t) * 0.35) * Math.min(1, t / 0.012) * Math.exp(-t * 10) * 0.42),
  // a thud with a mid-range smack
  combat_hit: (sr) => {
    const b = band(sr, 700, 2200)
    return make(sr, 0.16, (t) => Math.tanh((Math.sin(TAU * (110 * Math.exp(-t * 35) + 45) * t) * 0.8 + b(rnd()) * Math.exp(-t * 60) * 3) * 1.3) * Math.exp(-t * 22) * 0.7)
  },
  // two rising steps with a gentle shimmer
  life_gain: (sr) => make(sr, 0.38, (t) => {
    const u = t - 0.08
    const f1 = Math.sin(TAU * 440 * t) * (t < 0.09 ? 0.55 : 0.18)
    const f2 = u >= 0 ? (Math.sin(TAU * 880 * u) + Math.sin(TAU * 883 * u)) * 0.3 * Math.min(1, u / 0.01) : 0
    const f3 = u >= 0 ? Math.sin(TAU * 1320 * u) * 0.2 : 0
    return (f1 + f2 + f3) * Math.min(1, t / 0.01) * Math.exp(-t * 7) * 0.45
  }),
  // a lower thud with a short falling tone
  life_loss: (sr) => make(sr, 0.22, (t) => Math.sin(TAU * (80 * Math.exp(-t * 25) + 34) * t) * Math.exp(-t * 20) * 0.55 + Math.sin(TAU * (420 - 600 * t) * t) * Math.exp(-t * 18) * 0.15),
  // a low crack and small crumbling grains
  destroy: (sr) => {
    const l = lp(sr, 1800)
    const grains = Array.from({ length: 7 }, (_, k) => ({ at: 0.03 + k * 0.03 + Math.random() * 0.02, amp: 0.7 - k * 0.08 }))
    return fade(make(sr, 0.3, (t) => {
      let g = 0
      for (const x of grains) if (t >= x.at) g += Math.exp(-(t - x.at) * 120) * x.amp
      return Math.tanh(l(rnd()) * (g + Math.exp(-t * 30) * 1.5) * 1.6 + Math.sin(TAU * 70 * t) * Math.exp(-t * 18) * 0.4) * 0.6
    }), sr)
  },
  // three rising marimba notes, a low C under the last
  game_start: (sr) => fade(make(sr, 0.9, (t) => (mallet(C5, t) + mallet(E5, t - 0.12) + mallet(G5, t - 0.24) + mallet(C4, t - 0.24, 3) * 0.6) * 0.32), sr, 80),
  // a C chord with the tune going up, a step through D and G, a held C over G
  victory: (sr) => {
    const notes: Array<[number, number, number, number]> = [
      // freq, start, release at, gain
      [C4, 0, 0.42, 0.5], [C5, 0, 0.42, 0.35], [E5, 0.02, 0.26, 0.35], [G5, 0.26, 0.36, 0.3], [B4, 0.34, 0.46, 0.3],
      [D4, 0.48, 0.96, 0.45], [A4, 0.62, 0.96, 0.4], [D5, 0.66, 0.96, 0.25], [E5, 0.72, 0.9, 0.3],
      [G4, 1.0, 1.42, 0.5], [C5, 1.1, 1.5, 0.35], [E5, 1.18, 1.5, 0.3], [G5, 1.26, 1.5, 0.35],
    ]
    return fade(make(sr, 1.95, (t) => {
      let v = 0
      for (const [f, s, off, g] of notes) v += horn(f, t - s, off - s) * g
      return Math.tanh(v * 0.55) * 0.75
    }), sr)
  },
  // G5, Eb5, C5 on a marimba, then a low C minor chord that rings out
  defeat: (sr) => fade(make(sr, 2.4, (t) => {
    const run = mallet(G5, t) + mallet(Eb5, t - 0.15) + mallet(C5, t - 0.3)
    const low = mallet(C4, t - 0.52, 1.6) + mallet(Eb4, t - 0.53, 1.7) * 0.8 + mallet(G4, t - 0.54, 1.8) * 0.7 + mallet(C4 / 2, t - 0.52, 1.4) * 0.5
    return Math.tanh((run * 0.35 + low * 0.4) * 1.1) * 0.8
  }), sr, 200),
  // a soft wooden tock
  timer_tick: (sr) => make(sr, 0.035, (t) => (Math.sin(TAU * 1500 * t) * Math.exp(-t * 160) + 0.3 * Math.sin(TAU * 4100 * t) * Math.exp(-t * 400)) * 0.45),
  ui_click: (sr) => make(sr, 0.012, (t) => Math.sin(TAU * (900 * Math.exp(-t * 350) + 260) * t) * Math.exp(-t * 300) * 0.38),
  // two notes, a soft third harmonic, a gentle start
  prompt_open: (sr) => make(sr, 0.18, (t) => {
    const tone = (f: number, u: number) => Math.sin(TAU * f * u) + 0.15 * Math.sin(TAU * 3 * f * u)
    const f1 = tone(E5, t) * (t < 0.07 ? 0.5 : 0.1)
    const f2 = t >= 0.06 ? tone(987.77, t - 0.06) * 0.6 * Math.min(1, (t - 0.06) / 0.006) : 0
    return (f1 + f2) * Math.min(1, t / 0.006) * Math.exp(-t * 15) * 0.45
  }),
  whisper: (sr) => make(sr, 0.14, (t) => (Math.sin(TAU * 740 * t) * (t < 0.06 ? 0.5 : 0.1) + (t >= 0.05 ? Math.sin(TAU * 987.77 * (t - 0.05)) * 0.6 : 0)) * Math.exp(-t * 18) * 0.45),
  // two marimba notes rising a fourth
  player_join: (sr) => fade(make(sr, 0.6, (t) => (mallet(G5, t, 6) + mallet(C6, t - 0.12, 5)) * 0.38), sr),
  player_leave: (sr) => make(sr, 0.16, (t) => (Math.sin(TAU * G5 * t) * (t < 0.07 ? 0.55 : 0.1) + (t >= 0.06 ? Math.sin(TAU * C5 * (t - 0.06)) * 0.65 : 0)) * Math.exp(-t * 16) * 0.5),
  // a tight low punch
  impact_heavy: (sr) => fade(make(sr, 0.45, (t) => Math.tanh((Math.sin(TAU * (75 * Math.exp(-t * 9) + 36) * t) + (t < 0.012 ? rnd() * 0.6 : 0)) * 1.8) * Math.exp(-t * 8) * 0.8), sr),
  // a swell of air into the boom, a low chord ringing after
  impact_epic: (sr) => {
    const l = lp(sr, 2500)
    const at = 0.16
    return fade(make(sr, 1.3, (t) => {
      const air = t < at ? l(rnd()) * (t / at) ** 2 * 1.2 : 0
      const dt = t - at
      const hit = dt >= 0 ? Math.tanh((Math.sin(TAU * (62 * Math.exp(-dt * 6) + 28) * dt) + (dt < 0.03 ? rnd() * 0.5 : 0)) * 1.6) * Math.exp(-dt * 3.2) * 0.8 : 0
      const ring = dt >= 0 ? (Math.sin(TAU * C3 * dt) + Math.sin(TAU * 196 * dt) * 0.7 + Math.sin(TAU * C4 * dt) * 0.5) * Math.exp(-dt * 2.2) * 0.12 * Math.min(1, dt / 0.05) : 0
      return air + hit + ring
    }), sr, 120)
  },
  // two soft low beats
  heartbeat: (sr) => {
    const l = lp(sr, 200)
    const beat = (t: number) => (t < 0 ? 0 : Math.sin(TAU * (48 * Math.exp(-t * 9) + 32) * t) * Math.exp(-t * 22) * Math.min(1, t / 0.008))
    return make(sr, 0.5, (t) => Math.tanh(l(beat(t) + beat(t - 0.22) * 0.65) * 2.5) * 0.7)
  },
  // a whoosh with a faint rising zing
  projectile_launch: (sr) => {
    const dur = 0.32
    let low = 0
    return make(sr, dur, (t) => {
      const cutoff = 350 + 700 * Math.sin((Math.PI * t) / dur)
      low += (1 - Math.exp((-TAU * cutoff) / sr)) * (rnd() - low)
      const body = Math.sin(TAU * (170 + 60 * (t / dur)) * t) * 0.3
      return (low * 0.9 + body) * Math.min(1, t / 0.03) * Math.exp(-t * 8) * 0.35 + Math.sin(TAU * (600 + 900 * t) * t) * Math.min(1, t / 0.04) * Math.exp(-t * 10) * 0.05
    })
  },
  // a hit that leaves a little debris
  projectile_impact: (sr) => {
    const l = lp(sr, 2000)
    const grains = Array.from({ length: 5 }, (_, k) => ({ at: 0.04 + k * 0.035 + Math.random() * 0.02, amp: 0.5 - k * 0.08 }))
    return fade(make(sr, 0.32, (t) => {
      let g = 0
      for (const x of grains) if (t >= x.at) g += Math.exp(-(t - x.at) * 130) * x.amp
      return Math.tanh(Math.sin(TAU * (80 + 160 * Math.exp(-t * 30)) * t) * Math.exp(-t * 16) * 1.2 + l(rnd()) * g * 1.4) * 0.6
    }), sr)
  },
  // a short low thump that settles fast
  card_land: (sr) => {
    let l = 0
    return make(sr, 0.22, (t) => {
      const body = Math.sin(TAU * (48 + 90 * Math.exp(-t * 30)) * t) * Math.exp(-t * 20)
      const wood = Math.sin(TAU * 200 * t) * Math.exp(-t * 60) * 0.25
      l = l * 0.7 + rnd() * 0.3
      return Math.tanh((body * 1.1 + wood + l * Math.exp(-t * 50) * 0.4) * 1.5) * 0.7
    })
  },
  // a spinning metal ring that lands with two clinks
  coin_flip: (sr) => {
    const clinks = [0.72, 0.8]
    return fade(make(sr, 1.0, (t) => {
      const wob = 0.6 + 0.4 * Math.sin(TAU * (22 + 20 * t) * t)
      const ring = (Math.sin(TAU * 3100 * t) + 0.5 * Math.sin(TAU * 3100 * 2.76 * t) + 0.25 * Math.sin(TAU * 3100 * 5.4 * t)) * Math.exp(-t * 4.5) * wob * 0.3
      let cl = 0
      for (const at of clinks) if (t >= at) cl += Math.sin(TAU * 3700 * (t - at)) * Math.exp(-(t - at) * 60) * 0.45 + rnd() * Math.exp(-(t - at) * 900) * 0.35
      return Math.tanh((ring + cl) * 1.2) * 0.8
    }), sr, 60)
  },
  // a muffled riffle with a felt tap
  shuffle: (sr) => {
    const flicks: number[] = []
    for (let at = 0.03, n = 0; at < 0.38; n++) {
      flicks.push(at)
      at += 0.026 - 0.01 * Math.min(1, n / 14)
    }
    const b = band(sr, 250, 1100)
    const l = lp(sr, 250)
    return fade(make(sr, 0.6, (t) => {
      let e = 0
      for (const at of flicks) if (t >= at && t - at < 0.06) e += Math.min(1, (t - at) / 0.005) * Math.exp(-(t - at) * 85)
      const n = rnd()
      const tap = t >= 0.45 ? (l(n) * 4 + Math.sin(TAU * 80 * (t - 0.45))) * Math.exp(-(t - 0.45) * 30) * 0.4 : 0
      return b(n) * e + tap
    }), sr, 60)
  },
  // a quick dense rattle that skitters to a stop
  dice_roll: (sr) => {
    const hits: Array<{ at: number; amp: number; hz: number }> = []
    for (let at = 0.03; at < 0.6; at += 0.03 + Math.random() * 0.05 + at * 0.06) hits.push({ at, amp: Math.max(0.15, 1 - at * 1.5) * (0.6 + Math.random() * 0.4), hz: 1300 + Math.random() * 1200 })
    const l = lp(sr, 4000)
    return fade(make(sr, 0.75, (t) => {
      let v = 0
      for (const c of hits) {
        const dt = t - c.at
        if (dt < 0 || dt > 0.08) continue
        v += (Math.sin(TAU * c.hz * dt) * Math.exp(-dt * 110) * 0.45 + Math.sin(TAU * 380 * dt) * Math.exp(-dt * 60) * 0.35 + rnd() * Math.exp(-dt * 800) * 0.5) * c.amp
      }
      return l(v) * 0.7
    }), sr)
  },
}

/** peak level of each sound, so a new design is as loud as the one it replaced */
const LEVEL: Record<Exclude<PackSound, 'exile'>, number> = { tap: 0.93, play_card: 0.73, draw: 0.78, stack_cast: 0.58, priority: 0.48, combat_hit: 0.58, life_gain: 0.33, life_loss: 0.57, destroy: 0.3, game_start: 0.37, victory: 0.25, defeat: 0.39, timer_tick: 0.48, ui_click: 0.35, prompt_open: 0.27, whisper: 0.22, player_join: 0.6, player_leave: 0.27, impact_heavy: 0.78, impact_epic: 0.78, heartbeat: 0.63, projectile_launch: 0.15, projectile_impact: 0.56, card_land: 0.68, coin_flip: 0.58, shuffle: 0.2, dice_roll: 0.55 }
/** last touch: shift by semitones (length moves too) or soften the top */
const AFTER: Partial<Record<SoundKey, number | 'mellow'>> = { tap: -3, combat_hit: -3, life_gain: 'mellow', victory: 3, defeat: -3, ui_click: -3, prompt_open: 'mellow', whisper: -3, player_join: -3, player_leave: -3, impact_heavy: 3, impact_epic: 'mellow', heartbeat: 'mellow', projectile_impact: -3, dice_roll: 'mellow' }

/**
 * Exile, in stereo: six filtered air layers 34 ms apart, spread left to right, with a quiet high ring at 210 ms and a
 * small room. No impact. Its own level and no pitch shift: the other sounds' generic path stays mono and unchanged.
 */
function exile(sr: number): [Float32Array, Float32Array] {
  const n = Math.round(sr * 1.6)
  const L = new Float32Array(n), R = new Float32Array(n)
  const layer = (at: number, len: number, pan: number, fn: (u: number) => number) => {
    const o = Math.round(at * sr), l = Math.round(len * sr), gl = Math.sqrt(1 - pan), gr = Math.sqrt(1 + pan)
    // edges in samples of the 48 kHz design, scaled to this rate
    const tail = (190 * sr) / 48000, head = (14 * sr) / 48000
    for (let i = 0; i < l && i + o < n; i++) {
      const v = fn(i / sr) * Math.min(1, (l - 1 - i) / tail, i / head)
      L[i + o] += v * gl
      R[i + o] += v * gr
    }
  }
  const tone = (t: number, f: number, g: number, life: number, pan = 0, attack = 0.001, bend = 0, rate = 0.016) =>
    layer(t, life * 6, pan, (u) => g * Math.sin(TAU * (u * f + bend * rate * (1 - Math.exp(-u / rate)))) * Math.exp(-u / life) * (1 - Math.exp(-u / attack)))
  const noise = (t: number, len: number, g: number, lo: number, hi: number, pan: number, rise: number, dec: number) => {
    const a = 1 - Math.exp((-TAU * lo) / sr), b = 1 - Math.exp((-TAU * hi) / sr)
    let v = 0, w = 0, l = 0
    layer(t, len, pan, (u) => {
      const x = rnd()
      l += a * (x - l)
      v += b * (x - l - v)
      w += b * (v - w)
      return g * w * (1 - Math.exp(-u / rise)) * Math.exp(-u / dec) * Math.min(1, (1 - u / len) * 6)
    })
  }
  const ring = (t: number, f: number, g: number, life: number) =>
    [1, 2.009, 3.97, 5.41, 7.06].forEach((r, i) => tone(t + 0.0003 * i, f * r, g * [1, 0.36, 0.16, 0.095, 0.05][i], life / (1 + i * 0.67), 0, 0.0008 + i * 0.0002))
  for (let i = 0; i < 6; i++) {
    const t = i * 0.034
    noise(t, 0.28, 0.23, 470 + i * 390, 2200 + i * 495, (i - 2.5) * 0.18, 0.03, 0.073)
    tone(t, 587.33 * (i % 2 ? 1.5 : 1) + i * 0.7, 0.043, 0.105, (i - 2.5) * 0.23, 0.03, -120, 0.028)
  }
  ring(0.21, 1174.66, 0.043, 0.14)
  // early reflections, alternating sign, each channel into itself
  const dry = [L.slice(), R.slice()]
  for (let i = 0; i < 20; i++) {
    const t = 0.012 + i * 0.007 + Math.random() * 0.006
    const off = Math.round(t * sr), amp = (i % 2 ? 1 : -1) * 0.26 * Math.exp(-t * 18)
    const ch = i % 2 ? R : L, src = dry[i % 2]
    for (let j = 0; j < n - off; j++) ch[j + off] += src[j] * amp
  }
  let end = n - 1
  while (end > 0 && Math.abs(L[end]) + Math.abs(R[end]) < 0.0001) end--
  const len = Math.min(n, end + 100)
  return [L.slice(0, len).map((v) => v * EXILE_GAIN), R.slice(0, len).map((v) => v * EXILE_GAIN)]
}
/** the same loudness as the old Exile, measured against the level-matched A and B listening renders */
const EXILE_GAIN = 1.54

export function synthesizeSound(ctx: AudioContext, key: SoundKey): AudioBuffer {
  const sr = ctx.sampleRate
  if (key === 'exile') {
    const [l, r] = exile(sr)
    const stereo = ctx.createBuffer(2, l.length, sr)
    stereo.getChannelData(0).set(l)
    stereo.getChannelData(1).set(r)
    return stereo
  }
  if (isTableSound(key)) {
    const d = tableSound(sr, key)
    const own = ctx.createBuffer(1, d.length, sr)
    own.getChannelData(0).set(d)
    return own
  }
  const raw = GEN[key](sr)
  const g = LEVEL[key] / (peak(raw) || 1)
  let d = raw.map((v) => v * g)
  const after = AFTER[key]
  if (after === 'mellow') d = mellow(d, sr)
  else if (after) d = pitch(d, after)
  const buf = ctx.createBuffer(1, Math.max(1, d.length), sr)
  buf.getChannelData(0).set(d)
  return buf
}
