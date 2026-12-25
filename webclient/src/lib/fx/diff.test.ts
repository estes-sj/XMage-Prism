import { describe, expect, it } from 'vitest'
import board from '../../fixtures/board.json'
import block from '../../fixtures/block.json'
import type { Card, Game } from '../../protocol/messages'
import { counteredHow, diffGame, elementOf, resolveLook, scryLine, stormLine, wasCountered, type FxEvent } from './diff'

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

  it('gives a wipe the look of the spell that resolved an update earlier', () => {
    const cast = clone(base)
    cast.stack = [{ ...base.hand[0], id: 'wrath', name: 'Anger of the Gods', types: ['Sorcery'], colors: ['R'], rules: ['{this} deals 3 damage to each creature.'], targets: [] }]
    const left = clone(cast)
    left.stack = []
    expect(kinds(diffGame(cast, left))).toEqual(['resolve'])
    const swept = clone(left)
    for (const p of swept.players) p.battlefield = []
    expect(diffGame(left, swept).find((e) => e.kind === 'wipe')).toMatchObject({ as: 'fire' })
  })

  it('turns many permanents leaving at once into one wipe, tokens included, so a full board still plays', () => {
    const next = clone(base)
    const gone = next.players.flatMap((p) => {
      const dead = p.battlefield.filter((c) => c.types.includes('Creature'))
      p.battlefield = p.battlefield.filter((c) => !c.types.includes('Creature'))
      p.graveyard.push(...dead.filter((c) => !c.token))
      return dead
    })
    expect(gone.length).toBeGreaterThanOrEqual(4)
    const events = diffGame(base, next)
    expect(kinds(events)).not.toContain('leave')
    const wipe = events.find((e) => e.kind === 'wipe')
    expect(wipe?.kind === 'wipe' && wipe.cards.map((c) => c.id).sort()).toEqual(gone.map((c) => c.id).sort())
    expect(wipe?.kind === 'wipe' && wipe.cards.filter((c) => c.to === 'graveyard').length).toBe(gone.filter((c) => !c.token).length)
  })

  it('keeps three leaving as single events, and many tokens arriving as one swarm', () => {
    const few = clone(base)
    const them = few.players.find((p) => !p.you)!
    them.graveyard.push(...them.battlefield.splice(0, 3))
    expect(kinds(diffGame(base, few)).filter((k) => k === 'leave')).toHaveLength(3)

    const swarm = clone(base)
    const me = swarm.players.find((p) => p.you)!
    const model = me.battlefield[0]
    for (let i = 0; i < 5; i++) me.battlefield.push({ ...model, id: `token-${i}`, name: 'Soldier', token: true })
    const events = diffGame(base, swarm)
    expect(kinds(events)).toEqual(['tokens'])
    expect(events[0].kind === 'tokens' && events[0].cards).toHaveLength(5)
  })

  it('sees an opponent\'s permanent going back to their hand by their hand count', () => {
    const next = clone(base)
    const them = next.players.find((p) => !p.you)!
    const [card] = them.battlefield.splice(0, 1)
    them.handCount += 1
    expect(diffGame(base, next)).toContainEqual(expect.objectContaining({ kind: 'leave', id: card.id, to: 'hand' }))
  })

  it('sees a permanent turn to its other face, and only once', () => {
    const next = clone(base)
    const card = next.players[0].battlefield[0]
    card.permanent = { ...card.permanent!, transformed: true }
    expect(diffGame(base, next)).toContainEqual({ kind: 'transform', id: card.id, card, playerId: next.players[0].id })
    expect(kinds(diffGame(next, clone(next)))).not.toContain('transform')
  })

  it('sees a player go out while two or more play on, and leaves the last one out to the ending', () => {
    const three = clone(base)
    const them = three.players.find((p) => !p.you)!
    three.players.push({ ...clone(base).players.find((p) => !p.you)!, id: 'third', name: 'Third' })
    const next = clone(three)
    next.players.find((p) => p.id === 'third')!.left = true
    expect(diffGame(three, next)).toContainEqual({ kind: 'out', playerId: 'third', name: 'Third', place: 3, of: 3, turn: next.turn })
    const last = clone(next)
    last.players.find((p) => p.id === them.id)!.left = true
    expect(kinds(diffGame(next, last))).not.toContain('out')
  })

  it('sees the monarch and the initiative change hands, and day turn to night', () => {
    const [a, b] = base.players.map((p) => p.id)
    const first = clone(base)
    first.players[0].monarch = true
    expect(diffGame(base, first)).toContainEqual({ kind: 'crown', what: 'monarch', from: null, to: a })
    const taken = clone(first)
    taken.players[0].monarch = false
    taken.players[1].monarch = true
    taken.players[1].initiative = true
    expect(diffGame(first, taken)).toEqual(expect.arrayContaining([{ kind: 'crown', what: 'monarch', from: a, to: b }, { kind: 'crown', what: 'initiative', from: null, to: b }]))
    expect(kinds(diffGame(taken, clone(taken)))).not.toContain('crown')
    const night = clone(base)
    night.dayNight = 'night'
    expect(diffGame({ ...base, dayNight: 'day' }, night)).toContainEqual({ kind: 'daynight', to: 'night' })
    expect(kinds(diffGame(night, clone(night)))).not.toContain('daynight')
  })

  it('sees commander damage go up, with how much and the total', () => {
    const them = base.players.find((p) => !p.you)!
    const start = clone(base)
    const card = start.players.find((p) => p.you)!.battlefield[0]
    card.commanderInfo = { castCount: 1, tax: 2, damage: { [them.name]: 14 } }
    const next = clone(start)
    next.players.find((p) => p.you)!.battlefield[0].commanderInfo!.damage[them.name] = 18
    expect(diffGame(start, next)).toContainEqual({ kind: 'cmdDamage', id: card.id, name: card.name, to: them.id, delta: 4, total: 18 })
    expect(kinds(diffGame(next, clone(next)))).not.toContain('cmdDamage')
    // cast again: off the stack it comes back with all it has dealt, which is no new hit
    const onStack = clone(next)
    const mine = onStack.players.find((p) => p.you)!
    const [cmd] = mine.battlefield.splice(0, 1)
    onStack.stack = [{ ...cmd, id: 'recast' }]
    const back = clone(onStack)
    back.stack = []
    back.players.find((p) => p.you)!.battlefield.unshift({ ...cmd, id: 'recast' })
    expect(kinds(diffGame(onStack, back))).not.toContain('cmdDamage')
  })

  it('a split card that goes by one half in the graveyard is still a discard', () => {
    const start = structuredClone(base), after = structuredClone(base)
    const held = start.hand[0]
    held.name = 'Struggle // Survive'
    after.hand = after.hand.filter((c) => c.id !== held.id)
    const me = after.players.find((p) => p.you)!
    me.graveyard.push({ ...held, id: 'half', name: 'Struggle' })
    expect(diffGame(start, after)).toContainEqual(expect.objectContaining({ kind: 'discard', cards: [expect.objectContaining({ was: held.id })] }))
  })

  it('tells milled cards from discarded ones, and from creatures that died', () => {
    const next = clone(base)
    const them = next.players.find((p) => !p.you)!
    const me = next.players.find((p) => p.you)!
    const model = them.battlefield.find((c) => c.types.includes('Creature'))!
    them.libraryCount -= 3
    them.graveyard.push(...[0, 1, 2].map((i) => ({ ...clone(base).players.find((p) => !p.you)!.battlefield.find((c) => c.types.includes('Creature'))!, id: `m${i}` })))
    const [dropped] = next.hand.splice(-1, 1)
    me.graveyard.push({ ...dropped, id: 'gy-' + dropped.id })
    const events = diffGame(base, next)
    expect(events).toContainEqual(expect.objectContaining({ kind: 'mill', playerId: them.id, cards: expect.arrayContaining([expect.objectContaining({ id: 'm0' })]) }))
    expect(events.find((e) => e.kind === 'mill')).toMatchObject({ cards: { length: 3 } })
    expect(events).toContainEqual({ kind: 'discard', playerId: me.id, cards: [{ card: me.graveyard.at(-1), was: dropped.id }] })
    // their hand shrank and a card came to their graveyard: a discard
    const after = clone(base)
    const opp = after.players.find((p) => !p.you)!
    opp.handCount -= 1
    opp.graveyard.push({ ...model, id: 'd0' })
    expect(diffGame(base, after)).toContainEqual(expect.objectContaining({ kind: 'discard', playerId: opp.id, cards: [expect.objectContaining({ was: null })] }))
    // a creature that died is not milled
    const died = clone(base)
    const theirs = died.players.find((p) => !p.you)!
    const [gone] = theirs.battlefield.splice(theirs.battlefield.indexOf(theirs.battlefield.find((c) => c.types.includes('Creature'))!), 1)
    theirs.graveyard.push(gone)
    expect(kinds(diffGame(base, died))).not.toContain('mill')
  })

  it('says what killed a creature: a burning spell, a destroying one, or combat with deathtouch', () => {
    const killedBy = (rule: string, log: string[] = []) => {
      const before = clone(base)
      const them = before.players.find((p) => !p.you)!
      const dead = them.battlefield.find((c) => c.types.includes('Creature'))!
      before.stack = [{ ...before.hand[0], id: 'spell', name: 'Spell', rules: [rule], targets: [dead.id] }]
      const next = clone(before)
      next.stack = []
      const owner = next.players.find((p) => !p.you)!
      owner.battlefield = owner.battlefield.filter((c) => c.id !== dead.id)
      owner.graveyard.push(dead)
      return diffGame(before, next, log).find((e) => e.kind === 'leave')
    }
    expect(killedBy('Spell deals 3 damage to any target.')).toMatchObject({ to: 'graveyard', cause: 'fire' })
    expect(killedBy('Destroy target creature.')).toMatchObject({ cause: 'blade' })
    expect(killedBy('Target creature gets -3/-3 until end of turn.')).toMatchObject({ cause: 'touch' })
    expect(killedBy('Draw a card.')).not.toHaveProperty('cause')

    const fight = clone(base)
    const [me, them] = [fight.players.find((p) => p.you)!, fight.players.find((p) => !p.you)!]
    const [mine, theirs] = [me, them].map((p) => p.battlefield.find((c) => c.types.includes('Creature'))!)
    mine.rules = ['Deathtouch']
    fight.step = 'DECLARE_BLOCKERS'
    fight.combat = [{ defenderId: them.id, defenderName: them.name, blocked: true, attackers: [mine.id], blockers: [theirs.id] }]
    const over = clone(fight)
    over.step = 'COMBAT_DAMAGE'
    const loser = over.players.find((p) => !p.you)!
    loser.battlefield = loser.battlefield.filter((c) => c.id !== theirs.id)
    loser.graveyard.push(theirs)
    expect(diffGame(fight, over).find((e) => e.kind === 'leave')).toMatchObject({ cause: 'touch' })
  })

  it('tells a sacrifice from a death, by the log', () => {
    const next = clone(base)
    const them = next.players.find((p) => !p.you)!
    const [dead] = them.battlefield.splice(0, 1)
    them.graveyard.push(dead)
    expect(diffGame(base, next, [`<font color="#fff">${them.name}</font> sacrificed <b>${dead.name}</b>`])).toContainEqual(expect.objectContaining({ kind: 'leave', id: dead.id, sacrificed: true }))
    expect(diffGame(base, next, [`${dead.name} is destroyed`]).find((e) => e.kind === 'leave')).not.toHaveProperty('sacrificed')
  })

  it('tells surveil from mill, and a searched card from a draw, by the log', () => {
    const next = clone(base)
    const them = next.players.find((p) => !p.you)!
    const model = them.battlefield[0]
    them.libraryCount -= 1
    them.graveyard.push({ ...model, id: 's0' })
    expect(diffGame(base, next, [`${them.name} surveils 2`]).find((e) => e.kind === 'mill')).toMatchObject({ surveil: true })
    expect(diffGame(base, next).find((e) => e.kind === 'mill')).not.toHaveProperty('surveil')

    const tutor = clone(base)
    const opp = tutor.players.find((p) => !p.you)!
    opp.libraryCount -= 1
    opp.handCount += 1
    expect(diffGame(base, tutor, [`${opp.name} searches their library`]).find((e) => e.kind === 'draw')).toMatchObject({ count: 1, tutor: true })
    expect(diffGame(base, tutor).find((e) => e.kind === 'draw')).not.toHaveProperty('tutor')
  })

  it('reads a scry or a surveil from its log line', () => {
    const players = base.players
    const p = players[1]
    expect(scryLine(`<font color="#abc">${p.name}</font> scries 2 (source: Opt)`, players)).toEqual({ kind: 'scry', playerId: p.id, count: 2, surveil: false })
    expect(scryLine(`${p.name} surveils 1`, players)).toEqual({ kind: 'scry', playerId: p.id, count: 1, surveil: true })
    expect(scryLine(`${p.name} draws a card`, players)).toBeNull()
  })

  it('sees a permanent change control, and a face-down card turn face up', () => {
    const next = clone(base)
    const [a, b] = next.players
    const [card] = a.battlefield.splice(0, 1)
    b.battlefield.push(card)
    const events = diffGame(base, next)
    expect(events).toContainEqual({ kind: 'control', id: card.id, card, from: a.id, to: b.id })
    expect(kinds(events)).not.toContain('leave')
    expect(kinds(events)).not.toContain('enter')

    const down = clone(base)
    down.players[0].battlefield[0].faceDown = true
    const up = clone(down)
    up.players[0].battlefield[0].faceDown = false
    expect(diffGame(down, up)).toContainEqual(expect.objectContaining({ kind: 'transform', id: up.players[0].battlefield[0].id }))
    expect(kinds(diffGame(up, down))).not.toContain('transform')
  })

  it('sees the Ring, a dungeon and an emblem in the command zone, but not a commander', () => {
    const blank = (id: string, name: string, rules: string[]) => ({ ...base.players[0].battlefield[0], id, name, rules, types: [], subtypes: [], supertypes: [], commanderInfo: null, zone: 'COMMAND' }) as unknown as Card
    const next = clone(base)
    const p = next.players[0]
    p.command.push(blank('ring', 'The Ring', ['Your Ring-bearer is legendary.']), blank('dg', 'Lost Mine of Phandelver', ['<i>(Currently in Cave Entrance)</i>']), blank('em', 'Emblem Chandra', ['x']))
    p.command.push({ ...base.players[0].battlefield[0], id: 'cmdr', zone: 'COMMAND' })
    const events = diffGame(base, next).filter((e) => e.kind === 'command')
    expect(events).toEqual([
      expect.objectContaining({ what: 'ring', fresh: true }),
      expect.objectContaining({ what: 'dungeon', fresh: true, room: 'Cave Entrance' }),
      expect.objectContaining({ what: 'emblem', fresh: true }),
    ])
    // a second tempt adds a Ring ability; nothing new is nothing
    const tempt = clone(next)
    tempt.players[0].command[tempt.players[0].command.findIndex((c) => c.id === 'ring')].rules.push('Whenever your Ring-bearer attacks, draw a card.')
    expect(diffGame(next, tempt)).toEqual([expect.objectContaining({ kind: 'command', what: 'ring', fresh: false })])
    expect(diffGame(next, clone(next))).toEqual([])
  })

  it('deals your opening hand, sends it back for a mulligan, and sees your untap step', () => {
    const opening = { ...clone(base), activePlayerId: '' }
    const me = opening.players.find((p) => p.you)!
    const redealt = clone(opening)
    redealt.hand = redealt.hand.map((c, i) => ({ ...c, id: `new${i}` }))
    const events = diffGame(opening, redealt)
    expect(events).toContainEqual({ kind: 'mulligan', playerId: me.id, was: opening.hand.map((c) => c.id) })
    expect(events).toContainEqual({ kind: 'draw', playerId: me.id, ids: redealt.hand.map((c) => c.id), count: redealt.hand.length, opening: 'redeal' })
    // a card that is dealt again went back like the others
    const again = { ...redealt, hand: [opening.hand[0], ...redealt.hand.slice(1)] }
    expect(diffGame(opening, again)).toContainEqual({ kind: 'mulligan', playerId: me.id, was: opening.hand.map((c) => c.id) })
    expect(diffGame(opening, again)).toContainEqual(expect.objectContaining({ kind: 'draw', opening: 'redeal', ids: again.hand.map((c) => c.id) }))
    // once the game is under way a hand that changes is no mulligan
    const later = clone(base)
    later.hand = later.hand.slice(1)
    expect(kinds(diffGame(base, later))).not.toContain('mulligan')
    const tapped = { ...clone(base), activePlayerId: me.id, step: 'END_TURN' }
    for (const c of tapped.players.find((p) => p.you)!.battlefield) c.permanent = { ...c.permanent!, tapped: true }
    const untapped = { ...clone(base), activePlayerId: me.id, step: 'UPKEEP' }
    expect(diffGame(tapped, untapped)).toContainEqual({ kind: 'untap', playerId: me.id, ids: untapped.players.find((p) => p.you)!.battlefield.map((c) => c.id) })
  })

  it('sees mana sources tap, each with the mana it put in the pool, or what it offers when the mana was spent at once', () => {
    const before = clone(base)
    const me = before.players.find((p) => p.you)!
    const land = (id: string, add: string): Card => ({ ...me.battlefield[0], id, name: id, types: ['Land'], rules: [`{T}: Add ${add}.`], permanent: { ...me.battlefield[0].permanent!, tapped: false } })
    me.battlefield = [land('mountain', '{R}'), land('dual', '{W} or {U}'), land('forest', '{G}'), { ...land('bear', ''), types: ['Creature'], rules: [] }]
    me.mana = { ...me.mana, white: 0, blue: 0, black: 0, red: 0, green: 0, colorless: 0 }
    const after = clone(before)
    const mine = after.players.find((p) => p.you)!
    for (const c of mine.battlefield) c.permanent = { ...c.permanent!, tapped: true }
    // the mountain and the dual are in the pool (the dual made blue), the forest's mana was spent, the bear only tapped
    mine.mana = { ...mine.mana, red: 1, blue: 1 }
    expect(diffGame(before, after)).toContainEqual({
      kind: 'mana',
      playerId: me.id,
      pips: [
        { id: 'mountain', sym: 'R', pooled: true },
        { id: 'dual', sym: 'U', pooled: true },
        { id: 'forest', sym: 'G', pooled: false },
      ],
    })
  })

  it('sees attackers and blockers as they are declared, once each', () => {
    const declared = block.game as unknown as Game
    const group = declared.combat[0]
    const none = clone(declared)
    none.combat = []
    const attacking = clone(none)
    attacking.combat = [{ ...group, blockers: [], blocked: false }]
    expect(diffGame(none, attacking)).toContainEqual({ kind: 'attack', attackers: group.attackers.map((id) => ({ id, defender: group.defenderId })), total: { [group.defenderId]: group.attackers.length } })
    expect(kinds(diffGame(attacking, clone(attacking)))).not.toContain('attack')
    expect(diffGame(attacking, declared)).toContainEqual({ kind: 'block', blockers: group.blockers.map((id) => ({ id, attacker: group.attackers[0] })) })
    expect(kinds(diffGame(attacking, declared))).not.toContain('attack')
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

  it('strikes only with first strikers in the first strike step, and with the others after', () => {
    const before = block.game as unknown as Game
    const first = clone(before)
    first.step = 'FIRST_COMBAT_DAMAGE'
    expect(kinds(diffGame(before, first))).not.toContain('strike')
    const swift = clone(before)
    const attacker = swift.players.flatMap((p) => p.battlefield).find((c) => c.id === before.combat[0].attackers[0])!
    attacker.rules = [...attacker.rules, 'First strike']
    expect(diffGame(swift, { ...clone(swift), step: 'FIRST_COMBAT_DAMAGE' })).toContainEqual(expect.objectContaining({ kind: 'strike', first: true }))
    expect(kinds(diffGame({ ...clone(swift), step: 'FIRST_COMBAT_DAMAGE' }, { ...clone(swift), step: 'COMBAT_DAMAGE' }))).not.toContain('strike')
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

describe('counteredHow', () => {
  it('tells a countered spell from one that fizzled, by the newest line', () => {
    expect(counteredHow('Shock', ['Shock [a1] is countered by Negate'])).toBe('countered')
    expect(counteredHow('Shock', ['Shock [a1] is countered by Negate', 'Shock has been fizzled.'])).toBe('fizzled')
    expect(counteredHow('Shock', ['Ann casts Shock'])).toBe(null)
  })
})

describe('resolveLook', () => {
  const look = (...rules: string[]) => resolveLook({ rules })
  it('picks the look by what the text does', () => {
    expect(look('Lightning Bolt deals 3 damage to any target.')).toEqual({ look: 'damage', mass: false })
    expect(look('Destroy target nonblack creature.').look).toBe('destroy')
    expect(look('Exile target creature. Its controller gains life equal to its power.').look).toBe('exile')
    expect(look("Return target creature to its owner's hand.").look).toBe('bounce')
    expect(look('Counter target spell.').look).toBe('counter')
    expect(look('Draw three cards.').look).toBe('draw')
    expect(look('Target creature gets +3/+3 until end of turn.').look).toBe('pump')
    expect(look('You gain 4 life.').look).toBe('gain')
    expect(look('Search your library for a card, put it into your hand, then shuffle.').look).toBe('tutor')
    expect(look('Create a 1/1 white Soldier creature token.').look).toBe('flare')
  })
  it('marks what hits everything at once', () => {
    expect(look('Destroy all creatures. They can\'t be regenerated.')).toEqual({ look: 'destroy', mass: true })
    expect(look('Pyroclasm deals 2 damage to each creature.')).toEqual({ look: 'damage', mass: true })
    expect(look('<i>Flashback</i> Draw a card.').mass).toBe(false)
  })
})

describe('what happens to creatures that stay, and to turns', () => {
  const bear = (over: Partial<Card> = {}, perm: Partial<Card['permanent']> = {}): Card =>
    ({ ...base.hand[0], id: 'bear', name: 'Bear', types: ['Creature'], supertypes: [], subtypes: [], rules: [], power: '2', toughness: '2', counters: [], token: false, ability: false, ...over, permanent: { tapped: false, damage: 0, summoningSick: false, phasedIn: true, copy: false, attachments: [], attachedTo: '', printedPower: '2', printedToughness: '2', ...perm } }) as unknown as Card
  const table = (mine: Card[], over: Partial<Game> = {}): Game => {
    const g = clone(base)
    g.players.forEach((p) => (p.battlefield = p.you ? mine : []))
    return Object.assign(g, { stack: [], combat: [] }, over)
  }
  const me = base.players.find((p) => p.you)!
  const them = base.players.find((p) => !p.you)!
  const find = (events: FxEvent[], kind: FxEvent['kind']) => events.find((e) => e.kind === kind)

  it('sees an indestructible creature hold against lethal damage, and says nothing of one that only mentions the word', () => {
    const hurt = { damage: 3 }
    expect(find(diffGame(table([bear({ rules: ['Indestructible'] })]), table([bear({ rules: ['Indestructible'] }, hurt)])), 'hold')).toEqual({ kind: 'hold', ids: ['bear'] })
    const other = ['Other creatures you control have indestructible.']
    expect(find(diffGame(table([bear({ rules: other })]), table([bear({ rules: other }, hurt)])), 'hold')).toBeUndefined()
  })
  it('sees a creature wake, grow, and shrink below its printed size, but not a pump wearing off', () => {
    expect(find(diffGame(table([bear({}, { summoningSick: true })]), table([bear()])), 'wake')).toEqual({ kind: 'wake', ids: ['bear'] })
    const big = bear({ power: '5', toughness: '5' })
    expect(find(diffGame(table([bear()]), table([big])), 'size')).toEqual({ kind: 'size', changes: [{ id: 'bear', delta: 6 }] })
    expect(find(diffGame(table([big]), table([bear()])), 'size')).toBeUndefined()
    expect(find(diffGame(table([bear()]), table([bear({ power: '0', toughness: '1' })])), 'size')).toEqual({ kind: 'size', changes: [{ id: 'bear', delta: -3 }] })
  })
  it('sees what stayed tapped through its untap step, and a second turn in a row', () => {
    const tapped = bear({}, { tapped: true })
    const before = table([tapped], { turn: 4, step: 'UNTAP', activePlayerId: me.id })
    expect(find(diffGame(before, table([tapped], { turn: 4, step: 'UPKEEP', activePlayerId: me.id })), 'frost')).toEqual({ kind: 'frost', ids: ['bear'] })
    expect(find(diffGame(before, table([tapped], { turn: 5, step: 'UNTAP', activePlayerId: me.id })), 'extraTurn')).toEqual({ kind: 'extraTurn', playerId: me.id })
    expect(find(diffGame(before, table([tapped], { turn: 5, step: 'UNTAP', activePlayerId: them.id })), 'extraTurn')).toBeUndefined()
  })
  it('knows a permanent that came back from a graveyard, and one that copies another', () => {
    const before = table([])
    before.players.find((p) => p.you)!.graveyard = [bear({ id: 'dead' })]
    const after = table([bear()])
    after.players.find((p) => p.you)!.graveyard = []
    expect(find(diffGame(before, after), 'enter')).toMatchObject({ grave: me.id })
    expect(find(diffGame(table([bear()]), table([bear(), bear({ id: 'clone' }, { copy: true })])), 'enter')).toMatchObject({ id: 'clone', copyOf: 'bear' })
  })
  it('tells what an attacker\'s keywords do as it hits', () => {
    const attacker = bear({ rules: ['Trample', 'First strike, lifelink'], power: '6' })
    const combat = [{ defenderId: them.id, defenderName: them.name, blocked: true, attackers: ['bear'], blockers: ['wall'] }]
    const before = table([attacker], { step: 'DECLARE_BLOCKERS', combat })
    const after = table([attacker], { step: 'FIRST_COMBAT_DAMAGE', combat })
    after.players.find((p) => !p.you)!.life -= 2
    expect(find(diffGame(before, after), 'strike')).toMatchObject({ how: { bear: { first: true, trample: them.id, lifelink: me.id } } })
  })
})

describe('effects with a character', () => {
  const card = (part: Partial<Card>): Card => ({ ...clone(base).players[0].battlefield[0], rules: [], subtypes: [], colors: [], counters: [], ...part })
  const find = <K extends FxEvent['kind']>(events: FxEvent[], kind: K) => events.find((e): e is Extract<FxEvent, { kind: K }> => e.kind === kind)

  it('gives a damage spell the shape of its name, else of its colour', () => {
    expect(elementOf(card({ name: 'Frost Bite', colors: ['R'] }))).toBe('ice')
    expect(elementOf(card({ name: 'Fireball', colors: ['R'] }))).toBe('fire')
    expect(elementOf(card({ name: 'Ram Through', colors: ['G'] }))).toBe('thorns')
    expect(elementOf(card({ name: 'Lightning Bolt', colors: ['R'] }))).toBe('bolt')
  })

  it('sees a cascade by the cards off the library while its trigger is on the stack, and not without it', () => {
    const prev = clone(base)
    prev.stack = [card({ id: 'trigger', types: [], ability: true, rules: ['Cascade'] })]
    const next = clone(prev)
    const fled = [card({ id: 'f1' }), card({ id: 'f2' })]
    next.players[0].exile.push(...fled)
    next.players[0].libraryCount -= 2
    expect(find(diffGame(prev, next), 'cascade')?.cards.map((c) => c.id)).toEqual(['f1', 'f2'])
    prev.stack = []
    next.stack = []
    expect(find(diffGame(prev, next), 'cascade')).toBeUndefined()
  })

  it('sees a vehicle crewed by those that tapped for it', () => {
    const prev = clone(base)
    const field = prev.players[0].battlefield
    const pilot = card({ id: 'pilot', types: ['Creature'], permanent: { ...field[0].permanent!, tapped: false } })
    field.push(card({ id: 'car', types: ['Artifact'], subtypes: ['Vehicle'] }), pilot)
    const next = clone(prev)
    const after = next.players[0].battlefield
    after.find((c) => c.id === 'car')!.types = ['Artifact', 'Creature']
    after.find((c) => c.id === 'pilot')!.permanent!.tapped = true
    expect(find(diffGame(prev, next), 'crew')).toMatchObject({ id: 'car', by: ['pilot'] })
  })

  it('reads how a player lost from the log, even when the table did not change', () => {
    const name = base.players[1].name
    const line = (why: string) => [`<font color="#fff">${name}</font> lost the game due ${why}`, 'Someone has won the game']
    expect(diffGame(base, base, line('to having 10 or more poison counters'))).toEqual([{ kind: 'lost', playerId: base.players[1].id, how: 'poison' }])
    expect(diffGame(base, base, line('drawing from an empty library'))).toEqual([{ kind: 'lost', playerId: base.players[1].id, how: 'decked' }])
    expect(diffGame(base, base, line('to having 0 or less life'))).toEqual([])
  })

  it('knows a fight and a wheel by their words', () => {
    expect(resolveLook(card({ types: ['Sorcery'], rules: ['Target creature you control fights target creature you do not control.'] }))).toMatchObject({ look: 'fight' })
    expect(resolveLook(card({ types: ['Sorcery'], rules: ['Each player discards their hand, then draws seven cards.'] }))).toMatchObject({ look: 'wheel' })
  })
})

describe('ultimates, proliferate, storm and spacecraft', () => {
  const thing = (over: Partial<Card>): Card => ({ ...base.hand[0], id: 'x', types: ['Artifact'], subtypes: [], rules: [], counters: [], zone: 'BATTLEFIELD', ...over }) as Card
  const board = (mine: Card[], stack: Card[] = []): Game => {
    const g = clone(base)
    g.players.find((p) => p.you)!.battlefield = mine
    g.stack = stack
    return g
  }
  const find = (events: FxEvent[], kind: FxEvent['kind']) => events.find((e) => e.kind === kind)
  const loyal = (count: number) => thing({ id: 'pw', types: ['Planeswalker'], counters: [{ name: 'loyalty', count }] })
  const ability = (over: Partial<Card>) => thing({ id: 'a', ability: true, zone: 'STACK', ...over })

  it('sees an ultimate, also when it takes the planeswalker with it, but not a small cost or damage', () => {
    const using = [ability({ source: loyal(0) })]
    expect(find(diffGame(board([loyal(8)]), board([loyal(1)], using)), 'ultimate')).toMatchObject({ id: 'pw' })
    expect(find(diffGame(board([loyal(8)]), board([], using)), 'ultimate')).toMatchObject({ id: 'pw' })
    expect(find(diffGame(board([loyal(8)]), board([loyal(5)], using)), 'ultimate')).toBeUndefined()
    expect(find(diffGame(board([loyal(8)]), board([loyal(1)])), 'ultimate')).toBeUndefined()
  })

  it('sees the counters a proliferate adds, not those of another spell', () => {
    const with1 = (count: number) => thing({ counters: [{ name: '+1/+1', count }] })
    const from = (rule: string) => find(diffGame(board([with1(1)], [ability({ abilityRule: rule })]), board([with1(2)])), 'proliferate')
    expect(from('{4}, {T}: Proliferate.')).toEqual({ kind: 'proliferate', ids: ['x'] })
    expect(from('Put a +1/+1 counter on it.')).toBeUndefined()
  })

  it('counts a spacecraft up to its next level', () => {
    const ship = (count: number) => thing({ subtypes: ['Spacecraft'], rules: ['Station', 'STATION 3+<br>Flying', 'STATION 8+<br>5/5'], counters: [{ name: 'charge', count }] })
    const step = (a: number, b: number) => find(diffGame(board([ship(a)]), board([ship(b)])), 'station')
    expect(step(0, 2)).toMatchObject({ from: 0, to: 2, goal: 3, ready: false })
    expect(step(4, 9)).toMatchObject({ goal: 8, ready: true })
    expect(step(9, 11)).toBeUndefined()
  })

  it('reads how often a storm spell copies itself', () => {
    expect(stormLine('Storm: <font color="red">Grapeshot</font> [a1b] will be copied 3 times')).toEqual({ kind: 'storm', name: 'Grapeshot', copies: 3 })
    expect(stormLine('Ann casts Grapeshot')).toBeNull()
  })
})
