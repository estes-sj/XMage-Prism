import { expect, it } from 'vitest'
import board from '../../fixtures/board.json'
import type { Card, Game } from '../../protocol/messages'
import { diffGame, type FxEvent } from './diff'
import { mergeSigns, signLine, type SignEvent } from './signs'

const id = (n: number) => `00000000-0000-0000-0000-00000000000${n}`
const card = (n: number, name: string) => `<font color='#fff' object_id='${id(n)}'>${name}</font> [00${n}]`
const who = (name: string) => `<font color='#20B2AA'>${name}</font>`
const PLAYERS = [{ id: 'a', name: 'Ann' }, { id: 'b', name: 'Ann Bee' }]
const read = (line: string) => signLine(line, PLAYERS)

it.each([
  [`${who('Ann')} is goading ${card(1, 'Bear')}`, { what: 'goad', ids: [id(1)], playerId: 'a' }],
  [`${who('Ann Bee')} gets the city's blessing for the rest of the game.`, { what: 'blessing', playerId: 'b' }],
  [`${who('Ann Bee')}'s speed has increased to 4`, { what: 'speed', n: 4, playerId: 'b' }],
  [`${who('Ann')}'s speed is now 1.`, { what: 'speed', n: 1, playerId: 'a' }],
  [`${who('Ann')} unlocked the left door of ${card(2, 'Hall')} (source: ${card(3, 'Key')})`, { what: 'door', ids: [id(2)] }],
  [`${card(1, 'Wizard Class')} levelled up from 1 to 2`, { what: 'level', ids: [id(1)], n: 2 }],
  [`${who('Ann')} starts an additional Combat phase`, { what: 'combat', playerId: 'a' }],
  [`${who('Ann')} skips their turn`, { what: 'skip', playerId: 'a' }],
  ['Player request: Rolling back to start of turn 7', { what: 'rewind', n: 7 }],
  [`Improvise: ${who('Ann')} taps ${card(1, 'Mox')} to pay {1}`, { what: 'convoke', ids: [id(1)] }],
  [`${card(1, 'Fog')}: Prevented 3 damage from ${card(2, 'Bear')} to ${who('Ann Bee')}`, { what: 'prevent', ids: [], n: 3, playerId: 'b' }],
  [`${card(1, 'Fog')}: Prevented 2 damage from ${card(2, 'Bear')} to ${card(3, 'Wall')}`, { what: 'prevent', ids: [id(3)], n: 2 }],
  [`2 damage from ${card(2, 'Bear')} to ${who('Ann')} were prevented because of protection`, { what: 'prevent', n: 2, playerId: 'a' }],
])('reads %s', (line, want) => expect(read(line)).toMatchObject(want))

it('leaves other lines alone', () => {
  for (const line of [`${who('Ann')} skips Draw step`, `${who('Ann')} casts ${card(1, 'Bear')}`, `${card(1, 'Bear')} deals 3 damage to ${who('Ann')}`]) expect(read(line)).toBeNull()
})

it('joins the creatures tapped for one spell, and adds up what was prevented', () => {
  const convoke = [1, 2].map((n) => read(`Convoke: ${who('Ann')} taps ${card(n, 'Elf')} to pay {G}`)!)
  const fog = [2, 3].map((n) => read(`${card(1, 'Fog')}: Prevented ${n} damage from ${card(n, 'Bear')} to ${who('Ann')}`)!)
  expect(mergeSigns([...convoke, ...fog])).toMatchObject([{ what: 'convoke', ids: [id(1), id(2)] }, { what: 'prevent', n: 5 }])
})

const base = board.game as unknown as Game
const change = (f: (g: Game) => void, from = base) => {
  const g = structuredClone(from)
  f(g)
  return g
}
const me = (g: Game) => g.players.find((p) => p.you)!
const foe = (g: Game) => g.players.find((p) => !p.you)!
const signs = (events: FxEvent[]) => events.filter((e): e is SignEvent => e.kind === 'sign')
const some = (over: Partial<Card>): Card => ({ ...structuredClone(base.hand[0]), counters: [], rules: [], ...over })
const seen = (a: Game, b: Game) => signs(diffGame(a, b)).map((s) => s.what)

it('sees a permanent phase out and back', () => {
  const out = change((g) => (me(g).battlefield[0].permanent.phasedIn = false))
  expect(seen(base, out)).toEqual(['phaseOut'])
  expect(seen(out, base)).toEqual(['phaseIn'])
})

it('tells the ways out of a graveyard apart: cast, to the hand, exiled', () => {
  const old = some({ id: 'old', name: 'Old Spell', types: ['Sorcery'] })
  const from = change((g) => (me(g).graveyard = [old]))
  const cast = change((g) => ((me(g).graveyard = []), g.stack.push({ ...old, id: 'cast' })), from)
  expect(diffGame(from, cast)).toContainEqual(expect.objectContaining({ kind: 'cast', id: 'cast', grave: me(base).id }))
  expect(seen(from, cast)).toEqual([])
  const held = change((g) => ((me(g).graveyard = []), g.hand.push({ ...old, id: 'held' })), from)
  expect(signs(diffGame(from, held))).toMatchObject([{ what: 'regrow', card: { name: 'Old Spell' } }])
  const exiled = change((g) => ((me(g).graveyard = []), me(g).exile.push({ ...old, id: 'gone' })), from)
  expect(signs(diffGame(from, exiled))).toMatchObject([{ what: 'graveExiled', n: 1 }])
})

it('sees an opponent take a card back, but not a draw', () => {
  const from = change((g) => (foe(g).graveyard = [some({ id: 'old', name: 'Old Spell' })]))
  expect(seen(from, change((g) => ((foe(g).graveyard = []), foe(g).handCount++), from))).toEqual(['regrow'])
  expect(seen(from, change((g) => (foe(g).handCount++, foe(g).libraryCount--), from))).toEqual([])
})

it('sees a permanent go into the library, and a suspended card count down', () => {
  const there = change((g) => me(g).battlefield.push(some({ id: 'tucked', name: 'Tucked', permanent: structuredClone(me(g).battlefield[0].permanent) })))
  const tucked = change((g) => (me(g).battlefield.pop(), me(g).libraryCount++), there)
  expect(diffGame(there, tucked)).toContainEqual(expect.objectContaining({ kind: 'leave', to: 'library' }))
  const time = (count: number) => change((g) => me(g).exile.push(some({ id: 'bolt', name: 'Rift Bolt', counters: [{ name: 'time', count }] })))
  expect(signs(diffGame(time(2), time(1)))).toMatchObject([{ what: 'suspend', n: 1 }])
  expect(seen(time(1), time(1))).toEqual([])
})

it('sees a card cycled once the ability resolves, and a whole board goaded', () => {
  const ability = (over: Partial<Card>) => change((g) => (me(g).graveyard.push(some({ id: 'src', name: 'Sandbar' })), g.stack.push(some({ id: 'ab', name: 'Ability', ability: true, source: some({ id: 'src', name: 'Sandbar' }), ...over }))))
  const paying = ability({ rules: ['Cycling {U}'] })
  expect(seen(base, paying)).not.toContain('cycle')
  expect(signs(diffGame(paying, change((g) => (g.stack = []), paying)))).toMatchObject([{ what: 'cycle', playerId: me(base).id }])
  const goad = ability({ rules: ["Goad all creatures you don't control."] })
  const theirs = foe(base).battlefield.filter((c) => c.types.includes('Creature')).map((c) => c.id)
  expect(signs(diffGame(goad, change((g) => (g.stack = []), goad)))).toMatchObject([{ what: 'goad', ids: theirs }])
})
