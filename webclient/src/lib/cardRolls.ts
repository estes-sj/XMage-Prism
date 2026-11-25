import type { Player, Toy } from '../protocol/messages'

/** A die roll or coin flip a card made, as the engine wrote it in the game log. */
export interface CardRoll {
  player: string
  sides: number
  values: number[]
}

/** How long a card's roll stays on the table as a toy. */
export const CARD_ROLL_MS = 6000
/** At most this many card roll toys at once, older ones make room. */
export const MAX_CARD_ROLLS = 6

/**
 * Reads a die roll or coin flip from a game log line, null for any other line. The engine decides the result, the toy
 * only shows it.
 * shortcut: parses the engine's log text (PlayerImpl.rollDiceInner and flipCoin), switch to a message of its own if
 * upstream rewords those lines.
 */
export function parseCardRoll(line: string): CardRoll | null {
  const text = line.replace(/<[^>]*>/g, '').trim()
  // [Roll a die] Alice rolled a d20, result: 17 / rolled 2d20, result: 17, ignoring 4 / rolled 2d6, results: [4, 6]
  const die = /^\[Roll a die\] (.+?) rolled (?:a |\d+)d(\d+), results?: (\[[\d, ]*\]|\d+)/.exec(text)
  if (die) {
    const values = die[3].replace(/[[\]]/g, '').split(',').map((v) => Number(v.trim())).filter((v) => v > 0)
    return values.length ? { player: die[1], sides: Number(die[2]), values } : null
  }
  // Alice flipped Heads (source: …), "chose Heads" and "won the flip" are not flips
  const coin = /^(.+?) flipped (Heads|Tails)\b/.exec(text)
  if (coin) return { player: coin[1], sides: 2, values: [coin[2] === 'Heads' ? 1 : 2] }
  return null
}

/** The toys that show a card's roll, lying at the player who rolled; empty when that player is not at the table. */
export function cardRollToys(roll: CardRoll, players: Player[], at: number): Toy[] {
  const player = players.find((p) => p.name === roll.player)
  if (!player) return []
  return roll.values.map((value, i) => ({
    id: `${CARD_ROLL_ID}${at}-${i}`,
    kind: 'die' as const,
    on: player.id,
    x: 0,
    z: 0,
    sides: roll.sides,
    value,
    text: '',
    owner: player.name,
    // the 3D die tumbles when rolls goes up after it is drawn, so it starts at 0 and the store raises it
    rolls: 0,
  }))
}

const CARD_ROLL_ID = 'card-roll:'

/** A toy showing a card's roll is the engine's: nobody rolls, moves or removes it. */
export function isCardRoll(toy: Pick<Toy, 'id'>): boolean {
  return toy.id.startsWith(CARD_ROLL_ID)
}
