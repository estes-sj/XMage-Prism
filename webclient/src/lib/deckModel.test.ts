import { describe, expect, it } from 'vitest'
import type { CardResult, DeckEntry } from '../protocol/dto'
import { addCard, chooseToken, changesOf, deckColors, filterDeck, groupDeck, moveCard, NO_FILTER, sideParts, entryKey, faceOf, randomizePrints, removeCard, setPrint, statsOf, shuffled } from './deckModel'

const card = (over: Partial<CardResult>): CardResult => ({
  name: 'x', setCode: 'ABC', number: '1', manaCost: '', manaValue: 0, types: ['Creature'], subtypes: [], supertypes: [],
  colors: '', rarity: 'Common', power: '', toughness: '', loyalty: '', rules: [], ...over,
})
const entry = (count: number, c: CardResult): DeckEntry => ({ name: c.name, count, setCode: c.setCode, number: c.number, card: c })

describe('statsOf', () => {
  it('splits the curve by colour and counts rarities', () => {
    const stats = statsOf([
      entry(2, card({ manaValue: 2, manaCost: '{1}{R}', colors: 'R', rarity: 'Rare' })),
      entry(1, card({ manaValue: 2, manaCost: '{W}{U}', colors: 'WU' })),
      entry(1, card({ manaValue: 3, colors: '' })),
      entry(4, card({ name: 'Mountain', types: ['Land'], rarity: 'Common' })),
    ])
    expect(stats.curveColors[2]).toEqual({ R: 2, M: 1 })
    expect(stats.curveColors[3]).toEqual({ C: 1 })
    expect(stats.rarities).toEqual({ Rare: 2, Common: 6 })
    expect(stats.curve[2]).toBe(3)
  })
})

describe('two printings of one card', () => {
  const a = card({ name: 'Mountain', setCode: 'M21', number: '1' })
  const b = card({ name: 'Mountain', setCode: 'ONE', number: '2' })
  const list = [entry(3, a), entry(2, b)]

  it('removes from the printing that was clicked only', () => {
    expect(removeCard(list, entryKey(b))).toEqual([entry(3, a), entry(1, b)])
  })

  it('adds to the same printing, and a new printing to the card already listed', () => {
    expect(addCard(list, b)[1].count).toBe(3)
    expect(addCard([entry(3, a)], b)).toEqual([entry(4, a)])
  })

  it('keeps a printing picked on purpose apart', () => {
    expect(addCard([entry(3, a)], b, 1, false)).toEqual([entry(3, a), entry(1, b)])
  })

  it('moves every copy of one entry to another printing, merging with it', () => {
    const c = card({ name: 'Mountain', setCode: 'TRK', number: '3' })
    expect(setPrint(list, entryKey(a), c)).toEqual([entry(2, b), entry(3, c)])
    expect(setPrint(list, entryKey(a), b)).toEqual([entry(5, b)])
  })

  it('spreads each copy over the prints and keeps the count', () => {
    const bolt = card({ name: 'Lightning Bolt' })
    const ghost = { name: 'Nope', setCode: '', number: '', count: 2, card: null } as unknown as DeckEntry
    const rolls = [0, 0.9, 0.9, 0.1, 0.6]
    const out = randomizePrints([entry(5, a), entry(1, bolt), ghost], (n) => (n === 'Mountain' ? [a, b] : undefined), () => rolls.shift() ?? 0)
    expect(out).toEqual([entry(2, a), entry(3, b), entry(1, bolt), ghost])
  })
})

describe('deckColors', () => {
  const bolt = entry(4, card({ name: 'Bolt', manaCost: '{R}', colors: 'R' }))
  const growth = entry(4, card({ name: 'Growth', manaCost: '{G}', colors: 'G' }))
  it('takes every colour of the main deck', () => {
    expect(deckColors({ main: [growth, bolt], side: [] })).toBe('RG')
  })
  it('takes the commander colours, cost symbols included', () => {
    const krenko = entry(1, card({ name: 'Krenko', supertypes: ['Legendary'], manaCost: '{2}{R}{R}', colors: 'R' }))
    expect(deckColors({ main: [growth, bolt], side: [krenko] })).toBe('R')
  })
  it('ignores a sideboard that is not a commander', () => {
    const side = [entry(1, card({ name: 'A', supertypes: ['Legendary'], colors: 'W' })), entry(3, card({ name: 'B', colors: 'U' })), entry(1, card({ name: 'C' }))]
    expect(deckColors({ main: [bolt], side })).toBe('R')
  })
})

describe('chooseToken', () => {
  it('keeps one printing per token name', () => {
    const goblin = { name: 'Goblin', setCode: 'M13', imageNumber: 1 }
    const treasure = { name: 'Treasure', setCode: 'XLN', imageNumber: 3 }
    const other = { name: 'Goblin', setCode: 'DOM', imageNumber: 1 }
    expect(chooseToken(chooseToken(chooseToken(undefined, goblin), treasure), other)).toEqual([treasure, other])
  })
})

describe('groupDeck by name', () => {
  it('keeps each letter in alphabetical order, whatever the cost', () => {
    const groups = groupDeck([entry(1, card({ name: 'Ancient Tomb', manaValue: 0 })), entry(1, card({ name: 'Aatchik', manaValue: 5 })), entry(1, card({ name: 'Abrade', manaValue: 2 }))], 'name')
    expect(groups.map((g) => g.entries.map((e) => e.name))).toEqual([['Aatchik', 'Abrade', 'Ancient Tomb']])
  })
})

describe('groupDeck by bracket', () => {
  it('puts Game Changers, land denial and extra turns in their own piles first', () => {
    const bracket = { bracket: 4, why: '', gameChangers: ['Sol Ring'], landDenial: ['Armageddon'], extraTurns: ['Time Warp'] }
    const groups = groupDeck([entry(1, card({ name: 'Forest' })), entry(1, card({ name: 'Time Warp' })), entry(1, card({ name: 'Armageddon' })), entry(1, card({ name: 'Sol Ring' }))], 'bracket', bracket)
    expect(groups.map((g) => g.title)).toEqual(['Game Changer', 'Mass land denial', 'Extra turn', 'Other'])
  })
})

describe('shuffled', () => {
  it('deals every copy once, in an order the random source decides', () => {
    const deck = shuffled([entry(3, card({ name: 'Forest' })), entry(1, card({ name: 'Shock' }))], () => 0)
    expect(deck.map((e) => `${e.count} ${e.name}`)).toEqual(['1 Forest', '1 Forest', '1 Shock', '1 Forest'])
  })
})

describe('faceOf', () => {
  it('takes the commander after the blank line, else the most played spell', () => {
    expect(faceOf('1 Sol Ring\n99 Forest\n\n1 Atraxa, Praetors\' Voice')).toBe("Atraxa, Praetors' Voice")
    expect(faceOf('24 Mountain\n4 Lightning Bolt\n2 Shock (M21) 159')).toBe('Lightning Bolt')
    expect(faceOf('20 [M10:230] Mountain\n4 [M10:146] Lightning Bolt')).toBe('Lightning Bolt')
    expect(faceOf('NAME:Goblins\n1 [M10:146] Lightning Bolt\nSB: 1 [DDT:1] Krenko, Mob Boss')).toBe('Krenko, Mob Boss')
    expect(faceOf('')).toBe('')
  })
})

it('says what a trial brings in and takes out, by name', () => {
  const e = (name: string, count: number, number = '1') => ({ name, count, setCode: 'X', number }) as DeckEntry
  expect(changesOf([e('Shock', 4), e('Bear', 2)], [e('Shock', 1, '2'), e('Shock', 1), e('Bear', 2), e('Opt', 3)])).toEqual({ in: [{ name: 'Opt', count: 3 }], out: [{ name: 'Shock', count: 2 }] })
})

describe('sideParts', () => {
  const krenko = entry(1, card({ name: 'Krenko, Mob Boss', supertypes: ['Legendary'] }))
  const lurrus = entry(1, card({ name: 'Lurrus of the Dream-Den', supertypes: ['Legendary'], rules: ['<b>Companion</b> &mdash; Each permanent card'] }))
  const shock = entry(4, card({ name: 'Shock', types: ['Instant'] }))
  const forest = entry(60, card({ name: 'Forest', types: ['Land'], supertypes: ['Basic'] }))
  const names = (l: DeckEntry[]) => l.map((e) => e.name)

  it('a legendary creature beside single cards is the commander, a companion sits apart', () => {
    const p = sideParts({ main: [forest], side: [krenko, lurrus] }, '')
    expect([p.commander, names(p.commanders), names(p.companions), p.size]).toEqual([true, ['Krenko, Mob Boss'], ['Lurrus of the Dream-Den'], 100])
    expect(names(sideParts({ main: [forest], side: [lurrus] }, '').commanders)).toEqual(['Lurrus of the Dream-Den'])
  })
  it('a deck with playsets keeps its sideboard, whatever is in it', () => {
    const p = sideParts({ main: [shock, forest], side: [krenko] }, '')
    expect([p.commander, p.open, names(p.rest)]).toEqual([false, false, ['Krenko, Mob Boss']])
  })
  it('the format decides, and no card of the side is ever hidden', () => {
    const p = sideParts({ main: [shock], side: [krenko, shock] }, 'Variant Magic - Commander')
    expect([p.commander, names(p.commanders), names(p.rest)]).toEqual([true, ['Krenko, Mob Boss'], ['Shock']])
    expect(sideParts({ main: [forest], side: [krenko] }, 'Constructed - Modern').commander).toBe(false)
    expect(sideParts({ main: [], side: [] }, '').open).toBe(true)
  })
})

it('one copy or all of them move to another list in their own printing', () => {
  const deck = { name: '', main: [entry(4, card({ name: 'Shock', number: '7' }))], side: [] }
  const one = moveCard(deck, 'main', 'Shock|ABC|7', 'maybe')
  expect([one.main[0].count, one.maybe![0].count, one.maybe![0].number]).toEqual([3, 1, '7'])
  expect(moveCard(one, 'main', 'Shock|ABC|7', 'maybe', true)).toMatchObject({ main: [], maybe: [{ count: 4 }] })
  expect(moveCard(deck, 'maybe', 'Shock|ABC|7', 'main')).toBe(deck)
})

it('finds cards by name, type and rules, by type and by the bar of the curve', () => {
  const list = [
    entry(1, card({ name: 'Goblin Guide', subtypes: ['Goblin'], rules: ['Haste'], manaValue: 1 })),
    entry(1, card({ name: 'Shivan Dragon', subtypes: ['Dragon'], rules: ['Flying'], manaValue: 8 })),
    entry(9, card({ name: 'Mountain', types: ['Land'] })),
  ]
  const find = (f: object) => filterDeck(list, { ...NO_FILTER, ...f }).map((e) => e.name)
  expect(find({ text: 'goblin HASTE' })).toEqual(['Goblin Guide'])
  expect(find({ type: 'Land' })).toEqual(['Mountain'])
  expect(find({ value: 7 })).toEqual(['Shivan Dragon'])
  expect(find({ value: 0 })).toEqual([])
})
