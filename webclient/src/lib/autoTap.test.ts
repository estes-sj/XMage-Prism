import { describe, expect, it } from 'vitest'
import type { Card } from '../protocol/messages'
import { landColors, nextLand } from './autoTap'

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
})
