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
      return e.delta > 0 ? 'life_gain' : e.delta <= -5 ? 'impact_heavy' : 'life_loss'
    case 'tap':
      return 'tap'
    // the tap that made it already sounds
    case 'mana':
      return null
    case 'strike':
      return animated ? null : 'combat_hit'
    case 'attach':
      return 'tap'
    case 'transform':
      return 'play_card'
    case 'out':
      return 'player_leave'
    case 'crown':
      return 'impact_epic'
    case 'daynight':
    case 'cmdDamage':
    case 'shuffle':
    case 'mulligan':
      // the shuffle sounds with its log line, played or not
      return null
    case 'untap':
    case 'scry':
    case 'command':
      return null
    case 'control':
      return 'card_land'
    case 'mill':
    case 'discard':
      return 'draw'
    case 'countered':
      return 'destroy'
    case 'attack':
    case 'block':
      // the pack's own attack and block sounds, played with the update
      return null
    case 'resolve':
      return e.look === 'damage' ? 'projectile_impact' : e.look === 'destroy' ? 'destroy' : e.look === 'exile' ? 'exile' : null
    case 'wipe':
      return e.cards.some((c) => c.to === 'exile') && !e.cards.some((c) => c.to === 'graveyard') ? 'exile' : 'destroy'
    case 'tokens':
      return 'card_land'
    case 'hold':
    case 'wake':
    case 'size':
    case 'frost':
    case 'extraTurn':
    case 'damage':
    case 'draw':
      return null
  }
}

/** Sounds that follow an event a moment later, with their delay in ms: a hit landing, your heart racing. */
export function laterSoundsFor(e: FxEvent): [SoundKey, number][] {
  if (e.kind !== 'life' || e.delta >= 0) return []
  const out: [SoundKey, number][] = []
  // combat has its own hit sound, at each strike
  if (!e.combat) out.push(['projectile_impact', 120])
  // once as your life drops to 5 or less; again only after it went back above 5
  if (e.you && e.life <= 5 && e.life - e.delta > 5) out.push(['heartbeat', 350])
  return out
}

/** Plays the sounds of one update's events, each sound once however many events share it. */
export function playFx(events: FxEvent[], animated: boolean) {
  const keys = new Map<SoundKey, number>()
  for (const e of events) {
    const key = soundFor(e, animated)
    if (key) keys.set(key, 0)
    for (const [later, ms] of laterSoundsFor(e)) if (!keys.has(later)) keys.set(later, ms)
  }
  for (const [key, ms] of keys) playKey(key, ms)
}
