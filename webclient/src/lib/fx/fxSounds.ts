import { cardAt, playerAt, seatAt } from '../../components/game/fx/where'
import { landColors } from '../autoTap'
import { panAt, playKey } from '../sounds'
import type { Card } from '../../protocol/messages'
import type { SoundKey } from '../sound/synth'
import type { FxEvent } from './diff'

const LANDS: Record<string, SoundKey> = { W: 'plains', U: 'island', B: 'swamp', R: 'mountain', G: 'forest' }
const BASICS: Record<string, SoundKey> = { Plains: 'plains', Island: 'island', Swamp: 'swamp', Mountain: 'mountain', Forest: 'forest' }

/** a land's voice: its basic type, else the first colour it makes, else a card put down */
function landSound(card: Card): SoundKey {
  const basic = card.subtypes.find((s) => BASICS[s])
  return basic ? BASICS[basic] : (LANDS[[...landColors(card)][0]] ?? 'play_card')
}

/** The modern sound for a table event, or none. A strike's hits sound at each impact, which the animation times. */
export function soundFor(e: FxEvent, animated: boolean): SoundKey | null {
  switch (e.kind) {
    case 'cast':
      return e.ability ? 'projectile_launch' : 'stack_cast'
    case 'enter':
      // a heavy creature sounds as it slams down, which the animation times
      if (animated && isHeavy(e.card)) return null
      return e.legendary ? 'impact_epic' : e.card.types.includes('Land') ? landSound(e.card) : e.grave ? 'risen' : 'card_land'
    case 'leave':
      if (e.card.token && /^(Treasure|Clue|Food)$/.test(e.card.name)) return e.card.name === 'Treasure' ? 'coins' : 'crack'
      return e.to === 'exile' ? 'exile' : e.to === 'graveyard' ? 'destroy' : e.to === 'hand' ? 'bounce' : null
    case 'counter':
      return e.name.toLowerCase() !== 'loyalty' ? 'counter' : e.delta > 0 ? 'loyalty_up' : 'loyalty_down'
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
      return 'buckle'
    case 'transform':
      return 'turn'
    case 'out':
      return 'player_leave'
    case 'crown':
      return 'impact_epic'
    case 'daynight':
      return e.to === 'night' ? 'night' : null
    case 'cmdDamage':
    case 'shuffle':
    case 'mulligan':
      // the shuffle sounds with its log line, played or not
      return null
    case 'untap':
      return 'untap'
    case 'scry':
      return 'scry'
    case 'command':
      return null
    case 'control':
      return 'card_land'
    case 'mill':
    case 'discard':
      return 'discard'
    case 'countered':
      return 'countered'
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
      return 'indestructible'
    case 'wake':
      return 'wake'
    case 'size':
      return e.changes.some((c) => c.delta > 0) ? 'grow' : null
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

export const isHeavy = (c: Card) => c.types.includes('Creature') && Number(c.power) >= 7

/** where on screen an event is, for its side of the stereo picture: its card, else its player's seat */
function panOf(e: FxEvent): number {
  const id = 'id' in e ? e.id : 'target' in e ? e.target : null
  const player = 'playerId' in e ? e.playerId : 'by' in e ? e.by : null
  const spot = (id && cardAt(id)) || (player && (seatAt(player) ?? playerAt(player))) || null
  return spot ? panAt(spot.x) : 0
}

/** Plays the sounds of one update's events, each sound once however many events share it. */
export function playFx(events: FxEvent[], animated: boolean) {
  const keys = new Map<SoundKey, { ms: number; pan: number }>()
  // loyalty lost to damage was not spent
  const fought = events.some((e) => e.kind === 'strike')
  for (const e of events) {
    const key = soundFor(e, animated)
    if (key && !(fought && key === 'loyalty_down')) keys.set(key, { ms: 0, pan: panOf(e) })
    for (const [later, ms] of laterSoundsFor(e)) if (!keys.has(later)) keys.set(later, { ms, pan: panOf(e) })
  }
  for (const [key, { ms, pan }] of keys) playKey(key, ms, pan)
}
