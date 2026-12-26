import { describe, expect, it } from 'vitest'
import type { Card, Game } from '../protocol/messages'
import { forecast, forecastLine, lastFight, swingBack } from './combatForecast'

const c = (id: string, pt: string, ...rules: string[]) => ({ id, name: id, power: pt.split('/')[0], toughness: pt.split('/')[1], rules, colors: [] as string[], permanent: { damage: 0 } }) as unknown as Card
const fight = (attackers: Card[], blockers: Card[], blocks: Record<string, string[]>, life = 20) =>
  ({
    players: [
      { id: 'me', name: 'Me', you: true, life, battlefield: blockers },
      { id: 'foe', name: 'Foe', you: false, life: 20, battlefield: attackers },
    ],
    combat: attackers.map((a) => ({ defenderId: 'me', defenderName: 'Me', blocked: !!blocks[a.id], attackers: [a.id], blockers: blocks[a.id] ?? [] })),
  }) as unknown as Game

const say = (g: Game) => forecastLine(g, forecast(g)!)

describe('what will happen in this combat', () => {
  it('trades, survives and lets the unblocked through', () => {
    const g = fight([c('Bear', '2/2'), c('Ogre', '3/3')], [c('Wall', '0/4'), c('Elf', '2/2')], { Bear: ['Elf'] })
    expect(forecast(g)).toEqual({ fate: { Bear: 'dies', Elf: 'dies', Ogre: 'survives' }, damage: { me: 3 }, poison: {} })
    expect(say(g)).toBe('You take 3. Bear and Elf die.')
  })
  it('first strike kills before the answer, double strike hits twice', () => {
    expect(forecast(fight([c('Knight', '2/1', 'First strike')], [c('Bear', '2/2')], { Knight: ['Bear'] }))!.fate).toEqual({ Knight: 'survives', Bear: 'dies' })
    expect(forecast(fight([c('Duo', '2/2', 'Double strike')], [], {}))!.damage).toEqual({ me: 4 })
  })
  it('trample passes what the blocker does not need, one point is enough with deathtouch', () => {
    expect(forecast(fight([c('Beast', '6/6', 'Trample')], [c('Bear', '2/2')], { Beast: ['Bear'] }))!.damage).toEqual({ me: 4 })
    const g = fight([c('Wurm', '6/6', 'Trample, deathtouch')], [c('God', '5/5', 'Indestructible')], { Wurm: ['God'] })
    expect(forecast(g)).toEqual({ fate: { Wurm: 'survives', God: 'survives' }, damage: { me: 5 }, poison: {} })
  })
  it('says when it is lethal, and poison apart from damage', () => {
    expect(say(fight([c('Ogre', '3/3')], [], {}, 3))).toBe('You take 3, which is lethal.')
    expect(say(fight([c('Blight', '2/2', 'Infect')], [], {}, 1))).toBe('You get 2 poison.')
    expect(say(fight([c('Rat', '1/1')], [c('Wall', '0/4')], { Rat: ['Wall'] }))).toBe('Every creature survives.')
  })
  it('reads protection from a colour, and a creature that prevents its own combat damage', () => {
    const red = (id: string, pt: string, ...rules: string[]) => ({ ...c(id, pt, ...rules), colors: ['R'] })
    const knight = c('Silver Knight', '2/2', 'First strike', 'Protection from red')
    expect(forecast(fight([red('Giant', '3/3')], [knight], { Giant: ['Silver Knight'] }))!.fate).toEqual({ Giant: 'survives', 'Silver Knight': 'survives' })
    expect(forecast(fight([c('Ogre', '3/3')], [knight], { Ogre: ['Silver Knight'] }))!.fate).toEqual({ Ogre: 'survives', 'Silver Knight': 'dies' })
    // what tramples over is still what the blocker's toughness leaves
    expect(forecast(fight([red('Dino', '6/6', 'Trample')], [knight], { Dino: ['Silver Knight'] }))).toEqual({ fate: { Dino: 'survives', 'Silver Knight': 'survives' }, damage: { me: 4 }, poison: {} })
    const bank = c('Fog Bank', '1/1', 'Prevent all combat damage that would be dealt to and dealt by Fog Bank.')
    expect(forecast(fight([c('Elf', '1/1')], [bank], { Elf: ['Fog Bank'] }))!.fate).toEqual({ Elf: 'survives', 'Fog Bank': 'survives' })
    // for one turn, at a price: not now
    expect(forecast(fight([c('Elf', '1/1')], [c('Monk', '1/1', '{W}: Prevent all combat damage that would be dealt to Monk this turn.')], { Elf: ['Monk'] }))!.fate).toEqual({ Elf: 'dies', Monk: 'dies' })
  })
  it('is silent with nobody attacking', () => expect(forecast(fight([], [], {}))).toBeNull())
})

describe('what can hit me', () => {
  it('adds up every creature that may attack, and says when it is enough', () => {
    const kind = (card: Card, more: object = {}) => ({ ...card, types: ['Creature'], ...more }) as Card
    const foe = [kind(c('Ogre', '3/3')), kind(c('Duo', '2/2', 'Double strike')), kind(c('Wall', '4/4', 'Defender')), kind(c('Rat', '1/1', 'Infect')), kind(c('Held', '9/9'), { permanent: { damage: 0, restrictions: ["Can't attack (Pacifism)"] } }), c('Relic', '0/0')]
    const players = (life: number) => [{ id: 'me', name: 'Me', you: true, life, battlefield: [] }, { id: 'foe', name: 'Foe', you: false, life: 20, battlefield: foe.map((x) => ({ ...x, types: x.types ?? ['Artifact'] })) }] as unknown as Game['players']
    expect(swingBack(players(20))).toEqual([{ id: 'foe', name: 'Foe', damage: 7, poison: 1, lethal: false }])
    expect(swingBack(players(7))[0].lethal).toBe(true)
  })
})

describe('the last fight', () => {
  const at = (id: string, life: number, power = 0, rest = {}) => ({ id, name: id, life, battlefield: power ? [{ ...c('Ogre', `${power}/3`), types: ['Creature'] }] : [], ...rest })
  const on = (...players: object[]) => lastFight(players as unknown as Game['players'])
  it('is on when one of the last two could fall to the next attack, whoever watches', () => {
    expect(on(at('a', 5), at('b', 20, 5))).toBe(true)
    expect(on(at('a', 20, 5, { you: true }), at('b', 5))).toBe(true)
    expect(on(at('a', 6), at('b', 20, 5))).toBe(false)
  })
  it('waits until only two are left', () => {
    expect(on(at('a', 5), at('b', 20, 5), at('c', 20))).toBe(false)
    expect(on(at('a', 5), at('b', 20, 5), at('c', 0, 0, { left: true }))).toBe(true)
  })
  it('knows 21 damage from a commander', () => {
    const lord = (damage: number) => ({ battlefield: [{ ...c('Lord', '7/7'), types: ['Creature'], commander: true, commanderInfo: { castCount: 1, tax: 0, damage: { a: damage } } }] })
    expect(on(at('a', 40), at('b', 40, 0, lord(14)))).toBe(true)
    expect(on(at('a', 40), at('b', 40, 0, lord(13)))).toBe(false)
  })
})
