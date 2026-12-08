import { useSettings } from './useSettings'
import { synthesizeSound, type SoundKey } from './sound/synth'

/** The original client's sounds, by their file names; callers still name these, the modern pack maps them below. */
export type Sound = 'OnGameStart' | 'OnPlayerJoined' | 'OnPlayerWon' | 'OnPlayerLost' | 'OnStackNew' | 'OnDraw' | 'OnSkipButton' | 'OnSkipButtonCancel' | 'OnAttack' | 'OnBlock' | 'FeedbackNeeded' | 'OnPlayerSubmittedDeck'

type Channel = 'sfx' | 'ui'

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
  OnBlock: 'tap',
  FeedbackNeeded: 'priority',
  OnPlayerSubmittedDeck: 'whisper',
}

const UI_KEYS = new Set<SoundKey>(['ui_click', 'prompt_open', 'priority', 'whisper', 'player_join', 'player_leave'])
/** spoken lines wait for the one before to end, so "a player has joined" and "the game has started" do not overlap */
const VOICES = new Set<Sound>(['OnGameStart', 'OnPlayerJoined', 'OnPlayerWon', 'OnPlayerLost', 'OnPlayerSubmittedDeck'])
// one sound plays at most this often, so a burst of tokens is one thud, not twenty
const THROTTLE_MS = 35

/** Plays one of the original client's sounds: its recording in the classic pack, the matching made sound in the modern one. */
export function play(sound: Sound) {
  const ui = useSettings.getState().ui
  if (!ui.sound) return
  if (ui.soundPack === 'modern') playKey(MODERN[sound])
  else playFile(sound)
}

/** Plays a modern sound by its key; the classic pack has no recording for most, so they are silent there. */
export function playKey(key: SoundKey, delayMs = 0) {
  const ui = useSettings.getState().ui
  if (!ui.sound || ui.soundPack !== 'modern') return
  if (delayMs > 0) {
    setTimeout(() => playKey(key), delayMs)
    return
  }
  const now = performance.now()
  if (now - (lastPlayed.get(key) ?? -Infinity) < THROTTLE_MS) return
  lastPlayed.set(key, now)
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
    source.connect(a.gains[UI_KEYS.has(key) ? 'ui' : 'sfx'])
    source.start()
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

const lastPlayed = new Map<SoundKey, number>()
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
    const gains = { sfx: ctx.createGain(), ui: ctx.createGain() }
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
  // a soft click for every button
  window.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('button:not(:disabled)')) playKey('ui_click')
  }, { capture: true, passive: true })
}

const files = new Map<Sound, HTMLAudioElement>()
let voices = Promise.resolve()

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
            start(a).catch(() => done())
          }),
      )
    } else void start(el).catch(() => {})
  } catch {
    // no audio device, the game works without it
  }
}
