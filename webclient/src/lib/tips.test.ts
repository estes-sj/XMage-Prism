import { expect, it } from 'vitest'
import { KEYS } from './keys'
import { MAX_TIP, pickTip, TIPS, tipsFor, type Reader } from './tips'
import { DEFAULT_UI } from './useSettings'

const reader = (r: Partial<Reader>): Reader => ({ who: 'guest', touch: false, phone: false, can3d: true, canNotify: true, canFullScreen: true, ui: DEFAULT_UI, ...r })

it('tips are short enough to read, are there once, and name real keys', () => {
  const texts = TIPS.map(([t]) => t)
  expect(texts.filter((t) => t.length > MAX_TIP)).toEqual([])
  expect(new Set(texts).size).toBe(texts.length)
  for (const [, letter] of texts.join(' ').matchAll(/\{(.*?)\}/g)) expect(KEYS).toHaveProperty(letter)
})

it('a tip fits who reads it and on what', () => {
  const phone = tipsFor(reader({ touch: true, phone: true, can3d: false })).join('\n')
  expect(phone).not.toMatch(/Press \{|Hold \{|3D|Ctrl|click/i)
  expect(phone).toContain('Swipe')
  expect(tipsFor(reader({})).join('\n')).not.toMatch(/finger|Swipe|pinch/)

  const guest = tipsFor(reader({})).join('\n')
  const registered = tipsFor(reader({ who: 'registered' })).join('\n')
  expect(guest).toContain('As a guest')
  expect(guest).not.toContain('Your saved decks are in your account')
  expect(registered).toContain('Your saved decks are in your account')
  expect(registered).not.toMatch(/As a guest|Create an account/)
  expect(tipsFor(reader({ who: 'remote' })).join('\n')).not.toMatch(/account|playmat|Puzzles/)

  expect(tipsFor(reader({ ui: { ...DEFAULT_UI, mat: 'ember' } })).join('\n')).not.toContain('Choose a playmat')
})

it('no tip comes twice before all were seen, nor twice in a row', () => {
  let seen: string[] = []
  const got = ['a', 'b', 'c', 'd'].map(() => {
    const next = pickTip(['a', 'b', 'c'], seen, () => 0)
    seen = next.seen
    return next.tip
  })
  expect(got).toEqual(['a', 'b', 'c', 'a'])
  expect(pickTip(['a', 'b'], ['b', 'a'], () => 0).tip).toBe('b')
})
