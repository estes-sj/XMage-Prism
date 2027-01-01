import { expect, test } from 'vitest'
import { drawDecks } from './Computers'

const decks = ['a', 'b', 'bad'].map((text) => ({ name: text, text, cards: 60, updated: 0 }))
const legal = async (text: string) => text !== 'bad'

test('the computers get different legal decks, and share them only when there are too few', async () => {
  expect((await drawDecks(decks, 2, legal)).sort()).toEqual(['a', 'b'])
  const three = await drawDecks(decks, 3, legal)
  expect(new Set(three)).toEqual(new Set(['a', 'b']))
  expect(three).toHaveLength(3)
})

test('without a legal deck it says so', async () => {
  await expect(drawDecks(decks, 1, async () => false)).rejects.toThrow('None of your saved decks')
})
