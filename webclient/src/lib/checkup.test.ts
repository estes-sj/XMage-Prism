import { expect, it } from 'vitest'
import type { CardResult, DeckEntry } from '../protocol/dto'
import { checkup, usualLands } from './checkup'

const entry = (name: string, count: number, manaValue: number, types: string[], rules: string[] = []): DeckEntry =>
  ({ name, count, setCode: 'X', number: name, card: { name, manaValue, types, rules, subtypes: [], supertypes: [], colors: '', manaCost: '', rarity: 'COMMON' } as unknown as CardResult })

it('knows a usual number of lands for a curve', () => {
  expect(usualLands(60, 3, 4)).toBe(24)
  expect(usualLands(40, 3, 1)).toBe(17)
  expect(usualLands(99, 3.2, 14)).toBe(38)
})

it('remarks on few lands, little removal and no card draw, and is content otherwise', () => {
  const thin = checkup([entry('Forest', 16, 0, ['Land']), entry('Bear', 42, 4, ['Creature']), entry('Murder', 2, 3, ['Instant'], ['Destroy target creature.'])]).map((a) => a.text)
  expect(thin[0]).toMatch(/^Few lands for this curve: 16/)
  expect(thin).toContain('Only 2 ways to remove a creature.')
  expect(thin).toContain('No card draw.')
  const fine = checkup([entry('Island', 24, 0, ['Land']), entry('Shock', 6, 1, ['Instant'], ['{this} deals 2 damage to any target.']), entry('Divination', 4, 3, ['Sorcery'], ['Draw two cards.']), entry('Bear', 26, 2, ['Creature'])])
  expect(fine).toHaveLength(1)
  expect(fine[0].text).toMatch(/Nothing stands out|Many lands/)
  expect(checkup([entry('Forest', 4, 0, ['Land'])])).toEqual([])
})
