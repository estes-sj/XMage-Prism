import { useEffect } from 'react'
import type { Game } from '../../protocol/messages'
import { useStore } from '../../state/store'
import { deckColors } from '../deckModel'
import { musicBus } from '../sounds'
import { songRoom } from './ambience'
import { useSettings } from '../useSettings'

/*
 * Music made in the browser: a pad, plucked notes, a bass and a drum, each a layer of its own. Your deck's colour chooses
 * the scale and the chords, the moment in the game how loud each layer is, how bright and how fast.
 */
type Layer = 'pad' | 'pluck' | 'bass' | 'drum'
export type Mood = 'lobby' | 'mine' | 'theirs' | 'combat' | 'low'

const MOODS: Record<Mood, { layers: Record<Layer, number>; bright: number; bpm: number }> = {
  lobby: { layers: { pad: 0.5, pluck: 0.35, bass: 0.15, drum: 0 }, bright: 1900, bpm: 60 },
  mine: { layers: { pad: 0.45, pluck: 0.6, bass: 0.35, drum: 0 }, bright: 2600, bpm: 76 },
  theirs: { layers: { pad: 0.5, pluck: 0.12, bass: 0.3, drum: 0 }, bright: 900, bpm: 76 },
  combat: { layers: { pad: 0.4, pluck: 0.5, bass: 0.6, drum: 0.8 }, bright: 2200, bpm: 92 },
  // almost everything falls away except a heartbeat
  low: { layers: { pad: 0.35, pluck: 0.08, bass: 0.6, drum: 0.95 }, bright: 700, bpm: 54 },
}

/** in semitones from D: the five notes of the tune, and four chords */
const KEYS: Record<string, { scale: number[]; chords: number[][] }> = {
  W: { scale: [0, 2, 4, 7, 9], chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]] },
  U: { scale: [0, 2, 3, 7, 9], chords: [[0, 3, 7], [5, 9, 12], [3, 7, 10], [0, 3, 7]] },
  B: { scale: [0, 1, 5, 7, 8], chords: [[0, 3, 7], [1, 5, 8], [-2, 1, 5], [0, 3, 7]] },
  R: { scale: [0, 3, 5, 7, 10], chords: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [0, 3, 7]] },
  G: { scale: [0, 2, 5, 7, 9], chords: [[0, 5, 7], [5, 9, 12], [-2, 2, 5], [0, 5, 7]] },
}
const LETTER: Record<string, string> = { white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G' }

/** The moment a game is in, for its music. */
export function moodOf(g: Pick<Game, 'players' | 'combat' | 'activePlayerId'>): Mood {
  const me = g.players.find((p) => p.you)
  if (me && !me.left && me.life <= 5) return 'low'
  if (g.combat.length) return 'combat'
  return me && g.activePlayerId === me.id ? 'mine' : 'theirs'
}

/** The colour most of your cards in sight have, or null when none has one. */
export function mainColor(g: Pick<Game, 'players' | 'hand'>): string | null {
  const me = g.players.find((p) => p.you)
  const seen: Record<string, number> = {}
  for (const c of [...(g.hand ?? []), ...(me ? [...me.command, ...me.battlefield, ...me.graveyard] : [])]) for (const x of c.colors ?? []) seen[LETTER[x.toLowerCase()] ?? x] = (seen[LETTER[x.toLowerCase()] ?? x] ?? 0) + 1
  return Object.keys(seen).filter((c) => KEYS[c]).sort((a, b) => seen[b] - seen[a])[0] ?? null
}

/** the last deck's colour, which the lobby keeps */
let color = 'U'

const hz = (n: number) => 146.83 * 2 ** (n / 12)

/** The player: `set` starts it, changes its mood or, with null, fades it out. */
function band() {
  let ctx: AudioContext | null = null
  let master: GainNode
  let filter: BiquadFilterNode
  const layers = {} as Record<Layer, GainNode>
  let mood: Mood | null = null
  let timer: ReturnType<typeof setInterval> | undefined
  let step = 0
  let next = 0

  const setup = (c: AudioContext, out: AudioNode) => {
    ctx = c
    master = c.createGain()
    master.gain.value = 0
    const even = c.createDynamicsCompressor()
    master.connect(even).connect(out)
    filter = c.createBiquadFilter()
    filter.type = 'lowpass'
    filter.connect(master)
    // a room made of fading noise
    const len = Math.floor(c.sampleRate * 3)
    const air = c.createBuffer(2, len, c.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const d = air.getChannelData(ch)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3
    }
    const room = c.createConvolver()
    room.buffer = air
    const wet = c.createGain()
    wet.gain.value = 0.4
    room.connect(wet).connect(master)
    for (const k of ['pad', 'pluck', 'bass', 'drum'] as const) {
      const g = (layers[k] = c.createGain())
      g.gain.value = 0
      g.connect(k === 'drum' ? master : filter)
      if (k !== 'bass') g.connect(room)
    }
  }

  const tone = (c: AudioContext, f: number, t: number, d: number, g: number, type: OscillatorType, out: AudioNode, a = 0.01) => {
    const o = c.createOscillator()
    const v = c.createGain()
    o.type = type
    o.frequency.value = f
    v.gain.setValueAtTime(0, t)
    v.gain.linearRampToValueAtTime(g, t + a)
    v.gain.setTargetAtTime(0, t + Math.max(a, d * 0.45), d * 0.22)
    o.connect(v).connect(out)
    o.start(t)
    o.stop(t + d * 1.9)
  }
  const thump = (c: AudioContext, t: number) => {
    const o = c.createOscillator()
    const v = c.createGain()
    o.frequency.setValueAtTime(110, t)
    o.frequency.exponentialRampToValueAtTime(42, t + 0.16)
    v.gain.setValueAtTime(0.55, t)
    v.gain.exponentialRampToValueAtTime(0.001, t + 0.4)
    o.connect(v).connect(layers.drum)
    o.start(t)
    o.stop(t + 0.45)
  }

  // writes the notes of the next quarter second
  const write = () => {
    if (!ctx || !mood) return
    while (next < ctx.currentTime + 0.25) {
      const eighth = 30 / MOODS[mood].bpm
      const bar = step >> 4
      const s = step % 16
      const { scale, chords } = KEYS[color]
      const notes = chords[bar % 4]
      if (!s)
        for (const n of notes) {
          tone(ctx, hz(n), next, eighth * 17, 0.1, 'triangle', layers.pad, 1.2)
          tone(ctx, hz(n) * 1.004, next, eighth * 17, 0.05, 'sawtooth', layers.pad, 1.6)
        }
      const p = [0, 2, 4, 3, 1, 4, 2, 3][(step * 3 + bar) % 8]
      if (s % 2 === 0 && (s % 4 === 0 || (step * 7 + bar) % 5 < 3)) {
        tone(ctx, hz(scale[p] + 12 + (s === 8 ? 12 : 0)), next, 1.5, 0.2, 'sine', layers.pluck)
        tone(ctx, hz(scale[p] + 24), next, 0.35, 0.05, 'triangle', layers.pluck)
      }
      if (s === 0 || s === 8 || (mood === 'combat' && s % 4 === 2)) tone(ctx, hz(notes[0] - 12), next, eighth * 4, 0.32, 'sine', layers.bass, 0.03)
      if (mood === 'low' ? s % 8 < 2 : s % 8 === 0 || s === 6 || s === 14) thump(ctx, next)
      next += eighth
      step++
    }
  }

  return (to: Mood | null) => {
    if (to === mood) return
    if (!to) {
      clearInterval(timer)
      timer = undefined
      mood = null
      if (ctx) master.gain.setTargetAtTime(0, ctx.currentTime, 0.25)
      return
    }
    const bus = musicBus()
    // no sound yet: the page asks again until the first click
    if (!bus) return
    if (!ctx) setup(bus.ctx, bus.out)
    mood = to
    const now = bus.ctx.currentTime
    for (const k of Object.keys(layers) as Layer[]) layers[k].gain.setTargetAtTime(MOODS[to].layers[k], now, 0.7)
    filter.frequency.setTargetAtTime(MOODS[to].bright, now, 0.6)
    if (timer) return
    master.gain.setTargetAtTime(1, now, 0.8)
    next = now + 0.08
    timer = setInterval(write, 60)
  }
}

const play = band()

/** The music for where the page is: in the lobby and the deck editor, in games when asked for, never in a background tab. */
function wanted(): Mood | null {
  const { ui } = useSettings.getState()
  const { game, status, username, deckPreview } = useStore.getState()
  if (!ui.sound || !ui.musicVolume || document.hidden) return null
  if (!game) {
    if (deckPreview) color = deckColors({ main: deckPreview.main, side: deckPreview.sideboard })[0] ?? color
    return ui.musicInLobby && status === 'open' && username ? 'lobby' : null
  }
  if (!game.state) return null
  color = mainColor(game.state) ?? color
  return ui.gameMusic && !game.over && !songRoom() ? moodOf(game.state) : null
}

/** Plays the music while the app is open; `on` is false on the demo pages. */
export function useMusic(on: boolean) {
  useEffect(() => {
    if (!on) return
    const look = () => play(wanted())
    // a slow look is enough for a change of mood, and also starts it after the first click
    const timer = setInterval(look, 500)
    document.addEventListener('visibilitychange', look)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', look)
      play(null)
    }
  }, [on])
}
