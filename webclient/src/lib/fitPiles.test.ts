import { expect, it } from 'vitest'
import { fitPiles, PILE_GAP, PILE_HEAD } from './fitPiles'

const group = (title: string, n: number) => ({ title, entries: Array.from({ length: n }, (_, i) => ({ name: `${title} ${i}`, setCode: 'X', number: String(i), count: 1 })) as never[] })
const commander = [group('Creature', 29), group('Planeswalker', 1), group('Instant', 10), group('Sorcery', 12), group('Enchantment', 1), group('Artifact', 9), group('Land', 2)]
const tall = (l: ReturnType<typeof fitPiles>) =>
  Math.max(...l.columns.map((c) => c.reduce((h, p) => h + PILE_HEAD + Math.round(l.card * 1.4) + (p.entries.length - 1) * l.strip, (c.length - 1) * PILE_GAP)))
const wide = (l: ReturnType<typeof fitPiles>) => l.columns.length * (l.card + PILE_GAP) - PILE_GAP
const cards = (l: ReturnType<typeof fitPiles>) => l.columns.flat().flatMap((p) => p.entries.map((e) => e.name))

it('a Commander deck fits a desktop panel, every card once', () => {
  const l = fitPiles(commander, 820, 600)
  expect(tall(l)).toBeLessThanOrEqual(600)
  expect(wide(l)).toBeLessThanOrEqual(820)
  expect(cards(l).sort()).toEqual(commander.flatMap((g) => g.entries.map((e: { name: string }) => e.name)).sort())
})

it('a small deck gets large cards, each type in its own column', () => {
  const l = fitPiles([group('Creature', 2), group('Instant', 3), group('Sorcery', 4), group('Land', 1)], 820, 600)
  expect(l.card).toBe(148)
  expect(l.columns.map((c) => c.length)).toEqual([1, 1, 1, 1])
})

it('too little room makes the columns longer, never wider, and always ends', () => {
  for (const [w, h] of [[340, 500], [600, 100], [50, 0]]) {
    const l = fitPiles(commander, w, h)
    expect(wide(l)).toBeLessThanOrEqual(Math.max(w, l.card))
    expect(cards(l)).toHaveLength(64)
  }
  expect(fitPiles([], 800, 600).columns).toEqual([])
})
