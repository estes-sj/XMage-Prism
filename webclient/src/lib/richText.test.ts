import { describe, expect, it } from 'vitest'
import { decode, hasSymbolFile } from './richText'

describe('decode', () => {
  it('keeps a numeric entity past U+10FFFF as written instead of throwing', () => {
    expect(decode('a &#99999999; b &#x110000; &#65;')).toBe('a &#99999999; b &#x110000; A')
  })
  it('turns the entities of rules text into characters, also when escaped twice', () => {
    expect(decode('Choose two &mdash;<br>&bull; Return')).toBe('Choose two —• Return')
    expect(decode('Choose two &amp;mdash; &amp;bull; x')).toBe('Choose two — • x')
    expect(decode('&#8212; &#x2014; &lt;b&gt; &unknown;')).toBe('— — <b> &unknown;')
    expect(decode('&bull Return target creature')).toBe('• Return target creature')
    expect(decode('Salt & pepper')).toBe('Salt & pepper')
    expect(decode('ICON_BAD You are The Monarch')).toBe('✖ You are The Monarch')
    expect(decode('ICON_REQUIREMust attack (Goblin Rabblemaster [5e8])')).toBe('❗ Must attack (Goblin Rabblemaster [5e8])')
    expect(decode('ICON_UNKNOWN Something')).toBe('Something')
  })
})

describe('hasSymbolFile', () => {
  it('knows which generic numbers Scryfall draws', () => {
    expect(['0', '7', '20', '100', '1000000', 'W', 'W/P', 'X'].every(hasSymbolFile)).toBe(true)
    expect(['21', '70', '99', '2147483647'].some(hasSymbolFile)).toBe(false)
  })
})
