import { describe, expect, it } from 'vitest'
import type { Card, Game, Prompt } from '../protocol/messages'
import { amountRows, askLine, askQuestion, askSource, choiceLabels, modeCount, mostX, preview, xKills, yesNo } from './askSource'

const id = (n: number) => `00000000-0000-4000-8000-00000000000${n}`
const card = (n: number, o: Partial<Card> = {}) => ({ id: id(n), name: `C${n}`, types: ['Creature'], power: '2', toughness: '2', rules: [], ...o }) as unknown as Card
const player = (n: number, you: boolean, battlefield: Card[], life = 20) => ({ id: id(n), name: you ? 'Me' : 'Bob', you, life, battlefield, command: [], graveyard: [], exile: [], left: false })
const game = (stack: Card[] = []) =>
  ({ stack, hand: [], players: [player(8, true, [card(1)]), player(9, false, [card(2), card(3, { toughness: '4', permanent: { damage: 1 } as Card['permanent'] })], 3)] }) as unknown as Game
const font = (n: number, name: string) => `<font color='#fff' object_id='${id(n)}'>${name}</font> [000]`

describe('who asks and what', () => {
  it('finds the card the message names, else the top of the stack', () => {
    const ask = (message: string) => ({ type: 'GAME_ASK', event: { message, options: {} } }) as unknown as Prompt
    expect(askSource(ask(`Pay {1}?<br>${font(2, 'C2')}`), game([card(5)]))?.id).toBe(id(2))
    expect(askSource(ask('Pay {1}?'), game([card(5)]))?.id).toBe(id(5))
    expect(askSource(ask('Pay {1}?'), game())).toBeNull()
  })
  it('leaves out the name that stands above the question', () => {
    expect(askQuestion({ message: `Pay {1}?<div style='font-size:11pt'>${font(2, 'C2')}</div>` } as never)).toBe('Pay {1}?')
    expect(askQuestion({ message: `Announce the value for {X} (source: ${font(2, 'C2')})` } as never)).toBe('Choose X.')
    expect(askQuestion({ message: 'Choose mode (selected 0 of 2, min 2)<br>' + font(2, 'C2') } as never)).toBe('Choose 2')
  })
})

describe('the answers of a choice', () => {
  const of = (name: string, short: string) => ` (source: <font color='#fff' object_id='x'>${name}</font> [${short}])`
  it('drops the short ids, and the source when it is the card that asks', () => {
    const labels = choiceLabels({ a: `Cast with alternative cost: Sacrifice two Mountains${of('Fireblast', '6f5')}`, b: `Cast with alternative cost: {W}{U}${of('Fist of Suns', '0ab')}`, c: 'Cast with no alternative cost: {R}' }, 'Fireblast')
    expect(labels.map(([, l]) => l.replace(/<[^>]*>/g, ''))).toEqual(['Cast with alternative cost: Sacrifice two Mountains', 'Cast with alternative cost: {W}{U} (Fist of Suns)', 'Cast with no alternative cost: {R}'])
  })
  it('keeps the ids of two answers that would read the same', () => {
    expect(choiceLabels({ a: 'Bear [a1b]', b: 'Bear [c2d]', c: 'Elf [e3f]' })).toEqual([['a', 'Bear [a1b]'], ['b', 'Bear [c2d]'], ['c', 'Elf']])
  })
})

describe('the words of the action bar', () => {
  it('puts the name on the second line first, and leaves other text in one line', () => {
    expect(askLine({ message: `Choose mode (selected 0 of 1, min 1)<br>${font(2, 'C2')}` } as never)).toMatch(/^<font.*>C2<\/font>: choose one$/)
    expect(askLine({ message: `Announce the value for {X} (source: ${font(2, 'C2')})` } as never)).toMatch(/C2<\/font>: choose X$/)
    expect(askLine({ message: `Select attackers<br>now` } as never)).toBe('Select attackers now')
    expect(askLine({ message: `Pay for ${font(2, 'C2')}` } as never)).toMatch(/^Pay for <font/)
  })
  it('says what yes and no do when the question does', () => {
    expect(yesNo('Pay 2 life? (otherwise Hallowed Fountain will be tapped)', [])).toEqual({ yes: 'Pay 2 life', no: 'Enter tapped', or: 'Or it enters tapped' })
    expect(yesNo('Pay 2 life?', ["As {this} enters, you may pay 2 life. If you don't, it enters tapped."]).no).toBe('Enter tapped')
    expect(yesNo('Pay {3}?', []).no).toBe('Don’t pay')
    expect(yesNo('Sacrifice a land?', [])).toEqual({ yes: 'Sacrifice a land', no: null, or: null })
    expect(yesNo('Put it on the bottom of your library?', []).yes).toBeNull()
  })
})

describe('what an answer does', () => {
  it('counts the modes still to pick, and leaves a single one alone', () => {
    expect(modeCount('Choose mode (selected 1 of 3, min 2)')).toEqual({ least: 1, most: 2 })
    expect(modeCount('Choose mode (selected 0 of 1, min 1)')).toBeNull()
  })
  it('finds the largest X a cost leaves', () => {
    expect(mostX('{X}{R}', 7)).toBe(6)
    expect(mostX('{X}{X}{2}{G}', 8)).toBe(2)
    expect(mostX('{X}{R}', 0)).toBe(0)
  })
  it('shows damage and boosts on the table', () => {
    expect(preview('{this} deals 3 damage to each opponent.', game())).toEqual([{ id: id(9), text: '−3', kill: true }])
    expect(preview('Creatures you control get +1/+1 and gain reach.', game())).toEqual([{ id: id(1), text: '3/3' }])
    expect(preview('{this} deals 2 damage to each creature.', game()).map((m) => m.kill)).toEqual([true, true, false])
    expect(preview('{this} deals 2 damage to each creature with flying.', game())).toEqual([])
    expect(preview('Draw a card.', game())).toEqual([])
  })
  it('names the creatures X would kill', () => {
    const fireball = card(5, { rules: ['Fireball deals X damage divided evenly.'] })
    expect(xKills(fireball, 2, game()).map((m) => m.id)).toEqual([id(2)])
    expect(xKills(fireball, 3, game())).toHaveLength(2)
    expect(xKills(card(5), 3, game())).toEqual([])
  })
  it('reads who each amount goes to and what kills them', () => {
    expect(amountRows([`${font(3, 'C3')}, P/T: 2/4 - from 0 to 4 - default 3`, 'Bob, life: 3 - from 0 to 4 - default 0', 'R - from 0 to 2 - default 0'], game())).toMatchObject([
      { name: 'C3', id: id(3), lethal: 3, value: 3, max: 4 },
      { name: 'Bob', id: id(9), lethal: 3 },
      { name: 'R', id: null },
    ])
  })
})
