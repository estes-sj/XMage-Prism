import { describe, expect, it } from 'vitest'
import type { Card } from '../protocol/messages'
import { landColors, nextFloating, nextLand, placedAs, planLands } from './autoTap'

const land = (name: string, ...rules: string[]) => ({ id: name, name, types: ['Land'], rules }) as unknown as Card
const forest = land('Forest', '{T}: Add {G}.')
const island = land('Island', '{T}: Add {U}.')
const dual = land('Breeding Pool', '{T}: Add {G} or {U}.')
const tower = land('Command Tower', '{T}: Add one mana of any color in your commander’s color identity.')
const wastes = land('Wastes', '{T}: Add {C}.')
const pricey = land('Signet land', '{1}, {T}: Add {G}{U}.')

describe('autopay with lands', () => {
  it('reads what a land makes', () => {
    expect([...landColors(dual)]).toEqual(['G', 'U'])
    expect(landColors(tower).size).toBe(5)
    expect(landColors(pricey).size).toBe(0)
  })
  it('pays a coloured symbol with the land that makes the fewest colours', () => expect(nextLand('Pay {1}{G}', [dual, forest, island])?.name).toBe('Forest'))
  it('pays the scarcest colour first', () => expect(nextLand('Pay {G}{U}', [dual, forest, forest])?.name).toBe('Breeding Pool'))
  it('pays generic mana with the plainest land', () => expect(nextLand('Pay {2}', [tower, wastes, dual])?.name).toBe('Wastes'))
  it('stops when no land makes the colour, or X is still open', () => {
    expect(nextLand('Pay {R}', [forest, island])).toBeNull()
    expect(nextLand('Pay {X}{G}', [forest])).toBeNull()
    expect(nextLand('Pay {G}', [pricey])).toBeNull()
  })
  it('pays a hybrid symbol with either colour', () => expect(nextLand('Pay {W/U}', [forest, island])?.name).toBe('Island'))
  it('plans the whole payment at once, coloured symbols first', () => {
    const plan = (cost: string, lands: Card[]) => planLands(`Pay ${cost}`, lands).map((l) => l.name)
    const more = [1, 2, 3].map((i) => ({ ...forest, id: `f${i}` }))
    expect(plan('{2}{G}{U}', [...more, island, dual])).toEqual(['Island', 'Forest', 'Forest', 'Forest'])
    expect(plan('{W/U}{1}', [forest, island])).toEqual(['Island', 'Forest'])
    // only what lands can pay
    expect(plan('{R}{1}', [forest])).toEqual([])
    expect(plan('{3}', [forest, island])).toHaveLength(2)
  })
  it('spends floating mana first: the asked colour, then any for generic, never what was refused', () => {
    const pool = { white: 0, blue: 0, black: 0, red: 1, green: 2, colorless: 0 }
    const none = new Set<string>()
    expect(nextFloating('Pay {1}{R}', pool, none)).toBe('RED')
    expect(nextFloating('Pay {2}', pool, none)).toBe('GREEN')
    expect(nextFloating('Pay {W/R}', pool, none)).toBe('RED')
    expect(nextFloating('Pay {1}{U}', pool, new Set(['GREEN']))).toBe('RED')
    expect(nextFloating('Pay {U}', pool, none)).toBeNull()
    expect(nextFloating('Pay {X}{R}', pool, none)).toBeNull()
  })
  it('keeps lands tapped during a payment where they were', () => {
    const tapped = (id: string) => ({ ...forest, id, permanent: { tapped: true } }) as unknown as Card
    expect(placedAs([tapped('old'), tapped('new')], new Set(['old'])).map((c) => c.permanent!.tapped)).toEqual([true, false])
  })
})
