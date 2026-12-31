import { expect, it } from 'vitest'
import type { Card } from '../protocol/messages'
import { availableMana, manaOf } from './openMana'

const card = (types: string[], rules: string[], permanent = {}) => ({ types, rules, permanent: { tapped: false, phasedIn: true, summoningSick: false, ...permanent } }) as unknown as Card

it('reads what permanents can make now', () => {
  expect(manaOf(card(['Artifact'], ['{T}: Add {C}{C}.']))).toEqual(['C'])
  expect(manaOf(card(['Land'], ['<i>({T}: Add {U} or {B}.)</i>']))).toEqual(['U', 'B'])
  expect(manaOf(card(['Enchantment'], ['Whenever you attack, draw a card.']))).toBeNull()
  const mana = availableMana([
    card(['Land'], ['{T}: Add {W}.']),
    card(['Land'], ['{T}: Add {W}.'], { tapped: true }),
    card(['Artifact'], ['{T}: Add one mana of any color.']),
    card(['Creature'], ['{T}: Add {G}.'], { summoningSick: true }),
  ])
  expect(mana).toMatchObject({ lands: 2, untappedLands: 1, any: 1, colors: { W: 1, G: 0 } })
})
