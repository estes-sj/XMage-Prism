import type { EffectSound } from '../sound/effects'

/** What sounds with an effect: `hit` the moment in the effect (its own seconds) that meets the moment `peak` in the sound. */
interface Score { key: EffectSound; hit: number; peak: number }

const TABLE: [string, EffectSound, number, number][] = [
  ['resolve damage fire', 'fire', 0.74, 0.85],
  ['resolve damage ice', 'ice', 0.74, 0.82],
  ['resolve damage thorns', 'thorns', 0.74, 1.15],
  ['resolve damage shadow', 'shadow', 0.74, 1],
  ['resolve damage light', 'light', 0.74, 0.7],
  ['wipe * fire', 'wipeFire', 0, 0],
  ['wipe * flood', 'wipeFlood', 0, 0],
  ['wipe * light', 'wipeLight', 0, 0.2],
  ['wipe * void', 'wipeVoid', 0, 0.2],
  ['charge *', 'charge', 1.2, 2],
  ['arrives dragon', 'dragon', 0.9, 1.25],
  ['arrives angel', 'angel', 0.9, 1.5],
  ['arrives undead', 'undead', 0.9, 0.9],
  ['arrives sea', 'sea', 0.9, 0.44],
  ['arrives machine', 'golem', 0.9, 1.45],
  ['arrives eldrazi', 'eldrazi', 0.9, 1.6],
  ['arrives portal', 'portal', 0.9, 1.45],
  ['arrives aura-chain', 'auraChain', 0.9, 0.97],
  ['arrives aura-wild', 'auraWild', 0.9, 0.98],
  ['arrives aura-wings', 'auraWings', 0.9, 0.75],
  ['arrives beast', 'beast', 0.9, 1],
  ['arrives goblin', 'goblin', 0.9, 0.95],
  ['arrives elf', 'elf', 0.9, 0.95],
  ['arrives wizard', 'wizard', 0.9, 0.95],
  ['arrives spirit', 'spirit', 0.9, 1.1],
  ['control', 'steal', 0, 0],
  ['scry', 'scry', 0, 0],
  ['tutor', 'riffle', 0, 0],
  ['ring', 'ring', 0, 0],
  ['ultimate', 'ultimate', 0, 0],
  ['low life', 'low', 0, 0],
  ['extra turn', 'extra', 0.85, 1.15],
  ['daynight day', 'dawn', 0, 0],
  ['commander damage *', 'cmd', 0.45, 0.35],
  ['proliferate', 'prolif', 0, 0],
  ['storm *', 'storm', 0, 0],
  ['station', 'station', 0, 0],
  ['asleep *', 'sleep', 0, 0],
  ['attack flying', 'fly', 0.19, 0.95],
  ['attack haste', 'haste', 0.19, 0.52],
  ['attack double', 'double', 0.19, 0.42],
  ['attack sneak', 'sneak', 0.19, 1.12],
  ['fight', 'fight', 0.32, 0.32],
  ['poison', 'poison', 0.35, 0.62],
  ['energy', 'energy', 0, 0.3],
  ['wheel', 'wheel', 1.45, 1.75],
  ['cascade *', 'cascade', 0.1, 0.3],
  ['crew', 'crew', 0.5, 0.85],
  ['sigil', 'trigger', 0.5, 0.5],
  ['ending commander', 'finCommander', 0.5, 0.75],
  ['ending poison', 'finPoison', 0.1, 0.1],
  ['ending decked', 'finMill', 0.05, 0.15],
  ['ending burn', 'finBurn', 0.4, 0.35],
]
const SCORES = TABLE.map(([name, key, hit, peak]) => ({ match: new RegExp(`^${name.replace('*', '\\d+')}$`), score: { key, hit, peak } }))

/** every sound a game may need: the effects' and the endings' */
export const GAME_SOUNDS: EffectSound[] = [...TABLE.map(([, key]) => key), 'vicDrums', 'defCello']

/** The sound of an effect by the effect's name, or none. */
export const scoreOf = (name: string): Score | undefined => SCORES.find(({ match }) => match.test(name))?.score
