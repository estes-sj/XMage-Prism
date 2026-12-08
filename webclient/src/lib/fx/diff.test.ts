import { describe, expect, it } from 'vitest'
import board from '../../fixtures/board.json'
import block from '../../fixtures/block.json'
import type { Card, Game } from '../../protocol/messages'
import { diffGame, wasCountered, type FxEvent } from './diff'

const base = board.game as unknown as Game
const clone = (g: Game): Game => structuredClone(g)
const kinds = (events: FxEvent[]) => events.map((e) => e.kind)

describe('diffGame', () => {
  it('finds nothing without a change or a previous state', () => {
    expect(diffGame(null, base)).toEqual([])
    expect(diffGame(base, clone(base))).toEqual([])
  })

  it('sees a spell cast from my hand, then the permanent it becomes', () => {
    const card = base.hand.find((c) => c.types.includes('Creature')) ?? base.hand[0]
    const cast = clone(base)
    cast.hand = cast.hand.filter((c) => c.id !== card.id)
    cast.stack = [{ ...card, zone: 'STACK' }]
    expect(diffGame(base, cast)).toEqual([expect.objectContaining({ kind: 'cast', id: card.id, fromHand: true })])

    const resolved = clone(cast)
    resolved.stack = []
    const me = resolved.players.find((p) => p.you)!
    me.battlefield.push({ ...card, zone: 'BATTLEFIELD', supertypes: ['Legendary'] })
    expect(diffGame(cast, resolved)).toEqual([expect.objectContaining({ kind: 'enter', id: card.id, from: 'stack', playerId: me.id, legendary: true })])
  })

  it('matches a card that changed ids between zones by its name, as the engine gives a new id in each zone', () => {
    const card = base.hand.find((c) => c.types.includes('Creature')) ?? base.hand[0]
    const cast = clone(base)
    cast.hand = cast.hand.filter((c) => c.id !== card.id)
    cast.stack = [{ ...card, id: 'on-stack', zone: 'STACK' }]
    expect(diffGame(base, cast)).toEqual([expect.objectContaining({ kind: 'cast', id: 'on-stack', fromHand: true, was: card.id })])

    const resolved = clone(cast)
    resolved.stack = []
    resolved.players.find((p) => p.you)!.battlefield.push({ ...card, id: 'permanent', zone: 'BATTLEFIELD' })
    expect(diffGame(cast, resolved)).toEqual([expect.objectContaining({ kind: 'enter', id: 'permanent', from: 'stack', was: 'on-stack' })])

    // a land played from the hand
    const land = clone(base)
    land.hand = land.hand.filter((c) => c.id !== card.id)
    land.players.find((p) => p.you)!.battlefield.push({ ...card, id: 'land', zone: 'BATTLEFIELD' })
    expect(diffGame(base, land)).toEqual([expect.objectContaining({ kind: 'enter', from: 'hand', was: card.id })])
  })

  it('names the opponent whose hand shrank as the caster', () => {
    const next = clone(base)
    const them = next.players.find((p) => !p.you)!
    them.handCount -= 1
    next.stack = [{ ...base.hand[0], id: 'their-spell' }]
    expect(diffGame(base, next)[0]).toMatchObject({ kind: 'cast', fromHand: false, by: them.id })
  })

  it('counts counters up and down, on permanents and players', () => {
    const next = clone(base)
    const me = next.players.find((p) => p.you)!
    const creature = me.battlefield[0]
    creature.counters = [{ name: '+1/+1', count: 2 }] as Card['counters']
    me.counters = [{ name: 'poison', count: 1 }] as Card['counters']
    const events = diffGame(base, next)
    expect(events).toContainEqual({ kind: 'counter', target: creature.id, name: '+1/+1', delta: 2, count: 2 })
    expect(events).toContainEqual({ kind: 'counter', target: me.id, name: 'poison', delta: 1, count: 1 })
    expect(diffGame(next, base)).toContainEqual({ kind: 'counter', target: creature.id, name: '+1/+1', delta: -2, count: 0 })
  })

  it('sees equipment moving to another creature', () => {
    const start = clone(base)
    const me = start.players.find((p) => p.you)!
    const [a, b, gear] = me.battlefield
    gear.permanent = { ...gear.permanent, attachedTo: a.id }
    const next = clone(start)
    next.players.find((p) => p.you)!.battlefield[2].permanent.attachedTo = b.id
    expect(diffGame(start, next)).toEqual([expect.objectContaining({ kind: 'attach', id: gear.id, from: a.id, to: b.id })])
  })

  it('sees a permanent dying and life changing', () => {
    const next = clone(base)
    const them = next.players.find((p) => !p.you)!
    const [dead] = them.battlefield.splice(0, 1)
    them.graveyard.push(dead)
    them.life -= 3
    const events = diffGame(base, next)
    expect(events).toContainEqual(expect.objectContaining({ kind: 'leave', id: dead.id, to: 'graveyard' }))
    expect(events).toContainEqual({ kind: 'life', playerId: them.id, delta: -3, life: them.life, you: false, combat: false })
  })

  it('plans the strikes when combat damage starts, from the groups before damage', () => {
    const before = block.game as unknown as Game
    const next = clone(before)
    next.step = 'COMBAT_DAMAGE'
    next.combat = []
    const group = before.combat[0]
    expect(diffGame(before, next)).toContainEqual(expect.objectContaining({ kind: 'strike', first: false, hits: [{ attacker: group.attackers[0], target: group.blockers[0] }] }))
    expect(kinds(diffGame(next, clone(next)))).not.toContain('strike')
  })
})

describe('wasCountered', () => {
  it('reads the engine saying a spell was countered or fizzled', () => {
    expect(wasCountered('Lightning Bolt', ['<font>Lightning Bolt</font> [3f2] is countered by Counterspell'])).toBe(true)
    expect(wasCountered('Lightning Bolt', ['Lightning Bolt has been fizzled.'])).toBe(true)
    expect(wasCountered('Counterspell', ['Lightning Bolt [3f2] is countered by Counterspell'])).toBe(false)
    expect(wasCountered('Lightning Bolt', ['Ann casts Lightning Bolt'])).toBe(false)
  })
})
