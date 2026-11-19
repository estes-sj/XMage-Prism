import { useSettings } from './useSettings'

export type Sound = 'OnGameStart' | 'OnPlayerJoined' | 'OnPlayerWon' | 'OnPlayerLost' | 'OnStackNew' | 'OnDraw' | 'OnSkipButton' | 'OnSkipButtonCancel' | 'OnAttack' | 'OnBlock' | 'FeedbackNeeded' | 'OnPlayerSubmittedDeck'

const cache = new Map<Sound, HTMLAudioElement>()

/** Plays one of the original client's sounds, if the person has not turned sound off. Browsers may refuse before the first click. */
export function play(sound: Sound) {
  if (!useSettings.getState().ui.sound) return
  try {
    let audio = cache.get(sound)
    if (!audio) {
      audio = new Audio(`${import.meta.env.BASE_URL}sounds/${sound}.wav`)
      cache.set(sound, audio)
    }
    audio.currentTime = 0
    void audio.play().catch(() => {})
  } catch {
    // no audio device, the game works without it
  }
}
