import { expect, it } from 'vitest'
import type { CardGroup } from '../protocol/messages'
import { exileZoneOf, isPlainExile, zoneTitle } from './exileZone'

const zone = (name: string) => ({ name, cards: [{}] }) as unknown as CardGroup

it('finds the cards exiled with a permanent under each name the engine gives the zone', () => {
  const v = { id: '1f9d-x', name: 'Valgavoth, Terror Eater' }
  for (const name of ['Valgavoth, Terror Eater [1f9]', 'Valgavoth, Terror Eater [1f9] - Exile', 'Valgavoth, Terror Eater [1f9] [4] (may be played using life)']) {
    expect(exileZoneOf(v, [zone('Ghost Vacuum [1f9]'), zone('Valgavoth, Terror Eater [abc] [4]'), zone(name)])?.name).toBe(name)
  }
  // it died and came back: the cards of its present life
  expect(exileZoneOf(v, [zone('Valgavoth, Terror Eater [1f9] [4]'), zone('Valgavoth, Terror Eater [1f9] [10]')])?.name).toContain('[10]')
  expect(exileZoneOf(v, undefined)).toBeUndefined()
  expect(zoneTitle('Valgavoth, Terror Eater [1f9] [4] (may be played using life) - Exile')).toBe('Valgavoth, Terror Eater (may be played using life)')
  expect(zoneTitle('Orb of Dragonkind')).toBe('Orb of Dragonkind')
})

it('plain exile is told from the zones of cards, by the name the engine sends', () => {
  expect(isPlainExile({ name: 'Permanent - Exile', cards: [] })).toBe(true)
  expect(isPlainExile({ name: 'Banishing Light [1f9] - Exile', cards: [] })).toBe(false)
})
