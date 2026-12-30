import type { Card, Game } from '../../protocol/messages'

/** Real printings the mockups put on the board, so the pictures load like in a game. */
const PRINTS: Record<string, Partial<Card>> = {
  atraxa: {
    name: "Atraxa, Praetors' Voice", setCode: '2XM', number: '190', manaCost: '{G}{W}{U}{B}', manaValue: 4,
    types: ['Creature'], subtypes: ['Phyrexian', 'Angel', 'Horror'], supertypes: ['Legendary'], colors: ['G', 'W', 'U', 'B'],
    rules: ['Flying, vigilance, deathtouch, lifelink', 'At the beginning of your end step, proliferate.'], power: '4', toughness: '4',
  },
  ratadrabik: {
    name: 'Ratadrabik of Urborg', setCode: 'DMU', number: '213', manaCost: '{2}{W}{B}', manaValue: 4,
    types: ['Creature'], subtypes: ['Zombie', 'Wizard'], supertypes: ['Legendary'], colors: ['W', 'B'],
    rules: ['Vigilance, ward {2}', 'Other Zombies you control have vigilance.', "Whenever another legendary creature you control dies, create a token that's a copy of that creature, except it's not legendary and it's a 2/2 black Zombie in addition to its other colors and types."],
    power: '3', toughness: '3',
  },
  sheoldred: {
    name: 'Sheoldred, the Apocalypse', setCode: 'DMU', number: '107', manaCost: '{2}{B}{B}', manaValue: 4,
    types: ['Creature'], subtypes: ['Phyrexian', 'Praetor'], supertypes: ['Legendary'], colors: ['B'],
    rules: ['Deathtouch', 'Whenever you draw a card, you gain 2 life.', 'Whenever an opponent draws a card, they lose 2 life.'], power: '4', toughness: '5',
  },
  baneslayer: {
    name: 'Baneslayer Angel', setCode: 'M21', number: '6', manaCost: '{3}{W}{W}', manaValue: 5,
    types: ['Creature'], subtypes: ['Angel'], supertypes: [], colors: ['W'],
    rules: ['Flying, first strike, lifelink, protection from Demons and from Dragons'], power: '5', toughness: '5',
  },
  greaves: {
    name: 'Lightning Greaves', setCode: 'TRC', number: '496', manaCost: '{2}', manaValue: 2,
    types: ['Artifact'], subtypes: ['Equipment'], supertypes: [], colors: [],
    rules: ['Equipped creature has haste and shroud.', 'Equip {0}'], power: '', toughness: '',
  },
  liliana: {
    name: 'Liliana of the Veil', setCode: 'INR', number: '475', manaCost: '{1}{B}{B}', manaValue: 3,
    types: ['Planeswalker'], subtypes: ['Liliana'], supertypes: ['Legendary'], colors: ['B'],
    rules: ['+1: Each player discards a card.', '−2: Target player sacrifices a creature.'], power: '', toughness: '', loyalty: '4',
  },
  study: {
    name: 'Rhystic Study', setCode: 'J22', number: '114', manaCost: '{2}{U}', manaValue: 3,
    types: ['Enchantment'], subtypes: [], supertypes: [], colors: ['U'],
    rules: ['Whenever an opponent casts a spell, you may draw a card unless that player pays {1}.'], power: '', toughness: '',
  },
  eris: {
    name: 'Eris, Roar of the Storm', setCode: 'OTC', number: '5', manaCost: '{8}{U}{R}', manaValue: 10,
    types: ['Creature'], subtypes: ['Elemental', 'Warlock'], supertypes: ['Legendary'], colors: ['U', 'R'],
    rules: ['This spell costs {2} less to cast for each different mana value among instant and sorcery cards in your graveyard.', 'Flying', 'Prowess <i>(Whenever you cast a noncreature spell, this creature gets +1/+1 until end of turn.)</i>', 'Whenever you cast your second spell each turn, create a 4/4 red Dragon Elemental creature token with flying and prowess.'],
    power: '6', toughness: '5',
  },
  thune: {
    name: 'Archangel of Thune', setCode: 'M14', number: '5', manaCost: '{3}{W}{W}', manaValue: 5,
    types: ['Creature'], subtypes: ['Angel'], supertypes: [], colors: ['W'],
    rules: ['Flying', 'Lifelink', 'Whenever you gain life, put a +1/+1 counter on each creature you control.'], power: '3', toughness: '4',
  },
  act: {
    name: 'Blasphemous Act', setCode: 'ISD', number: '130', manaCost: '{8}{R}', manaValue: 9,
    types: ['Sorcery'], subtypes: [], supertypes: [], colors: ['R'],
    rules: ['This spell costs {1} less to cast for each creature on the battlefield.', 'Blasphemous Act deals 13 damage to each creature.'], power: '', toughness: '',
  },
  bolt: {
    name: 'Lightning Bolt', setCode: 'M10', number: '146', manaCost: '{R}', manaValue: 1,
    types: ['Instant'], subtypes: [], supertypes: [], colors: ['R'], rules: ['Lightning Bolt deals 3 damage to any target.'], power: '', toughness: '',
  },
}

export type PrintKey = keyof typeof PRINTS

export function dressCard(base: Card, key: PrintKey, extra: Partial<Card> = {}): Card {
  return { ...base, ...PRINTS[key], loyalty: PRINTS[key].loyalty ?? '', defense: '', ...extra }
}

/** The fixture with some well known cards swapped in: a legendary angel, equipment, counters and a planeswalker. */
export function dressGame(game: Game): Game {
  const me = game.players.find((p) => p.you) ?? game.players[0]
  // each print takes the next card that is not a basic land
  const swapper = (list: Card[]) => {
    const free = list.flatMap((c, i) => (c.supertypes.includes('Basic') ? [] : [i]))
    return (key: PrintKey, extra: Partial<Card> = {}) => {
      const i = free.shift()
      if (i !== undefined) list[i] = dressCard(list[i], key, extra)
    }
  }
  const players = game.players.map((p, seat) => {
    const battlefield = [...p.battlefield]
    const swap = swapper(battlefield)
    if (p === me) {
      swap('atraxa', { counters: [{ name: '+1/+1', count: 2 }] as Card['counters'] })
      swap('baneslayer')
      swap('study')
    } else if (seat % 2 === 1) {
      swap('ratadrabik', { counters: [{ name: '+1/+1', count: 2 }] as Card['counters'] })
      swap('liliana', { counters: [{ name: 'loyalty', count: 4 }] as Card['counters'] })
    } else {
      swap('sheoldred')
      swap('greaves')
    }
    return { ...p, battlefield }
  })
  return { ...game, players }
}

export const printCard = (key: PrintKey, id = key): Card => dressCard(EMPTY, key, { id })

const EMPTY: Card = {
  id: '', name: '', setCode: '', number: '', manaCost: '', manaValue: 0, types: [], subtypes: [], supertypes: [], colors: [],
  rules: [], power: '', toughness: '', loyalty: '', defense: '', faceDown: false, token: false, ability: false, commander: false,
  commanderInfo: null as unknown as Card['commanderInfo'], playable: false, canAttack: false, canBlock: false, zone: 'BATTLEFIELD',
  counters: [], permanent: null as unknown as Card['permanent'], targets: [], abilityId: '', abilityRule: '', imageFileName: '',
  imageNumber: 0, source: null as unknown as Card['source'],
}
