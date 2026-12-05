import { playKey } from '../sounds'
import type { SoundKey } from '../sound/synth'
import type { FxEvent } from './diff'

/** The modern sound for a table event, or none. A strike's hits sound at each impact, which the animation times. */
export function soundFor(e: FxEvent, animated: boolean): SoundKey | null {
  switch (e.kind) {
    case 'cast':
      return e.ability ? 'projectile_launch' : 'stack_cast'
    case 'enter':
      return e.legendary ? 'impact_epic' : e.card.types.includes('Land') ? 'play_card' : 'card_land'
    case 'leave':
      return e.to === 'exile' ? 'exile' : e.to === 'graveyard' ? 'destroy' : null
    case 'counter':
      return 'timer_tick'
    case 'life':
      return e.delta > 0 ? 'life_gain' : 'life_loss'
    case 'tap':
      return 'tap'
    case 'strike':
      return animated ? null : 'combat_hit'
    case 'attach':
      return 'tap'
    case 'countered':
      return 'destroy'
    case 'damage':
    case 'draw':
      return null
  }
}

/** Plays the sounds of one update's events, each sound once however many events share it. */
export function playFx(events: FxEvent[], animated: boolean) {
  const keys = new Set<SoundKey>()
  for (const e of events) {
    const key = soundFor(e, animated)
    if (key) keys.add(key)
  }
  for (const key of keys) playKey(key)
}
