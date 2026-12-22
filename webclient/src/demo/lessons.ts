import type { Card, Game, Player } from '../protocol/messages'
import type { Script } from './engine'

/**
 * Five short lessons on the real table, played on the offline engine with fixed cards. Each says what to do from what
 * the table looks like now, so a player who does things in another order still gets the right line.
 */
export interface Lesson {
  title: string
  build: () => { game: Game; script?: Script }
  tell: (g: Game) => string
  done: (g: Game) => boolean
  /** said once it is done */
  learned: string
}

let n = 0
const id = () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`

function card(over: Partial<Card>): Card {
  return {
    id: id(), name: '', setCode: '10E', number: '', manaCost: '', manaValue: 0, types: [], subtypes: [], supertypes: [], colors: [], rules: [],
    power: '', toughness: '', loyalty: '', defense: '', faceDown: false, token: false, ability: false, commander: false, commanderInfo: null as never,
    playable: false, canAttack: false, canBlock: false, zone: 'HAND', counters: [], permanent: null as never, targets: [], abilityId: null as never,
    abilityRule: null as never, imageFileName: '', imageNumber: 0, source: null as never, ...over,
  }
}
const inPlay = (c: Card, controller: string): Card => ({
  ...c,
  zone: 'BATTLEFIELD',
  permanent: { tapped: false, damage: 0, summoningSick: false, phasedIn: true, copy: false, flipped: false, transformed: false, controller, attachments: [], attachedTo: null as never },
})
const forest = () => card({ name: 'Forest', number: '380', types: ['Land'], supertypes: ['Basic'], subtypes: ['Forest'], rules: ['{T}: Add {G}.'] })
const bears = () => card({ name: 'Grizzly Bears', number: '268', manaCost: '{1}{G}', manaValue: 2, types: ['Creature'], subtypes: ['Bear'], colors: ['G'], power: '2', toughness: '2' })
const growth = () => card({ name: 'Giant Growth', number: '266', manaCost: '{G}', manaValue: 1, types: ['Instant'], colors: ['G'], rules: ['Target creature gets +3/+3 until end of turn.'] })
const giant = () => card({ name: 'Hill Giant', number: '212', manaCost: '{3}{R}', manaValue: 4, types: ['Creature'], subtypes: ['Giant'], colors: ['R'], power: '3', toughness: '3' })
const bolt = () => card({ name: 'Lightning Bolt', setCode: 'M10', number: '146', manaCost: '{R}', manaValue: 1, types: ['Instant'], colors: ['R'], rules: ['{this} deals 3 damage to any target.'], zone: 'STACK' })

const YOU = '00000000-0000-4000-8000-00000000aaaa'
const FOE = '00000000-0000-4000-8000-00000000bbbb'
const player = (over: Partial<Player>): Player => ({
  id: YOU, name: 'You', you: true, human: true, life: 20, libraryCount: 40, handCount: 0, active: false, hasPriority: false, left: false, monarch: false, initiative: false,
  wins: 0, winsNeeded: 1, timeLeftSeconds: 0, timerActive: false, designations: [], counters: [], mana: { white: 0, blue: 0, black: 0, red: 0, green: 0, colorless: 0 },
  battlefield: [], graveyard: [], exile: [], command: [], statesSaved: 0, sideboard: [], ...over,
})
const table = (mine: Card[], theirs: Card[], hand: Card[], over: Partial<Game> = {}): Game => ({
  turn: 3, phase: 'PRECOMBAT_MAIN', step: 'PRECOMBAT_MAIN', activePlayerId: YOU, priorityPlayerName: 'You', myPlayerId: YOU,
  players: [player({ battlefield: mine.map((c) => inPlay(c, 'You')) }), player({ id: FOE, name: 'Teacher', you: false, human: false, battlefield: theirs.map((c) => inPlay(c, 'Teacher')) })],
  hand, stack: [], combat: [], revealed: [], lookedAt: [], exileZones: [], otherHands: [], ...over,
})

const me = (g: Game) => g.players.find((p) => p.you)!
const foe = (g: Game) => g.players.find((p) => !p.you)!
const mine = (g: Game, name: string) => me(g).battlefield.find((c) => c.name === name)

export const LESSONS: Lesson[] = [
  {
    title: 'Play a land',
    build: () => ({ game: table([], [], [forest(), forest(), bears()], { turn: 1 }) }),
    tell: () => 'Lands pay for everything else, and you may play one each turn. Click a glowing Forest in your hand.',
    done: (g) => !!mine(g, 'Forest'),
    learned: 'Your Forest makes one green mana each turn. The second Forest has to wait for your next turn.',
  },
  {
    title: 'Cast a creature',
    build: () => ({ game: table([forest(), forest()], [], [bears(), growth()]) }),
    tell: (g) =>
      g.stack.length
        ? 'Your lands turned sideways to pay, and the spell waits on the stack, where players may respond. Press Pass priority to let it happen.'
        : 'Grizzly Bears costs two mana and you have two Forests. Click the Bears in your hand.',
    done: (g) => !!mine(g, 'Grizzly Bears'),
    learned: 'The Bears are yours: 2 power, 2 toughness. The hourglass says a new creature cannot attack until your next turn.',
  },
  {
    title: 'Attack',
    build: () => ({ game: table([forest(), forest(), bears()], [], [growth()], { turn: 5 }) }),
    tell: (g) => {
      if (g.combat.length) return g.step === 'DECLARE_ATTACKERS' ? 'The Bears are attacking. Press Done to send them.' : 'Nobody blocks. Press Pass priority and the damage lands.'
      if (g.step === 'DECLARE_ATTACKERS') return 'Click Grizzly Bears to attack your opponent with them.'
      return g.step === 'PRECOMBAT_MAIN' ? 'Your turn again and the Bears are ready. Press Pass priority to move on to combat.' : 'That turn went by without an attack. Use Start again below to have another go.'
    },
    done: (g) => foe(g).life < 20,
    learned: 'Two damage. At 0 life your opponent loses, and that is how most games are won.',
  },
  {
    title: 'Block',
    build: () => {
      const attacker = inPlay(giant(), 'Teacher')
      attacker.permanent.tapped = true
      const game = table([forest(), forest(), bears(), bears()], [], [], {
        turn: 6,
        step: 'DECLARE_BLOCKERS',
        phase: 'COMBAT',
        activePlayerId: FOE,
        combat: [{ defenderId: YOU, defenderName: 'You', blocked: false, attackers: [attacker.id], blockers: [] }],
      })
      foe(game).battlefield = [attacker]
      return { game }
    },
    tell: (g) =>
      g.combat.some((c) => c.blocked)
        ? 'Blocked: the Giant hits the Bears and not you. The line above your hand says what will happen. Press Done.'
        : 'Hill Giant attacks you for 3. Click one of your Bears to put it in the way, or press Done to take the damage.',
    done: (g) => g.step !== 'DECLARE_BLOCKERS',
    learned: 'You choose what to block after the attack is declared. A block saves your life total, and may cost you the creature.',
  },
  {
    title: 'Respond',
    build: () => {
      const target = bears()
      const spell = bolt()
      spell.targets = [target.id]
      return { game: table([forest(), forest(), target], [], [growth()], { turn: 8, activePlayerId: FOE, stack: [spell] }), script: { foeSpells: [spell.id] } }
    },
    tell: (g) => {
      const grown = Number(mine(g, 'Grizzly Bears')?.power) > 2
      if (g.stack.length > 1) return 'Giant Growth went on top, so it happens first. Press Pass priority.'
      if (grown) return 'The Bears are 5/5 now. Press Pass priority once more and let the Lightning Bolt arrive.'
      return g.hand.length
        ? 'Your opponent aims a Lightning Bolt at your Bears: 3 damage. It has not happened yet. Click Giant Growth, then the Bears.'
        : 'Press Pass priority.'
    },
    done: (g) => g.stack.length === 0,
    learned: 'The last spell added happens first. Instants can answer anything, on anyone’s turn. That is the heart of Magic.',
  },
]
