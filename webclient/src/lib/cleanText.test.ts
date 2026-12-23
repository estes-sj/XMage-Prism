import { expect, test } from 'vitest'
import { cleanText } from './cleanText'

test('swear words become asterisks, also when disguised', () => {
  expect(cleanText('what the fuck')).toBe('what the ****')
  expect(cleanText('sh1t, fuuuck')).toBe('****, ****')
})

test('card names and plain words stay', () => {
  for (const text of ['Booby Trap', 'Bestial Menace', 'Empty-Shrine Kannushi', 'Obsianus Golem', 'Oceanus Dragon', "Silvanus's Invoker", 'Syndicate Trafficker', 'Rappelling Scouts', 'Darth Tyranus, Count of Serenno', 'nice pass, assassin', 'I cast Cockatrice', 'Scunthorpe'])
    expect(cleanText(text)).toBe(text)
})
