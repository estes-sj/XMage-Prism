import { describe, expect, it } from 'vitest'
import type { Card, Game, Player, Prompt } from '../protocol/messages'
import { DemoEngine } from './engine'

let n = 0
function card(over: Partial<Card> & { types?: string[] } = {}): Card {
  const id = over.id ?? `c${++n}`
  return {
    id, name: 'Card', setCode: 'TST', number: '1', manaCost: '', manaValue: 0, types: ['Artifact'], subtypes: [], supertypes: [], colors: [],
    rules: [], power: '', toughness: '', loyalty: '', defense: '', faceDown: false, token: false, ability: false, commander: false,
    commanderInfo: null as never, playable: false, canAttack: false, canBlock: false, zone: 'HAND', counters: [], permanent: null as never,
    targets: [], abilityId: null as never, abilityRule: null as never, imageFileName: '', imageNumber: 0, source: null as never, ...over,
  }
}
const perm = (c: Card, over: object = {}): Card => ({
  ...c,
  zone: 'BATTLEFIELD',
  permanent: { tapped: false, damage: 0, summoningSick: false, phasedIn: true, copy: false, flipped: false, transformed: false, controller: 'Me', attachments: [], attachedTo: null as never, ...over },
})
const mountain = () => perm(card({ name: 'Mountain', types: ['Land'], rules: ['{T}: Add {R}.'] }))
const bear = (over: object = {}) => perm(card({ name: 'Bear', types: ['Creature'], power: '2', toughness: '2', manaValue: 2 }), over)
const bolt = () => card({ name: 'Lightning Bolt', types: ['Instant'], manaValue: 1, rules: ['{this} deals 3 damage to any target.'] })

function player(over: Partial<Player>): Player {
  return {
    id: 'p', name: 'P', you: false, human: true, life: 20, libraryCount: 40, handCount: 0, active: false, hasPriority: false, left: false, monarch: false,
    initiative: false, wins: 0, winsNeeded: 1, timeLeftSeconds: 0, timerActive: false, designations: [], counters: [], mana: { white: 0, blue: 0, black: 0, red: 0, green: 0, colorless: 0 },
    battlefield: [], graveyard: [], exile: [], command: [], statesSaved: 0, sideboard: [], ...over,
  }
}

function game(mine: Card[], theirs: Card[], hand: Card[], step = 'PRECOMBAT_MAIN'): Game {
  return {
    turn: 3, phase: step, step, activePlayerId: 'me', priorityPlayerName: 'Me', myPlayerId: 'me',
    players: [player({ id: 'me', name: 'Me', you: true, battlefield: mine }), player({ id: 'foe', name: 'Foe', battlefield: theirs })],
    hand, stack: [], combat: [], revealed: [], lookedAt: [], exileZones: [], otherHands: [],
  }
}

describe('the demo engine', () => {
  it('asks for the cost of a spell that is still to be paid, land by land', () => {
    const plains = [1, 2].map(() => perm(card({ name: 'Plains', types: ['Land'], rules: ['{T}: Add {W}.'] })))
    const [m, bears] = [mountain(), bear()]
    const g = { ...game([...plains, m, bears], [], []), stack: [card({ name: 'Knight', types: ['Creature'], manaCost: '{1}{W}', manaValue: 2, zone: 'STACK' })] }
    const e = new DemoEngine(g, null, { paying: true })
    expect(e.snapshot().prompt).toMatchObject({ type: 'GAME_PLAY_MANA', event: { message: 'Pay {1}{W}' } })
    // a creature pays nothing
    expect(e.dispatch('playerUUID', { value: bears.id }).prompt?.event.message).toBe('Pay {1}{W}')
    expect(e.dispatch('playerUUID', { value: m.id }).prompt?.event.message).toBe('Pay {W}')
    const paid = e.dispatch('playerUUID', { value: plains[0].id })
    expect(paid.prompt?.type).toBe('GAME_SELECT')
    expect(paid.state.stack).toHaveLength(1)
    expect(paid.state.players[0].battlefield.map((c) => c.permanent!.tapped)).toEqual([true, false, true, false])
  })

  it('takes a spell back that is not paid for, and untaps its lands', () => {
    const m = mountain()
    const g = { ...game([m], [], []), stack: [card({ name: 'Ogre', manaCost: '{2}{R}', manaValue: 3, zone: 'STACK' })] }
    const e = new DemoEngine(g, null, { paying: true })
    e.dispatch('playerUUID', { value: m.id })
    const back = e.dispatch('playerBoolean', { value: false })
    expect(back.prompt?.type).toBe('GAME_SELECT')
    expect(back.state.hand.map((c) => c.name)).toEqual(['Ogre'])
    expect(back.state.stack).toHaveLength(0)
    expect(back.state.players[0].battlefield[0].permanent!.tapped).toBe(false)
  })

  it('starts with a priority prompt and marks what can be played', () => {
    const land = card({ name: 'Mountain', types: ['Land'] })
    const e = new DemoEngine(game([mountain()], [], [land, bolt()]), null)
    const s = e.snapshot()
    expect(s.prompt?.type).toBe('GAME_SELECT')
    expect(s.state.hand.every((c) => c.playable)).toBe(true)
  })

  it('plays one land a turn', () => {
    const [a, b] = [card({ name: 'Mountain', types: ['Land'] }), card({ name: 'Mountain', types: ['Land'] })]
    const e = new DemoEngine(game([], [], [a, b]), null)
    let s = e.dispatch('playerUUID', { value: a.id })
    expect(s.state.players[0].battlefield).toHaveLength(1)
    expect(s.state.hand.find((c) => c.id === b.id)!.playable).toBe(false)
    s = e.dispatch('playerUUID', { value: b.id })
    expect(s.state.players[0].battlefield).toHaveLength(1)
    expect(s.log.join(' ')).toContain('cannot play a land')
  })

  it('casts a targeted spell: asks for a target, taps lands, resolves on pass', () => {
    const b = bolt()
    const e = new DemoEngine(game([mountain(), mountain()], [], [b]), null)
    let s = e.dispatch('playerUUID', { value: b.id })
    expect(s.prompt?.type).toBe('GAME_TARGET')
    expect(s.prompt?.event.targets).toContain('foe')
    s = e.dispatch('playerUUID', { value: 'foe' })
    expect(s.state.stack).toHaveLength(1)
    expect(s.state.stack[0].targets).toEqual(['foe'])
    expect(s.state.players[0].battlefield.filter((c) => c.permanent?.tapped)).toHaveLength(1)
    s = e.dispatch('playerBoolean', { value: true })
    expect(s.state.stack).toHaveLength(0)
    expect(s.state.players[1].life).toBe(17)
    expect(s.state.players[0].graveyard.map((c) => c.name)).toEqual(['Lightning Bolt'])
  })

  it('cancelling a target does not cast the spell or spend mana', () => {
    const b = bolt()
    const e = new DemoEngine(game([mountain()], [], [b]), null)
    e.dispatch('playerUUID', { value: b.id })
    const s = e.dispatch('playerBoolean', { value: false })
    expect(s.state.hand).toHaveLength(1)
    expect(s.state.players[0].battlefield[0].permanent!.tapped).toBe(false)
    expect(s.prompt?.type).toBe('GAME_SELECT')
  })

  it('cannot cast without mana', () => {
    const b = bolt()
    const e = new DemoEngine(game([], [], [b]), null)
    expect(e.snapshot().state.hand[0].playable).toBe(false)
  })

  it('kills a creature with damage', () => {
    const b = bolt()
    const target = bear()
    const e = new DemoEngine(game([mountain()], [target], [b]), null)
    e.dispatch('playerUUID', { value: b.id })
    e.dispatch('playerUUID', { value: target.id })
    const s = e.dispatch('playerBoolean', { value: true })
    expect(s.state.players[1].battlefield).toHaveLength(0)
    expect(s.state.players[1].graveyard.map((c) => c.name)).toEqual(['Bear'])
  })

  it('casts a creature, which comes in summoning sick', () => {
    const c = card({ name: 'Grizzly', types: ['Creature'], power: '2', toughness: '2', manaValue: 1 })
    const e = new DemoEngine(game([mountain()], [], [c]), null)
    e.dispatch('playerUUID', { value: c.id })
    const s = e.dispatch('playerBoolean', { value: true })
    const cast = s.state.players[0].battlefield.find((x) => x.name === 'Grizzly')!
    expect(cast.permanent!.summoningSick).toBe(true)
  })

  it('attacks, gets blocked, and both creatures take damage', () => {
    const attacker = bear()
    const blocker = bear()
    const e = new DemoEngine(game([attacker], [blocker], []), null)
    let s = e.dispatch('playerBoolean', { value: true }) // main 1 -> attackers
    expect(s.state.step).toBe('DECLARE_ATTACKERS')
    expect(s.state.players[0].battlefield[0].canAttack).toBe(true)
    s = e.dispatch('playerUUID', { value: attacker.id })
    expect(s.state.combat).toHaveLength(1)
    s = e.dispatch('playerBoolean', { value: true })
    expect(s.state.step).toBe('DECLARE_BLOCKERS')
    expect(s.state.combat[0].blockers).toEqual([blocker.id])
    s = e.dispatch('playerBoolean', { value: true })
    expect(s.state.step).toBe('COMBAT_DAMAGE')
    expect(s.state.players[0].battlefield).toHaveLength(0) // 2 damage kills a 2/2
    expect(s.state.players[1].battlefield).toHaveLength(0)
  })

  it('an unblocked attacker hurts the opponent and a commander records the damage', () => {
    const cmd = bear()
    cmd.commanderInfo = { castCount: 1, tax: 2, damage: {} }
    const e = new DemoEngine(game([cmd], [], []), null)
    e.dispatch('playerBoolean', { value: true })
    e.dispatch('playerUUID', { value: cmd.id })
    e.dispatch('playerBoolean', { value: true })
    const s = e.dispatch('playerBoolean', { value: true })
    expect(s.state.players[1].life).toBe(18)
    expect(s.state.players[0].battlefield[0].commanderInfo.damage).toEqual({ Foe: 2 })
  })

  it('toggles an attacker off again, and "All attack" sends everything', () => {
    const [a, b] = [bear(), bear()]
    const e = new DemoEngine(game([a, b], [], []), null)
    e.dispatch('playerBoolean', { value: true })
    e.dispatch('playerUUID', { value: a.id })
    let s = e.dispatch('playerUUID', { value: a.id })
    expect(s.state.combat).toHaveLength(0)
    s = e.dispatch('playerString', { value: 'special' })
    expect(s.state.combat).toHaveLength(2)
  })

  it('summoning sick creatures cannot attack', () => {
    const sick = bear({ summoningSick: true })
    const e = new DemoEngine(game([sick], [], []), null)
    expect(e.dispatch('playerBoolean', { value: true }).state.step).not.toBe('DECLARE_ATTACKERS')
  })

  it('passing through the turn gives the opponent an empty turn, untaps and draws', () => {
    const land = card({ name: 'Mountain', types: ['Land'] })
    const tapped = mountain()
    tapped.permanent!.tapped = true
    const e = new DemoEngine(game([tapped], [], [land]), null)
    const s = e.dispatch('playerAction', { action: 'PASS_PRIORITY_UNTIL_MY_NEXT_TURN' })
    expect(s.state.turn).toBe(5)
    expect(s.state.step).toBe('PRECOMBAT_MAIN')
    expect(s.state.players[0].battlefield[0].permanent!.tapped).toBe(false)
    expect(s.state.hand).toHaveLength(2)
    expect(s.state.players[0].libraryCount).toBe(39)
    expect(s.state.hand.find((c) => c.id !== land.id)!.playable).toBe(true) // a new land drop
  })

  it('"skip stack" resolves everything on the stack', () => {
    const [a, b] = [bolt(), bolt()]
    const e = new DemoEngine(game([mountain(), mountain()], [], [a, b]), null)
    for (const spell of [a, b]) {
      e.dispatch('playerUUID', { value: spell.id })
      e.dispatch('playerUUID', { value: 'foe' })
    }
    expect(e.snapshot().state.stack).toHaveLength(2)
    const s = e.dispatch('playerAction', { action: 'PASS_PRIORITY_UNTIL_STACK_RESOLVED' })
    expect(s.state.stack).toHaveLength(0)
    expect(s.state.players[1].life).toBe(14)
  })

  it('conceding ends the game, and so does lethal damage', () => {
    const e = new DemoEngine(game([], [], []), null)
    const s = e.dispatch('playerAction', { action: 'CONCEDE' })
    expect(s.over).toBe(true)
    expect(s.end?.won).toBe(false)
    expect(s.prompt).toBeNull()

    const killer = bolt()
    const g = game([mountain()], [], [killer])
    g.players[1].life = 3
    const e2 = new DemoEngine(g, null)
    e2.dispatch('playerUUID', { value: killer.id })
    e2.dispatch('playerUUID', { value: 'foe' })
    const s2 = e2.dispatch('playerBoolean', { value: true })
    expect(s2.over).toBe(true)
    expect(s2.end?.won).toBe(true)
  })

  it('does not change the state it was given', () => {
    const g = game([mountain()], [], [bolt()])
    const before = JSON.stringify(g)
    new DemoEngine(g, null).dispatch('playerAction', { action: 'PASS_PRIORITY_UNTIL_NEXT_TURN' })
    expect(JSON.stringify(g)).toBe(before)
  })
})

describe('ordering triggers', () => {
  function ordering() {
    const champion = perm(card({ name: 'Champion', types: ['Creature'], power: '1', toughness: '1', id: 'champ' }))
    const trigger = (id: string, rule: string, source: Card) => card({ id, name: 'Ability', setCode: '', types: [], rules: [rule], abilityId: id, abilityRule: rule, source, zone: undefined as never })
    const drain = 'Whenever {this} enters, each opponent loses 1 life and you gain 1 life.'
    const grow = 'Whenever another Zombie enters, put a +1/+1 counter on {this}.'
    const cards = [trigger('t1', grow, champion), trigger('t2', grow, champion), trigger('t3', drain, champion)]
    const prompt: Prompt = { type: 'GAME_TARGET', event: { cards } as never }
    return { engine: new DemoEngine(game([champion], [], []), prompt), cards }
  }

  it('shows the pending abilities and puts each chosen one on the stack', () => {
    const { engine } = ordering()
    let s = engine.snapshot()
    expect(s.prompt?.event.cards).toHaveLength(3)
    expect(s.state.stack).toHaveLength(0)
    s = engine.dispatch('playerUUID', { value: 't3' })
    expect(s.state.stack.map((c) => c.id)).toEqual(['t3'])
    s = engine.dispatch('playerUUID', { value: 't1' })
    expect(s.state.stack.map((c) => c.id)).toEqual(['t1', 't3']) // the latest is on top
    s = engine.dispatch('playerUUID', { value: 't2' })
    expect(s.prompt?.type).toBe('GAME_SELECT')
  })

  it('"always first" takes every ability with the same text now', () => {
    const { engine } = ordering()
    const s = engine.dispatch('playerAction', { action: 'TRIGGER_AUTO_ORDER_NAME_FIRST', data: 'Whenever another Zombie enters, put a +1/+1 counter on {this}.' })
    expect(s.state.stack).toHaveLength(2)
    expect(s.prompt?.event.cards).toHaveLength(1)
  })

  it('resolving applies counters and drain', () => {
    const { engine } = ordering()
    for (const id of ['t3', 't1', 't2']) engine.dispatch('playerUUID', { value: id })
    const s = engine.dispatch('playerAction', { action: 'PASS_PRIORITY_UNTIL_STACK_RESOLVED' })
    const champ = s.state.players[0].battlefield[0]
    expect(champ.counters).toEqual([{ name: '+1/+1', count: 2 }])
    expect(champ.power).toBe('3')
    expect(s.state.players[1].life).toBe(19)
    expect(s.state.players[0].life).toBe(21)
  })
})
