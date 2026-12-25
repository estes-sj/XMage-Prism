import { useEffect } from 'react'
import { useStore } from '../../state/store'
import { isRoom } from '../looks'
import { roomBus } from '../sounds'
import { useSettings } from '../useSettings'

/*
 * The quiet sound of a room, made in the browser: a few seconds of fire, wind, water or humming coils per layer, which
 * are played over and over. The layers have different lengths, so together they do not repeat where one hears it.
 */
type Layer = 'fire' | 'wind' | 'hum' | 'water' | 'leaves' | 'crickets' | 'deep' | 'clock' | 'lava'

export const ROOM_SOUND: Record<string, Partial<Record<Layer, number>>> = {
  manor: { fire: 1, wind: 0.25, clock: 0.35 },
  foundry: { hum: 0.8, fire: 0.35, deep: 0.3 },
  grove: { leaves: 0.7, water: 0.5, crickets: 0.25 },
  icehall: { wind: 1, water: 0.12 },
  lavahall: { lava: 1, fire: 0.4, deep: 0.4 },
  skytemple: { wind: 0.7, water: 0.45, fire: 0.2 },
  library: { fire: 0.25, clock: 0.6, wind: 0.2 },
  sunken: { deep: 1, water: 0.5 },
  graveyard: { wind: 0.7, crickets: 0.5, leaves: 0.3 },
  desert: { wind: 0.8, fire: 0.6 },
}
const SECONDS: Record<Layer, number> = { fire: 9, wind: 13, hum: 6, water: 7, leaves: 11, crickets: 8, deep: 12, clock: 8, lava: 10 }

/** One layer, `rate` samples a second. Its end runs into its beginning, so it can be played in a loop. */
export function layer(kind: Layer, rate: number, random = Math.random): Float32Array {
  const n = SECONDS[kind] * rate
  // a third of a second more, which is laid under the beginning
  const over = Math.round(rate / 3)
  const d = new Float32Array(n + over)
  const TAU = Math.PI * 2
  const noise = () => random() * 2 - 1
  /** noise with only what is below `hz(t)` */
  const low = (hz: (t: number) => number, gain: (t: number) => number) => {
    let y = 0
    let z = 0
    for (let i = 0; i < d.length; i++) {
      const t = i / rate
      const k = 1 - Math.exp((-TAU * hz(t)) / rate)
      y += k * (noise() - y)
      z += k * (y - z)
      d[i] += z * gain(t)
    }
  }
  /** a short sound at a random time, again and again */
  const drops = (perSecond: number, one: (at: number) => void) => {
    for (let k = 0; k < perSecond * SECONDS[kind]; k++) one(Math.floor(random() * n))
  }
  const ring = (at: number, hz: number, fall: number, gain: number, bend = 0) => {
    for (let i = 0; i < rate * Math.min(0.4, 6 / fall) && at + i < d.length; i++) {
      const t = i / rate
      d[at + i] += Math.sin(TAU * (hz + bend * t) * t) * Math.exp(-t * fall) * Math.min(1, t * 400) * gain
    }
  }
  // whole turns in the loop, so a slow swell has no seam either
  const swell = (turns: number, by: number) => (t: number) => 1 - by + by * Math.sin((TAU * turns * t) / SECONDS[kind])
  if (kind === 'fire' || kind === 'lava') {
    low(() => (kind === 'fire' ? 190 : 90), (t) => 2.6 * swell(3, 0.25)(t))
    if (kind === 'fire') drops(13, (at) => {
      const g = 0.05 + 0.3 * random() ** 4
      const fall = 300 + random() * 900
      for (let i = 0; i < rate * 0.02 && at + i < d.length; i++) d[at + i] += noise() * g * Math.exp((-i / rate) * fall)
    })
    else drops(1.6, (at) => ring(at, 55 + random() * 50, 9, 0.25, 90))
  } else if (kind === 'wind') low((t) => 330 + 210 * Math.sin((TAU * 2 * t) / 13) + 90 * Math.sin((TAU * 5 * t) / 13), (t) => 1.5 * swell(3, 0.4)(t))
  else if (kind === 'leaves') low((t) => 2600 + 900 * Math.sin((TAU * 3 * t) / 11), (t) => 0.22 * swell(4, 0.45)(t))
  else if (kind === 'water') {
    low(() => 900, () => 0.25)
    drops(9, (at) => ring(at, 500 + random() * 900, 22 + random() * 20, 0.05 * random(), 1200))
  } else if (kind === 'deep') low((t) => 85 + 25 * Math.sin((TAU * 2 * t) / 12), (t) => 4 * swell(2, 0.3)(t))
  else if (kind === 'hum') for (let i = 0; i < d.length; i++) {
    const t = i / rate
    d[i] = (0.13 * Math.sin(TAU * 50 * t) + 0.08 * Math.sin(TAU * 100 * t) + 0.03 * Math.sin(TAU * 200 * t)) * swell(2, 0.2)(t) + noise() * 0.004
  } else if (kind === 'crickets') for (let i = 0; i < d.length; i++) {
    const t = i / rate
    // three chirps, then a rest
    const beat = (t * 2) % 1
    d[i] = Math.sin(TAU * 4300 * t) * Math.max(0, Math.sin(TAU * 13 * beat)) * (beat < 0.23 ? 0.05 : 0) * swell(1, 0.5)(t)
  } else for (let s = 0; s < SECONDS.clock; s++) ring(s * rate, s % 2 ? 1900 : 2300, 130, 0.16)
  for (let i = 0; i < over; i++) {
    const u = i / over
    d[i] = d[i] * Math.sqrt(u) + d[n + i] * Math.sqrt(1 - u)
  }
  const one = d.slice(0, n)
  // random peaks may add up: never above full volume
  const peak = one.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
  return peak > 0.9 ? one.map((v) => (v * 0.9) / peak) : one
}

/** The room heard now, and how to change it: null fades it out. */
function player() {
  let now: string | null = null
  let out: GainNode | null = null
  let playing: AudioBufferSourceNode[] = []
  const buffers = new Map<Layer, AudioBuffer>()
  return (want: string | null) => {
    if (want === now) return
    const bus = roomBus()
    if (want && !bus) return // no sound yet: asked again soon
    now = want
    if (out) {
      const [gone, old] = [out, playing]
      gone.gain.setTargetAtTime(0, gone.context.currentTime, 0.5)
      setTimeout(() => (old.forEach((s) => s.stop()), gone.disconnect()), 3000)
      out = null
      playing = []
    }
    if (!want || !bus) return
    const { ctx } = bus
    out = ctx.createGain()
    out.gain.value = 0
    out.gain.setTargetAtTime(1, ctx.currentTime, 1.2)
    out.connect(bus.out)
    for (const [kind, gain] of Object.entries(ROOM_SOUND[want] ?? {}) as [Layer, number][]) {
      let b = buffers.get(kind)
      if (!b) {
        b = ctx.createBuffer(1, SECONDS[kind] * 22050, 22050)
        b.copyToChannel(layer(kind, 22050) as Float32Array<ArrayBuffer>, 0)
        buffers.set(kind, b)
      }
      const s = ctx.createBufferSource()
      s.buffer = b
      s.loop = true
      const g = ctx.createGain()
      g.gain.value = gain
      s.connect(g).connect(out)
      s.start(0, Math.random() * SECONDS[kind])
      playing.push(s)
    }
  }
}

const play = player()

/** Plays the sound of the room a game stands in, while the page is in front. */
export function useAmbience() {
  useEffect(() => {
    const look = () => {
      const { ui } = useSettings.getState()
      play(ui.sound && ui.roomVolume > 0 && ui.highDetail && isRoom(ui.arena) && !document.hidden && useStore.getState().game?.state ? ui.arena : null)
    }
    // a slow look also starts it after the first click
    const timer = setInterval(look, 700)
    document.addEventListener('visibilitychange', look)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', look)
      play(null)
    }
  }, [])
}
