import { cardAt, playerAt, seatAt } from '../../components/game/fx/where'
import { landColors } from '../autoTap'
import { identity } from '../record'
import { panAt, playKey, playTheme } from '../sounds'
import { isEntrance } from './entrance'
import type { Card } from '../../protocol/messages'
import type { SoundKey } from '../sound/synth'
import { elementOf, type FxEvent } from './diff'

const LANDS: Record<string, SoundKey> = { W: 'plains', U: 'island', B: 'swamp', R: 'mountain', G: 'forest' }
const BASICS: Record<string, SoundKey> = { Plains: 'plains', Island: 'island', Swamp: 'swamp', Mountain: 'mountain', Forest: 'forest' }

/** a land's voice: its basic type, else the first colour it makes, else a card put down */
function landSound(card: Card): SoundKey {
  const basic = card.subtypes.find((s) => BASICS[s])
  return basic ? BASICS[basic] : (LANDS[[...landColors(card)][0]] ?? 'play_card')
}

const VOICE: Record<string, SoundKey> = { W: 'cast_w', U: 'cast_u', B: 'cast_b', R: 'cast_r', G: 'cast_g' }
/** The voices of a cast: its colour's, both of two colours, the first two of more; none for a colourless card. */
export const castVoices = (card: Card): SoundKey[] => ['W', 'U', 'B', 'R', 'G'].filter((c) => card.colors.includes(c)).slice(0, 2).map((c) => VOICE[c])

/** The modern sound for a table event, or none. A strike's hits sound at each impact, which the animation times. */
export function soundFor(e: FxEvent, animated: boolean): SoundKey | null {
  switch (e.kind) {
    case 'cast':
      // an ability's sign brings its own sound
      return e.ability ? (animated ? null : 'projectile_launch') : (castVoices(e.card)[0] ?? 'stack_cast')
    case 'enter':
      // a heavy creature sounds as it slams down, which the animation times
      if (animated && (isHeavy(e.card) || isTreasure(e.card))) return null
      return e.legendary ? 'impact_epic' : e.card.types.includes('Land') ? landSound(e.card) : e.grave ? 'risen' : 'card_land'
    case 'leave':
      if (e.card.token && /^(Treasure|Clue|Food)$/.test(e.card.name)) return e.card.name === 'Treasure' ? 'coins' : 'crack'
      return e.to === 'exile' ? 'exile' : e.to === 'graveyard' ? 'destroy' : e.to === 'hand' ? 'bounce' : null
    case 'counter':
      if (animated && e.delta > 0 && /^(poison|energy|stun|rad|lore|level)$/i.test(e.name)) return null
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
      // the sunrise brings its own
      return e.to === 'night' ? 'night' : null
    case 'cmdDamage':
    case 'shuffle':
    case 'mulligan':
      // the shuffle sounds with its log line, played or not
      return null
    case 'untap':
    // together with the untapping, as one sound
    case 'wake':
      return 'untap'
    case 'scry':
      return animated ? null : 'scry'
    case 'command':
      return null
    case 'control':
      return animated ? null : 'card_land'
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
      if (animated && e.look === 'damage' && elementOf(e.card) !== 'bolt') return null
      return e.look === 'damage' ? 'projectile_impact' : e.look === 'destroy' ? 'destroy' : e.look === 'exile' ? 'exile' : null
    case 'wipe':
      if (animated && e.as) return null
      return e.cards.some((c) => c.to === 'exile') && !e.cards.some((c) => c.to === 'graveyard') ? 'exile' : 'destroy'
    case 'tokens':
      return animated && e.cards.every((c) => isTreasure(c.card)) ? null : 'card_land'
    case 'hold':
      return 'indestructible'
    case 'size':
      return e.changes.some((c) => c.delta > 0) ? 'grow' : null
    case 'sign':
    case 'ultimate':
    case 'proliferate':
    case 'storm':
    case 'station':
    case 'crew':
    case 'cascade':
    case 'lost':
    case 'frost':
    case 'extraTurn':
    case 'damage':
    case 'draw':
      return null
  }
}

/** your life dropped to 5 or less; again only after it went back above 5 */
export const fellLow = (e: FxEvent) => e.kind === 'life' && e.you && e.life <= 5 && e.life - e.delta > 5

/** Sounds that follow an event a moment later, with their delay in ms: a hit landing, your heart racing. */
export function laterSoundsFor(e: FxEvent, animated = false): [SoundKey, number][] {
  if (e.kind !== 'life' || e.delta >= 0) return []
  const out: [SoundKey, number][] = []
  // combat has its own hit sound, at each strike
  if (!e.combat) out.push(['projectile_impact', 120])
  // the red glow brings its own heartbeat
  if (!animated && fellLow(e)) out.push(['heartbeat', 350])
  return out
}

/** a new one only glints, as they are made so often */
export const isTreasure = (c: Card) => c.token && /^Treasure( Token)?$/.test(c.name)
export const isHeavy = (c: Card) => c.types.includes('Creature') && Number(c.power) >= 7

/** where on screen an event is, for its side of the stereo picture: its card, else its player's seat */
function panOf(e: FxEvent): number {
  const id = 'id' in e ? e.id : 'target' in e ? e.target : null
  const player = 'playerId' in e ? e.playerId : e.kind === 'cast' ? e.by : null
  const spot = (id && cardAt(id)) || (player && (seatAt(player) ?? playerAt(player))) || null
  return spot ? panAt(spot.x) : 0
}

/** Plays the sounds of one update's events, each sound once however many events share it. */
export function playFx(events: FxEvent[], animated: boolean) {
  const keys = new Map<SoundKey, { ms: number; pan: number; level?: number }>()
  // loyalty lost to damage was not spent
  const fought = events.some((e) => e.kind === 'strike')
  // these effects sound the counters themselves
  const own = animated && { loyalty_down: events.some((e) => e.kind === 'ultimate'), counter: events.some((e) => e.kind === 'proliferate' || (e.kind === 'station' && e.ready)) }
  for (const e of events) {
    // a commander's first cast has its own theme in place of the voice
    if (e.kind === 'cast' && isEntrance(e)) {
      playTheme(identity(e.card))
      continue
    }
    const key = soundFor(e, animated)
    if (own && own[key as keyof typeof own]) continue
    if (key && !(fought && key === 'loyalty_down')) keys.set(key, { ms: 0, pan: panOf(e) })
    const second = e.kind === 'cast' && !e.ability ? castVoices(e.card)[1] : undefined
    if (key && second) {
      keys.set(key, { ms: 0, pan: panOf(e), level: 0.8 })
      keys.set(second, { ms: 120, pan: panOf(e), level: 0.55 })
    }
    for (const [later, ms] of laterSoundsFor(e, animated)) if (!keys.has(later)) keys.set(later, { ms, pan: panOf(e) })
  }
  for (const [key, { ms, pan, level }] of keys) playKey(key, ms, pan, level)
}
