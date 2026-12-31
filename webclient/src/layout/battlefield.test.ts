import { describe, expect, it } from 'vitest'
import type { Card } from '../protocol/messages'
import { CARD_ASPECT, fitBattlefield, layoutBattlefield, type LayoutOptions } from './battlefield'

let nextId = 1

function card(over: Partial<Card> & { types?: string[] } = {}): Card {
  const id = over.id ?? `c${nextId++}`
  return {
    id,
    name: 'Card',
    setCode: 'TST',
    number: '1',
    manaCost: '',
    manaValue: 0,
    types: ['Artifact'],
    subtypes: [],
    supertypes: [],
    colors: [],
    rules: [],
    power: '',
    toughness: '',
    loyalty: '',
    defense: '',
    faceDown: false,
    token: false,
    ability: false,
    commander: false,
    commanderInfo: null as never,
    playable: false,
    canAttack: false,
    canBlock: false,
    zone: 'BATTLEFIELD',
    counters: [],
    permanent: { tapped: false, damage: 0, summoningSick: false, phasedIn: true, copy: false, flipped: false, transformed: false, controller: 'me', attachments: [], attachedTo: null as never },
    targets: [],
    abilityId: null as never,
    abilityRule: null as never,
    imageFileName: '',
    imageNumber: 0,
    source: null as never,
    ...over,
  }
}

const land = (name = 'Swamp', over: Partial<Card> = {}) => card({ name, types: ['Land'], ...over })
const creature = (name = 'Bear', over: Partial<Card> = {}) => card({ name, types: ['Creature'], power: '2', toughness: '2', ...over })
const token = (name = 'Zombie', over: Partial<Card> = {}) => card({ name, types: ['Creature'], token: true, power: '2', toughness: '2', ...over })

const wide: LayoutOptions = { width: 1400, height: 700, top: false, minCardWidth: 56, maxCardWidth: 140 }
const separate: LayoutOptions = { ...wide, shareRows: false }

function stackOf(layout: ReturnType<typeof layoutBattlefield>, id: string) {
  return layout.stacks.find((s) => s.ids.includes(id))!
}

describe('stacking', () => {
  it('stacks identical lands, five at most', () => {
    const lands = Array.from({ length: 7 }, () => land())
    const l = layoutBattlefield(lands, wide)
    expect(l.stacks.map((s) => s.ids.length).sort()).toEqual([2, 5])
  })

  it('keeps different lands apart', () => {
    const l = layoutBattlefield([land('Swamp'), land('Plains'), land('Swamp')], wide)
    expect(l.stacks.map((s) => s.ids.length).sort()).toEqual([1, 2])
  })

  it('never stacks creature cards, only tokens', () => {
    const l = layoutBattlefield([creature('Bear'), creature('Bear'), token(), token()], wide)
    expect(l.stacks.map((s) => s.ids.length).sort()).toEqual([1, 1, 2])
  })

  it('does not stack tokens that differ in power, rules or counters', () => {
    const tokens = [
      token('Zombie'),
      token('Zombie', { power: '3', toughness: '3' }),
      token('Zombie', { rules: ['Menace'] }),
      token('Zombie', { counters: [{ name: '+1/+1', count: 1 }] }),
    ]
    expect(layoutBattlefield(tokens, wide).stacks).toHaveLength(4)
  })

  it('keeps attackers in a pile of their own, right beside the ones that stay home', () => {
    const all = [token(), token(), token(), creature('Bear')]
    for (const at of [[0], [1], [0, 2], [1, 2]]) {
      const attackers = new Set(at.map((i) => all[i].id))
      const piles = [...layoutBattlefield(all, { ...wide, attackers }).stacks].sort((a, b) => a.x - b.x).map((s) => s.ids)
      expect(piles.map((ids) => ids.filter((id) => attackers.has(id)).length)).toEqual([0, at.length, 0])
      expect(piles[0]).toHaveLength(3 - at.length)
    }
  })

  it('separates creature tokens that differ in summoning sickness', () => {
    const sick = token('Zombie', { permanent: { ...token().permanent, summoningSick: true } })
    expect(layoutBattlefield([token(), sick], wide).stacks).toHaveLength(2)
  })

  it('does not stack nonland, nontoken permanents', () => {
    expect(layoutBattlefield([card({ name: 'Sol Ring' }), card({ name: 'Sol Ring' })], wide).stacks).toHaveLength(2)
  })

  it('lays the newest card of a stack on top, fanned down and to the right', () => {
    const [a, b, c] = [land(), land(), land()]
    const l = layoutBattlefield([a, b, c], wide)
    const stack = stackOf(l, a.id)
    expect(stack.ids).toHaveLength(3)
    const placed = stack.ids.map((id) => l.placed.get(id)!) // bottom first
    for (let i = 1; i < placed.length; i++) {
      expect(placed[i].x).toBeGreaterThan(placed[i - 1].x)
      expect(placed[i].y).toBeGreaterThan(placed[i - 1].y)
      expect(placed[i].z).toBeGreaterThan(placed[i - 1].z) // the last one is on top and fully visible
    }
  })
})

describe('rows', () => {
  const cards = () => [creature(), land(), card({ name: 'Sol Ring' })]

  it('puts creatures above lands for the bottom player', () => {
    const [c, la, o] = cards()
    const l = layoutBattlefield([c, la, o], separate)
    expect(l.placed.get(c.id)!.y).toBeLessThan(l.placed.get(la.id)!.y)
  })

  it('puts lands above creatures for the top player', () => {
    const [c, la, o] = cards()
    const l = layoutBattlefield([c, la, o], { ...separate, top: true })
    expect(l.placed.get(la.id)!.y).toBeLessThan(l.placed.get(c.id)!.y)
    expect(o).toBeDefined()
  })

  it('sends a land creature to the creature row', () => {
    const landCreature = card({ name: 'Dryad Arbor', types: ['Land', 'Creature'] })
    const plain = land()
    const bear = creature()
    const l = layoutBattlefield([landCreature, plain, bear], separate)
    expect(l.placed.get(landCreature.id)!.y).toBe(l.placed.get(bear.id)!.y)
    expect(l.placed.get(landCreature.id)!.y).not.toBe(l.placed.get(plain.id)!.y)
  })

  it('aligns other permanents to the right edge', () => {
    const ring = card({ name: 'Sol Ring' })
    const l = layoutBattlefield([creature(), ring], separate)
    const x = l.placed.get(ring.id)!.x
    expect(x + l.cardWidth).toBeGreaterThan(wide.width * 0.8)
  })

  it('handles an empty battlefield', () => {
    const l = layoutBattlefield([], wide)
    expect(l.placed.size).toBe(0)
    expect(l.cardWidth).toBe(wide.maxCardWidth)
  })
})

describe('fitting', () => {
  it('uses the maximum size when there is room', () => {
    expect(layoutBattlefield([creature(), creature()], wide).cardWidth).toBe(wide.maxCardWidth)
  })

  it('shrinks until everything fits', () => {
    const many = Array.from({ length: 30 }, (_, i) => creature(`Creature ${i}`))
    const l = layoutBattlefield(many, { ...wide, width: 900, height: 360 })
    expect(l.cardWidth).toBeLessThan(wide.maxCardWidth)
    expect(l.cardWidth).toBeGreaterThanOrEqual(wide.minCardWidth)
    expect(l.contentHeight).toBeLessThanOrEqual(360)
    for (const p of l.placed.values()) expect(p.x + l.cardWidth).toBeLessThanOrEqual(900 + 0.0001 + l.cardHeight)
  })

  it('stops shrinking at the minimum and lets the rows scroll', () => {
    const many = Array.from({ length: 120 }, (_, i) => creature(`Creature ${i}`))
    const l = layoutBattlefield(many, { ...wide, width: 700, height: 200 })
    expect(l.cardWidth).toBe(wide.minCardWidth)
    expect(l.contentHeight).toBeGreaterThan(175)
    expect(l.placed.size).toBe(120) // nothing is dropped
  })

  it('keeps room beside a stack for a tapped card', () => {
    const [a, b] = [creature('A'), creature('B')]
    const l = layoutBattlefield([a, b], wide)
    const gap = l.placed.get(b.id)!.x - l.placed.get(a.id)!.x
    expect(gap).toBeGreaterThanOrEqual(l.cardHeight) // a rotated card is as wide as a card is tall
  })

  it('has a card height that follows the card aspect', () => {
    const l = layoutBattlefield([creature()], wide)
    expect(l.cardHeight).toBe(Math.round(l.cardWidth * CARD_ASPECT))
  })

  it('does not modify its input and is deterministic', () => {
    const input = [land(), land(), creature(), token(), token()]
    const snapshot = JSON.stringify(input)
    const a = layoutBattlefield(input, wide)
    const b = layoutBattlefield(input, wide)
    expect(JSON.stringify(input)).toBe(snapshot)
    expect([...a.placed.entries()]).toEqual([...b.placed.entries()])
  })
})

describe('attachments', () => {
  it('draws an attachment behind its host, above and to the left', () => {
    const aura = card({ name: 'Pacifism', types: ['Enchantment'] })
    const host = creature('Bear', { permanent: { ...creature().permanent, attachments: [aura.id] } })
    aura.permanent = { ...aura.permanent, attachedTo: host.id }
    const l = layoutBattlefield([host, aura], wide)
    const h = l.placed.get(host.id)!
    const a = l.placed.get(aura.id)!
    expect(a.attachment).toBe(true)
    expect(a.z).toBeLessThan(h.z)
    expect(a.x).toBeLessThan(h.x)
    expect(a.y).toBeLessThan(h.y)
    expect(l.stacks).toHaveLength(1) // the aura is not a stack of its own
  })

  it('offsets every attachment so each one stays visible', () => {
    const auras = [card({ name: 'A1', types: ['Enchantment'] }), card({ name: 'A2', types: ['Enchantment'] }), card({ name: 'A3', types: ['Enchantment'] })]
    const host = creature('Bear', { permanent: { ...creature().permanent, attachments: auras.map((a) => a.id) } })
    for (const a of auras) a.permanent = { ...a.permanent, attachedTo: host.id }
    const l = layoutBattlefield([host, ...auras], wide)
    const ys = auras.map((a) => l.placed.get(a.id)!.y).sort((p, q) => p - q)
    expect(new Set(ys).size).toBe(3)
    expect(l.placed.get(host.id)!.y).toBeGreaterThan(ys[2])
  })

  it('reserves height for attachments', () => {
    const aura = card({ name: 'Pacifism', types: ['Enchantment'] })
    const plain = layoutBattlefield([creature()], wide)
    const host = creature('Bear', { permanent: { ...creature().permanent, attachments: [aura.id] } })
    aura.permanent = { ...aura.permanent, attachedTo: host.id }
    const withAura = layoutBattlefield([host, aura], wide)
    expect(withAura.contentHeight).toBeGreaterThan(plain.contentHeight)
  })

  it('lays out an attachment whose host is elsewhere like a normal card', () => {
    const orphan = card({ name: 'Pacifism', types: ['Enchantment'] })
    orphan.permanent = { ...orphan.permanent, attachedTo: 'someone-elses-creature' }
    const l = layoutBattlefield([orphan], wide)
    expect(l.placed.get(orphan.id)!.attachment).toBe(false)
  })
})

describe('sharing rows', () => {
  it('puts lands and other permanents beside the creatures when there is room', () => {
    const bear = creature()
    const swamp = land()
    const ring = card({ name: 'Sol Ring' })
    const l = layoutBattlefield([bear, swamp, ring], wide)
    expect(l.placed.get(swamp.id)!.y).toBe(l.placed.get(bear.id)!.y)
    expect(l.placed.get(ring.id)!.y).toBe(l.placed.get(bear.id)!.y)
    expect(l.placed.get(swamp.id)!.x).toBeGreaterThan(l.placed.get(bear.id)!.x)
  })

  it('right-aligns what shares a creature row', () => {
    const swamp = land()
    const l = layoutBattlefield([creature(), swamp], wide)
    expect(l.placed.get(swamp.id)!.x + l.cardWidth).toBeGreaterThan(wide.width * 0.9)
  })

  it('fits larger cards than separate rows when the screen is wide and short', () => {
    const cards = [...Array.from({ length: 4 }, (_, i) => creature(`C${i}`)), ...Array.from({ length: 6 }, (_, i) => land(`Land ${i}`)), card({ name: 'Sol Ring' })]
    const tight = { ...wide, width: 1300, height: 250 }
    expect(layoutBattlefield(cards, tight).cardWidth).toBeGreaterThan(layoutBattlefield(cards, { ...tight, shareRows: false }).cardWidth)
  })

  it('falls back to rows of their own when sharing does not fit', () => {
    const cards = [...Array.from({ length: 10 }, (_, i) => creature(`C${i}`)), ...Array.from({ length: 10 }, (_, i) => land(`Land ${i}`))]
    const l = layoutBattlefield(cards, { ...wide, width: 700, height: 500 })
    expect(l.placed.size).toBe(20)
    expect(l.contentHeight).toBeLessThanOrEqual(500)
  })

  it('keeps the top player lands above the creatures', () => {
    const lands = Array.from({ length: 12 }, (_, i) => land(`Land ${i}`))
    const bears = Array.from({ length: 12 }, (_, i) => creature(`C${i}`))
    const l = layoutBattlefield([...bears, ...lands], { ...wide, width: 900, height: 600, top: true })
    expect(l.placed.get(lands[0].id)!.y).toBeLessThan(l.placed.get(bears[0].id)!.y)
  })
})

describe('rows: lands grouped behind the other permanents', () => {
  const land = (name: string, tapped = false) => card({ name, types: ['Land'], permanent: { ...card().permanent, tapped } })
  const bear = () => card({ name: 'Grizzly Bears', types: ['Creature'], power: '2', toughness: '2' })
  const opts = (over: Partial<LayoutOptions> = {}): LayoutOptions => ({ width: 500, height: 400, top: false, minCardWidth: 40, maxCardWidth: 200, rows: true, ...over })

  it('puts every land of a name in one pile, tapped and untapped apart, with no limit of five', () => {
    const forests = Array.from({ length: 7 }, () => land('Forest'))
    const tapped = land('Forest', true)
    const out = layoutBattlefield([...forests, tapped, land('Island')], opts())
    const piles = out.stacks.map((s) => s.ids.length).sort()
    expect(piles).toEqual([1, 1, 7])
  })

  it('draws the lands behind the permanents: below them for me, above them for the player at the top', () => {
    const cards = [bear(), bear(), bear(), bear(), land('Forest'), land('Island'), land('Plains'), land('Swamp'), land('Mountain')]
    const narrow = opts({ width: 420 })
    const mine = layoutBattlefield(cards, narrow)
    const y = (l: typeof mine, c: Card) => l.placed.get(c.id)!.y
    expect(y(mine, cards[4])).toBeGreaterThan(y(mine, cards[0]))
    const theirs = layoutBattlefield(cards, { ...narrow, top: true })
    expect(y(theirs, cards[4])).toBeLessThan(y(theirs, cards[0]))
  })

  it('puts artifacts that are not creatures in the land row when asked', () => {
    const ring = card({ name: 'Sol Ring', types: ['Artifact'] })
    const golem = card({ name: 'Golem', types: ['Artifact', 'Creature'], power: '3', toughness: '3' })
    const cards = [bear(), bear(), bear(), bear(), ring, golem, land('Forest'), land('Island'), land('Plains'), land('Swamp')]
    const y = (l: ReturnType<typeof layoutBattlefield>, c: Card) => l.placed.get(c.id)!.y
    const apart = layoutBattlefield(cards, opts({ width: 420 }))
    expect(y(apart, ring)).toBeLessThan(y(apart, cards[6]))
    const joined = layoutBattlefield(cards, opts({ width: 420, artifactsWithLands: true }))
    expect(y(joined, ring)).toBe(y(joined, cards[6]))
    expect(y(joined, golem)).toBe(y(joined, cards[0]))
    const classic = layoutBattlefield(cards, { ...separate, artifactsWithLands: true })
    expect(y(classic, ring)).toBe(y(classic, cards[6]))
  })

  it('uses one line, lands at its end, when that fits larger cards', () => {
    const cards = [bear(), land('Forest'), land('Forest')]
    const out = layoutBattlefield(cards, opts({ width: 1200, height: 300 }))
    const [b, f] = [out.placed.get(cards[0].id)!, out.placed.get(cards[1].id)!]
    expect(f.x).toBeGreaterThan(b.x)
    expect(Math.abs(f.y - b.y)).toBeLessThan(out.cardHeight * 0.2)
    // without row sharing the lands stay behind, however wide the board
    const apart = layoutBattlefield(cards, opts({ width: 1200, height: 300, shareRows: false }))
    expect(apart.placed.get(cards[1].id)!.y).toBeGreaterThan(apart.placed.get(cards[0].id)!.y + apart.cardHeight * 0.9)
  })

  it('fans only the top four cards of a large pile and keeps the cards inside the board', () => {
    const forests = Array.from({ length: 9 }, () => land('Forest'))
    const out = layoutBattlefield(forests, opts())
    const xs = new Set(forests.map((c) => out.placed.get(c.id)!.x))
    expect(xs.size).toBe(4)
    expect(out.contentHeight).toBeLessThanOrEqual(400)
  })

  it('makes cards larger than the classic layout on a crowded small board', () => {
    const cards = [bear(), bear(), bear(), ...['Forest', 'Island', 'Plains', 'Swamp', 'Mountain'].flatMap((n) => [land(n), land(n), land(n)])]
    const small = { width: 600, height: 260, top: false, minCardWidth: 30, maxCardWidth: 200 }
    expect(layoutBattlefield(cards, { ...small, rows: true }).cardWidth).toBeGreaterThan(layoutBattlefield(cards, small).cardWidth)
  })
})

describe('compact tiles', () => {
  it('lays out landscape tiles, larger than whole cards in the same space', () => {
    const cards = Array.from({ length: 6 }, (_, i) => card({ name: `Bear ${i}`, types: ['Creature'], power: '2', toughness: '2' }))
    const box = { width: 900, height: 200, top: false, minCardWidth: 30, maxCardWidth: 300, rows: true }
    const tiles = layoutBattlefield(cards, { ...box, aspect: 0.75 })
    expect(tiles.cardHeight).toBeLessThan(tiles.cardWidth)
    expect(tiles.cardWidth).toBeGreaterThan(layoutBattlefield(cards, box).cardWidth)
  })
})

describe('fitBattlefield', () => {
  const options: LayoutOptions = { width: 740, height: 175, top: false, minCardWidth: 56, maxCardWidth: 150, rows: true, shareRows: false }
  const crowd = [...Array.from({ length: 11 }, (_, i) => card({ name: `Bear ${i}`, types: ['Creature'] })), ...Array.from({ length: 6 }, () => card({ name: 'Forest', types: ['Land'] }))]

  it('makes cards smaller than usual rather than let the lands leave the view', () => {
    expect(layoutBattlefield(crowd, options).contentHeight).toBeGreaterThan(175)
    const fitted = fitBattlefield(crowd, options, 35)
    expect(fitted.contentHeight).toBeLessThanOrEqual(175)
    expect(fitted.cardWidth).toBeLessThan(56)
  })

  it('keeps the usual size when that is enough, or when no size would do', () => {
    const few = crowd.slice(0, 3)
    expect(fitBattlefield(few, options, 35).cardWidth).toBe(layoutBattlefield(few, options).cardWidth)
    expect(fitBattlefield(crowd, { ...options, height: 60 }, 35).cardWidth).toBe(56)
  })
})

describe('a narrow seat', () => {
  const six = [...['A', 'B', 'C'].map((name) => creature(name)), card({ name: 'Liliana', types: ['Planeswalker'] }), ...Array.from({ length: 6 }, () => land('Plains'))]
  const seat: LayoutOptions = { width: 300, height: 350, top: true, minCardWidth: 32, maxCardWidth: 200, rows: true }
  it('stands a planeswalker beside the lands when that makes the cards larger, never a creature', () => {
    const tight = layoutBattlefield(six, { ...seat, tight: true })
    expect(tight.cardWidth).toBeGreaterThan(layoutBattlefield(six, seat).cardWidth + 10)
    expect(tight.contentHeight).toBeLessThanOrEqual(350)
    const y = (name: string) => tight.placed.get(six.find((c) => c.name === name)!.id)!.y
    expect(y('A')).toBe(y('C'))
    expect(y('Liliana')).toBeLessThan(y('A'))
  })
  it('keeps the usual rows where they fit as large', () => {
    const roomy = { ...seat, width: 900, height: 300 }
    expect(layoutBattlefield(six, { ...roomy, tight: true }).placed.get(six[3].id)!.y).toBe(layoutBattlefield(six, { ...roomy, tight: true }).placed.get(six[0].id)!.y)
  })
})

describe('the order in a row', () => {
  const box: LayoutOptions = { width: 1400, height: 500, top: false, minCardWidth: 40, maxCardWidth: 120, rows: true, artifactsWithLands: true, shareRows: false }
  it('keeps a lone card inside a narrow board, also a tapped one', () => {
    for (const tapped of [false, true]) {
      const l = layoutBattlefield([card({ name: 'Mountain', types: ['Land'], ...(tapped ? { permanent: { ...land().permanent!, tapped } } : {}) })], { ...box, width: 213, height: 426, maxCardWidth: 210 })
      const at = [...l.placed.values()][0]
      expect(at.x + (tapped ? l.cardHeight : l.cardWidth)).toBeLessThanOrEqual(213)
      expect(l.cardWidth).toBeGreaterThan(tapped ? 100 : 170)
    }
  })
  const ring = card({ name: 'Sol Ring' })
  const walker = card({ name: 'Liliana', types: ['Planeswalker'] })
  const study = card({ name: 'Rhystic Study', types: ['Enchantment'] })
  // the artifact, the enchantment and the planeswalker came down before the last land and the last creature
  const cards = [land('Swamp'), ring, land('Island'), walker, creature('Bear'), study, creature('Elf')]
  for (const [name, over] of [['by default', {}], ['on one line', { shareRows: true, width: 3000 }], ['for the player at the top', { top: true }], ['with the classic rows', { rows: false }]] as const)
    it(`keeps artifacts right of the lands, and enchantments and planeswalkers right of the creatures, ${name}`, () => {
      const l = layoutBattlefield(cards, { ...box, ...over })
      const x = (c: Card) => l.placed.get(c.id)!.x
      expect(x(ring)).toBeGreaterThan(Math.max(x(cards[0]), x(cards[2])))
      expect(l.placed.get(ring.id)!.y).toBe(l.placed.get(cards[0].id)!.y)
      if ('rows' in over) return
      for (const c of [walker, study]) expect(x(c)).toBeGreaterThan(Math.max(x(cards[4]), x(cards[6])))
    })

  it('lays a land that is a creature once', () => {
    const arbor = card({ name: 'Dryad Arbor', types: ['Land', 'Creature'] })
    const l = layoutBattlefield([land(), arbor, creature()], box)
    expect(l.stacks.flatMap((st) => st.ids).filter((id) => id === arbor.id)).toHaveLength(1)
  })
})
