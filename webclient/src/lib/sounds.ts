import { useSettings } from './useSettings'

export type Sound = 'OnGameStart' | 'OnPlayerJoined' | 'OnPlayerWon' | 'OnPlayerLost' | 'OnStackNew' | 'OnDraw' | 'OnSkipButton' | 'OnSkipButtonCancel' | 'OnAttack' | 'OnBlock' | 'FeedbackNeeded' | 'OnPlayerSubmittedDeck'

const cache = new Map<Sound, HTMLAudioElement>()
/** spoken lines wait for the one before to end, so "a player has joined" and "the game has started" do not overlap */
const VOICES = new Set<Sound>(['OnGameStart', 'OnPlayerJoined', 'OnPlayerWon', 'OnPlayerLost', 'OnPlayerSubmittedDeck'])
let voices = Promise.resolve()

/** Plays one of the original client's sounds, if the person has not turned sound off. Browsers may refuse before the first click. */
export function play(sound: Sound) {
  if (!useSettings.getState().ui.sound) return
  try {
    let audio = cache.get(sound)
    if (!audio) {
      audio = new Audio(`${import.meta.env.BASE_URL}sounds/${sound}.wav`)
      cache.set(sound, audio)
    }
    const start = (el: HTMLAudioElement) => {
      el.currentTime = 0
      return el.play()
    }
    if (VOICES.has(sound)) {
      const el = audio
      // the timeout keeps the queue moving if a line never reports its end
      voices = voices.then(() => new Promise<void>((done) => {
        el.onended = () => done()
        setTimeout(done, 7000)
        start(el).catch(() => done())
      }))
    } else void start(audio).catch(() => {})
  } catch {
    // no audio device, the game works without it
  }
}
