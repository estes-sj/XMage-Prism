import { describe, expect, it } from 'vitest'
import type { Card, Game, Prompt } from '../../protocol/messages'
import { canBlockAny, cardInteraction, possibleTargets, wantedFirst, stopLabel } from './interaction'

const card = (id: string, name: string, rules: string[] = []) => ({ id, name, rules }) as unknown as Card
const game = (attacker: Card, blockers: Card[] = []) =>
  ({ players: [{ battlefield: [attacker] }, { battlefield: blockers }], combat: [{ attackers: [attacker.id], blockers: [] }] }) as unknown as Game

describe('canBlockAny', () => {
  const dragon = card('a', 'Dragon', ['Flying'])
  it('refuses a ground creature against only fliers', () => {
    expect(canBlockAny(card('b', 'Gisa', ['Sacrifice another creature: ...']), game(dragon))).toBe(false)
  })
  it('lets fliers and reach creatures block a flier', () => {
    expect(canBlockAny(card('b', 'Bird', ['Flying']), game(dragon))).toBe(true)
    expect(canBlockAny(card('c', 'Spider', ['<i>Reach</i>']), game(dragon))).toBe(true)
  })
  it('lets anything block a ground attacker', () => {
    expect(canBlockAny(card('b', 'Gisa'), game(card('a', 'Bear')))).toBe(true)
  })
  it('refuses a creature that cannot block, and an attacker that cannot be blocked', () => {
    expect(canBlockAny(card('b', 'Gravecrawler', ['Gravecrawler can\'t block.']), game(card('a', 'Bear')))).toBe(false)
    expect(canBlockAny(card('b', 'Gisa'), game(card('a', 'Ninja', ["Ninja can't be blocked."])))).toBe(true) // only the exact line counts
    expect(canBlockAny(card('b', 'Gisa'), game(card('a', 'Ghost', ["can't be blocked."])))).toBe(false)
  })
})

describe('a multi-target prompt', () => {
  const a = '11111111-1111-1111-1111-111111111111'
  const b = '22222222-2222-2222-2222-222222222222'
  const prompt = { type: 'GAME_TARGET', event: { targets: [a, b], options: { chosenTargets: `[${a}]` } } } as never
  it('shows a picked card as picked and the others as targets', () => {
    expect(cardInteraction(prompt, card(a, 'A'), true, null)).toEqual({ highlight: 'select', uuid: a })
    expect(cardInteraction(prompt, card(b, 'B'), true, null)).toEqual({ highlight: 'target', uuid: b })
  })
  it('reads the cards a list allows from the options', () => {
    expect(possibleTargets({ event: { options: { possibleTargets: `[${a}, ${b}]` } } } as never)).toEqual([a, b])
  })
})

describe('declaring attackers after Undo', () => {
  const a = '33333333-3333-3333-3333-333333333333'
  const prompt = { type: 'GAME_SELECT', event: { options: { possibleAttackers: `[${a}]` } } } as never
  it("still offers the creatures the prompt names, when the board update after Undo carries no marks", () => {
    const bear = { ...card(a, 'Bear'), canAttack: false } as Card
    expect(cardInteraction(prompt, bear, true, 'DECLARE_ATTACKERS')).toEqual({ highlight: 'playable', uuid: a })
    // another player's creature only when the prompt names it: a player I control
    expect(cardInteraction(prompt, bear, false, 'DECLARE_ATTACKERS')).toEqual({ highlight: 'playable', uuid: a })
    expect(cardInteraction(prompt, { ...card('other', 'Elf'), canAttack: true } as Card, false, 'DECLARE_ATTACKERS')).toBeNull()
  })
})

describe('taking an attacker back', () => {
  const a = '44444444-4444-4444-4444-444444444444'
  const bear = { ...card(a, 'Bear'), canAttack: false } as Card
  const prompt = { type: 'GAME_SELECT', event: { options: { possibleAttackers: '[]' }, game: game(bear) } } as never
  it('lets a click on a declared attacker take it back out of the attack', () => {
    expect(cardInteraction(prompt, bear, true, 'DECLARE_ATTACKERS')).toEqual({ highlight: 'select', uuid: a })
    expect(cardInteraction(prompt, bear, false, 'DECLARE_ATTACKERS')).toBeNull()
    expect(cardInteraction(prompt, bear, true, 'DECLARE_BLOCKERS')).toBeNull()
  })
})

describe('ending an optional choice', () => {
  const label = (options: Record<string, string>) => stopLabel({ event: { options } } as unknown as Prompt)
  it('says what the press does', () => {
    expect(label({})).toBe('Cancel')
    expect(label({ 'UI.right.btn.text': 'Done' })).toBe('Choose none')
    expect(label({ 'UI.right.btn.text': 'Done', chosenTargets: '[00000000-0000-4000-8000-000000000001]' })).toBe('Done')
    expect(label({ 'UI.right.btn.text': 'No blockers' })).toBe('No blockers')
  })
})

describe('paying mana', () => {
  const prompt = { type: 'GAME_PLAY_MANA', event: {} } as unknown as Prompt
  const perm = (id: string, playable: boolean) => ({ id, name: id, rules: [], playable, permanent: { tapped: false } }) as unknown as Card
  it('lights what the engine says can pay, and leaves a creature without a mana ability clickable but unlit', () => {
    expect(cardInteraction(prompt, perm('plains', true), true, null)).toEqual({ highlight: 'pay', uuid: 'plains' })
    expect(cardInteraction(prompt, perm('soldier', false), true, null)).toEqual({ highlight: 'weak', uuid: 'soldier' })
    expect(cardInteraction(prompt, perm('theirs', true), false, null)).toBeNull()
  })
})

describe('a library search', () => {
  const card = (id: string, types: string[]) => ({ card: { id, types } as Card })
  const list = [card('a', ['Creature']), card('b', ['Land']), card('c', ['Instant']), card('d', ['Land'])]
  const ids = (l: typeof list) => l.map((g) => g.card.id).join('')
  it('lists the cards the engine names first', () => expect(ids(wantedFirst(list, new Set(['c']), 'Choose a card'))).toBe('cabd'))
  it('else the cards of the type the question names', () => expect(ids(wantedFirst(list, null, 'Search your library for a basic <b>land</b> card'))).toBe('bdac'))
  it('else keeps the order', () => expect(ids(wantedFirst(list, null, 'Choose a card'))).toBe('abcd'))
})
