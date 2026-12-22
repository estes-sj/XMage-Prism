import { useSettings } from './useSettings'
import { synthesizeSound, type SoundKey } from './sound/synth'
import { themeSound } from './sound/table'

/** The original client's sounds, by their file names; callers still name these, the modern pack maps them below. */
export type Sound = 'OnGameStart' | 'OnPlayerJoined' | 'OnPlayerWon' | 'OnPlayerLost' | 'OnStackNew' | 'OnDraw' | 'OnSkipButton' | 'OnSkipButtonCancel' | 'OnAttack' | 'OnBlock' | 'FeedbackNeeded' | 'OnPlayerSubmittedDeck'

type Channel = 'sfx' | 'ui' | 'music'

const MODERN: Record<Sound, SoundKey> = {
  OnGameStart: 'game_start',
  OnPlayerJoined: 'player_join',
  OnPlayerWon: 'victory',
  OnPlayerLost: 'defeat',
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
  if (ui.soundPack === 'modern') playKey(MODERN[sound])
  else playFile(sound)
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
  const a = context()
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

/** The audio context and the effects channel, for a score made on the spot; null when sound is off or the pack is classic. */
export function sfxBus(): { ctx: AudioContext; out: AudioNode } | null {
  const ui = useSettings.getState().ui
  if (!ui.sound || ui.soundPack !== 'modern') return null
  const a = context()
  return a ? { ctx: a.ctx, out: a.gains.sfx } : null
}

/** The context and the music's channel, once the page may make sound; null before, or with sound off. */
export function musicBus(): { ctx: AudioContext; out: AudioNode } | null {
  if (!useSettings.getState().ui.sound || audio?.ctx.state !== 'running') return null
  return { ctx: audio.ctx, out: audio.gains.music }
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
    const gains = { sfx: ctx.createGain(), ui: ctx.createGain(), music: ctx.createGain() }
    for (const g of Object.values(gains)) g.connect(master)
    audio = { ctx, master, gains }
    applyVolumes()
    return audio
  } catch {
    return null
  }
}

function applyVolumes() {
  if (!audio) return
  const ui = useSettings.getState().ui
  audio.master.gain.value = ui.volume
  audio.gains.sfx.gain.value = ui.sfxVolume
  audio.gains.ui.gain.value = ui.uiVolume
  audio.gains.music.gain.setTargetAtTime(ui.musicVolume * (speaking ? 0.3 : 1), audio.ctx.currentTime, 0.15)
}

if (typeof window !== 'undefined') {
  useSettings.subscribe(applyVolumes)
  // the first click or key press lets the page make sound
  const unlock = () => {
    const a = context()
    if (a && a.ctx.state === 'suspended') a.ctx.resume().catch(() => {})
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
