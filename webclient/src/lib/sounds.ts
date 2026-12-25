import { useSettings } from './useSettings'
import { synthesizeSound, type SoundKey } from './sound/synth'
import type { EffectSound } from './sound/effects'
import { warm, whenMade } from './sound/made'
import { themeSound } from './sound/table'

/** The original client's sounds, by their file names; callers still name these, the modern pack maps them below. */
export type Sound = 'OnGameStart' | 'OnPlayerJoined' | 'OnPlayerWon' | 'OnPlayerLost' | 'OnStackNew' | 'OnDraw' | 'OnSkipButton' | 'OnSkipButtonCancel' | 'OnAttack' | 'OnBlock' | 'FeedbackNeeded' | 'OnPlayerSubmittedDeck'

type Channel = 'sfx' | 'ui' | 'music' | 'room'

/** made in the worker, see effects.ts */
const MADE: Partial<Record<Sound, EffectSound>> = { OnGameStart: 'start', OnPlayerWon: 'vicDrums', OnPlayerLost: 'defCello' }
const MODERN: Partial<Record<Sound, SoundKey>> = {
  OnPlayerJoined: 'player_join',
  OnStackNew: 'stack_cast',
  OnDraw: 'draw',
  OnSkipButton: 'ui_click',
  OnSkipButtonCancel: 'ui_click',
  OnAttack: 'projectile_launch',
  OnBlock: 'shield',
  FeedbackNeeded: 'priority',
  OnPlayerSubmittedDeck: 'whisper',
}

const UI_KEYS = new Set<SoundKey>(['ui_click', 'prompt_open', 'priority', 'whisper', 'player_join', 'player_leave'])
/** spoken lines wait for the one before to end, so "a player has joined" and "the game has started" do not overlap */
const VOICES = new Set<Sound>(['OnGameStart', 'OnPlayerJoined', 'OnPlayerWon', 'OnPlayerLost', 'OnPlayerSubmittedDeck'])
// one sound plays at most this often, so a burst of tokens is one thud, not twenty
const THROTTLE_MS = 35
/** no two are alike: each play of a table sound differs a little in pitch and strength */
const VARY_SEMIS = 0.6
/** the sounds with a note, which climb this scale while they repeat within `CLIMB_MS` of each other */
const NOTES = new Set<SoundKey>(['counter', 'stack_cast', 'projectile_launch', 'life_gain', 'coins', 'grow', 'loyalty_up', 'lifelink', 'cast_w', 'cast_u', 'cast_b', 'cast_r', 'cast_g'])
const SCALE = [0, 2, 4, 7, 9, 12]
const CLIMB_MS = 1400
/** tunes and signals, always the same */
const FIXED = new Set<SoundKey>(['game_start', 'victory', 'defeat', 'heartbeat', 'timer_tick'])

/** How a play of a sound differs from the last: its pitch in semitones and its strength; `run` is how often it repeated just now. */
export function vary(key: SoundKey, run: number, random = Math.random): { semis: number; gain: number } {
  if (FIXED.has(key) || UI_KEYS.has(key)) return { semis: 0, gain: 1 }
  const gain = 0.86 + 0.28 * random()
  return NOTES.has(key) ? { semis: SCALE[Math.min(run, SCALE.length - 1)], gain } : { semis: (random() * 2 - 1) * VARY_SEMIS, gain }
}

/** Where a sound comes from, -0.7 (left) to 0.7, by a place on screen: enough to tell a seat, never one ear alone. */
export const panAt = (x: number) => Math.max(-0.7, Math.min(0.7, ((x / window.innerWidth) * 2 - 1) * 0.8))

/** Plays one of the original client's sounds: its recording in the classic pack, the matching made sound in the modern one. */
export function play(sound: Sound) {
  const ui = useSettings.getState().ui
  if (!ui.sound) return
  if (ui.soundPack !== 'modern') return playFile(sound)
  const [made, key] = [MADE[sound], MODERN[sound]]
  if (made) playMade(made)
  else if (key) playKey(key)
}

/** Plays a modern sound by its key; the classic pack has no recording for most, so they are silent there. */
export function playKey(key: SoundKey, delayMs = 0, pan = 0, level = 1) {
  const ui = useSettings.getState().ui
  if (!ui.sound || ui.soundPack !== 'modern') return
  if (delayMs > 0) {
    setTimeout(() => playKey(key, 0, pan, level), delayMs)
    return
  }
  const now = performance.now()
  const last = lastPlayed.get(key)
  if (last && now - last.at < THROTTLE_MS) return
  const run = last && now - last.at < CLIMB_MS ? last.run + 1 : 0
  lastPlayed.set(key, { at: now, run })
  const a = awake()
  if (!a) return
  try {
    let buffer = buffers.get(key)
    if (!buffer) {
      buffer = synthesizeSound(a.ctx, key)
      buffers.set(key, buffer)
    }
    const source = a.ctx.createBufferSource()
    source.buffer = buffer
    const { semis, gain } = vary(key, run)
    source.playbackRate.value = 2 ** (semis / 12)
    const strength = a.ctx.createGain()
    strength.gain.value = gain * level
    source.connect(strength)
    let end: AudioNode = strength
    if (pan) {
      const side = a.ctx.createStereoPanner()
      side.pan.value = pan
      end = strength.connect(side)
    }
    end.connect(a.gains[UI_KEYS.has(key) ? 'ui' : 'sfx'])
    source.start()
    if (!UI_KEYS.has(key)) sounding = Math.max(sounding, now + buffer.duration * 1000)
  } catch {
    // no audio device, the game works without it
  }
}

/** a sound still being made when its moment is this long gone is left out */
const LATE_S = 0.4
/** the tunes may start later than their moment */
const TUNES = new Set<EffectSound>(['start', 'vicDrums', 'defCello', 'booster'])
const lastMade = new Map<EffectSound, number>()

/** Plays an effect's sound so that its moment `peak` (s) is heard in `inMs` ms: it waits, or starts part way in. */
export function playMade(key: EffectSound, inMs = 0, peak = 0) {
  const bus = sfxBus()
  if (!bus) return
  const now = performance.now()
  // several of one kind at once are heard once
  if (now + inMs - (lastMade.get(key) ?? -1000) < 250) return
  lastMade.set(key, now + inMs)
  scheduleMade(bus.ctx, bus.out, key, bus.ctx.currentTime + inMs / 1000, peak)
}

/** A signal for the person rather than a sound of the table: your turn, a question. It follows the interface's volume. */
export function signal(key: EffectSound) {
  const ui = useSettings.getState().ui
  const a = ui.sound && ui.soundPack === 'modern' ? awake() : null
  const now = performance.now()
  if (!a || now - (lastMade.get(key) ?? -1000) < 250) return
  lastMade.set(key, now)
  scheduleMade(a.ctx, a.gains.ui, key, a.ctx.currentTime)
}

/** The same on the audio clock and any channel, for a score: `peak` seconds of the sound are heard at `at`. */
export function scheduleMade(ctx: BaseAudioContext, out: AudioNode, key: EffectSound, at: number, peak = 0) {
  whenMade(key, (buffer, late) => {
    const lead = at - ctx.currentTime - peak
    if (lead < -peak - LATE_S && !TUNES.has(key)) return
    // a tune that was not ready in time plays whole
    const from = late && TUNES.has(key) ? 0 : Math.max(0, -lead)
    if (from >= buffer.duration) return
    const source = ctx.createBufferSource()
    source.buffer = buffer
    const fade = ctx.createGain()
    // one that starts part way in comes up without a click
    fade.gain.setValueAtTime(from ? 0 : 1, ctx.currentTime)
    fade.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.03)
    source.connect(fade).connect(out)
    source.start(ctx.currentTime + Math.max(0, lead), from)
    sounding = Math.max(sounding, performance.now() + (Math.max(0, lead) + buffer.duration - from) * 1000)
  })
}

/** Has effects' sounds made ahead. */
export function warmEffects(keys: readonly EffectSound[]) {
  const ui = useSettings.getState().ui
  if (ui.sound && ui.soundPack === 'modern' && context()) warm(keys)
}

const themes = new Map<string, AudioBuffer>()
/** Plays the theme of a commander with these colours ("BR"). */
export function playTheme(colors: string) {
  const bus = sfxBus()
  if (!bus) return
  try {
    let buffer = themes.get(colors)
    if (!buffer) {
      const data = themeSound(bus.ctx.sampleRate, colors)
      buffer = bus.ctx.createBuffer(1, data.length, bus.ctx.sampleRate)
      buffer.getChannelData(0).set(data)
      themes.set(colors, buffer)
    }
    const source = bus.ctx.createBufferSource()
    source.buffer = buffer
    source.connect(bus.out)
    source.start()
    sounding = Math.max(sounding, performance.now() + buffer.duration * 1000)
  } catch {
    // no audio device, the game works without it
  }
}

/** The audio context and the effects channel, for a score made on the spot; null when sound is off, the pack is classic or the page may make no sound yet. */
export function sfxBus(): { ctx: AudioContext; out: AudioNode } | null {
  const ui = useSettings.getState().ui
  if (!ui.sound || ui.soundPack !== 'modern') return null
  const a = awake()
  return a ? { ctx: a.ctx, out: a.gains.sfx } : null
}

/** The context and the music's channel, once the page may make sound; null before, or with sound off. */
export function musicBus(): { ctx: AudioContext; out: AudioNode } | null {
  if (!useSettings.getState().ui.sound || audio?.ctx.state !== 'running') return null
  return { ctx: audio.ctx, out: audio.gains.music }
}

/** The same for the quiet sound of the room a game stands in. */
export function roomBus(): { ctx: AudioContext; out: AudioNode } | null {
  if (!useSettings.getState().ui.sound || audio?.ctx.state !== 'running') return null
  return { ctx: audio.ctx, out: audio.gains.room }
}

/** until when a table sound is heard: no button click on top of it */
let sounding = 0
const lastPlayed = new Map<SoundKey, { at: number; run: number }>()
const buffers = new Map<SoundKey, AudioBuffer>()
let audio: { ctx: AudioContext; master: GainNode; gains: Record<Channel, GainNode> } | null = null

/** The audio context, made on first use; browsers start it suspended until the person clicks or types. */
function context() {
  if (audio) return audio
  const Ctx = typeof window !== 'undefined' ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext) : undefined
  if (!Ctx) return null
  try {
    const ctx = new Ctx()
    const master = ctx.createGain()
    master.connect(ctx.destination)
    const gains = { sfx: ctx.createGain(), ui: ctx.createGain(), music: ctx.createGain(), room: ctx.createGain() }
    for (const g of Object.values(gains)) g.connect(master)
    room(ctx, gains.sfx, master)
    audio = { ctx, master, gains }
    applyVolumes()
    return audio
  } catch {
    return null
  }
}

/** between the first tap and the audio starting */
let waking = false
/** The audio, if it can be heard now. A sound started on sleeping audio waits, and all of them burst out at the first tap. */
function awake() {
  const a = context()
  return a && (waking || a.ctx.state === 'running') ? a : null
}

/** how much of the room is heard behind the table's sounds */
const ROOM = 0.05
/** One soft room for every table sound: what `from` plays is heard again as the walls give it back, for a third of a second: longer sounds like a hall. */
function room(ctx: AudioContext, from: AudioNode, to: AudioNode) {
  const n = Math.round(ctx.sampleRate * 0.35)
  const walls = ctx.createBuffer(2, n, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = walls.getChannelData(c)
    let y = 0
    for (let i = 0; i < n; i++) {
      const t = i / ctx.sampleRate
      // its top goes first, as in a room of wood and cloth
      y += (1 - Math.exp((-2 * Math.PI * (3600 * Math.exp(-t * 2.2) + 300)) / ctx.sampleRate)) * (Math.random() * 2 - 1 - y)
      d[i] = y * Math.exp(-t * 14) * Math.min(1, t / 0.006)
    }
  }
  const hall = ctx.createConvolver()
  hall.buffer = walls
  const back = ctx.createGain()
  back.gain.value = ROOM
  from.connect(hall).connect(back).connect(to)
}

function applyVolumes() {
  if (!audio) return
  const ui = useSettings.getState().ui
  audio.master.gain.value = ui.volume
  audio.gains.sfx.gain.value = ui.sfxVolume
  audio.gains.ui.gain.value = ui.uiVolume
  audio.gains.room.gain.setTargetAtTime(ui.roomVolume * (speaking ? 0.4 : 1), audio.ctx.currentTime, 0.15)
  audio.gains.music.gain.setTargetAtTime(ui.musicVolume * (speaking ? 0.3 : 1), audio.ctx.currentTime, 0.15)
}

if (typeof window !== 'undefined') {
  useSettings.subscribe(applyVolumes)
  // the first click or key press lets the page make sound
  const unlock = () => {
    const a = context()
    if (a && a.ctx.state === 'suspended') {
      waking = true
      // not until resume() ends: without a loudspeaker it never does
      setTimeout(() => (waking = false), 500)
      a.ctx.resume().catch(() => {})
    }
    // the first game opens with it
    warmEffects(['start'])
  }
  window.addEventListener('pointerdown', unlock, { capture: true, passive: true })
  window.addEventListener('keydown', unlock, { capture: true })
  // a soft click for every button, unless the button makes the table sound or it still does
  window.addEventListener('click', (e) => {
    if (!(e.target instanceof Element) || !e.target.closest('button:not(:disabled)')) return
    setTimeout(() => {
      if (performance.now() > sounding) playKey('ui_click')
    }, 40)
  }, { capture: true, passive: true })
}

const files = new Map<Sound, HTMLAudioElement>()
let voices = Promise.resolve()
/** a spoken line plays: the music steps back */
let speaking = false
const speak = (on: boolean) => {
  speaking = on
  applyVolumes()
}

function playFile(sound: Sound) {
  const ui = useSettings.getState().ui
  try {
    let el = files.get(sound)
    if (!el) {
      el = new Audio(`${import.meta.env.BASE_URL}sounds/${sound}.wav`)
      files.set(sound, el)
    }
    el.volume = Math.max(0, Math.min(1, ui.volume * (VOICES.has(sound) ? ui.voiceVolume : ui.sfxVolume)))
    const start = (a: HTMLAudioElement) => {
      a.currentTime = 0
      return a.play()
    }
    if (VOICES.has(sound)) {
      const a = el
      // the timeout keeps the queue moving if a line never reports its end
      voices = voices.then(
        () =>
          new Promise<void>((done) => {
            a.onended = () => done()
            setTimeout(done, 7000)
            speak(true)
            start(a).catch(() => done())
          }).then(() => speak(false)),
      )
    } else void start(el).catch(() => {})
  } catch {
    // no audio device, the game works without it
  }
}
