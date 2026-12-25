import { describe, expect, it } from 'vitest'
import board from '../../fixtures/board.json'
import type { Card, Game } from '../../protocol/messages'
import { diffGame, digLine, type FxEvent } from './diff'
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
  [`${who('Ann')} puts ${card(1, 'Bear')} from exile zone onto the Battlefield (source: ${card(2, 'Cloudshift')})`, { what: 'blink', ids: [id(1)] }],
  [`${card(1, 'Troll')} regenerates`, { what: 'regen', ids: [id(1)] }],
  [`${card(1, 'Knight')} is now renowned`, { what: 'mark', ids: [id(1)], text: 'Renowned' }],
  [`${who('Ann')} exerted ${card(1, 'Glorybringer')}`, { what: 'mark', ids: [id(1)], text: 'Exerted' }],
  [`${who('Ann')} soulbonds ${card(1, 'Wolf')} with ${card(2, 'Bear')}`, { what: 'mark', ids: [id(1), id(2)], text: 'Paired' }],
  ['Vote results:<br> -lose- Doom: 1<br> -win- Grace: 2<br> -lose- Peace: 0', { what: 'vote', text: '*Grace: 2\nDoom: 1' }],
  [`${who('Ann')} taken turn control of ${who('Ann Bee')}`, { what: 'puppet', playerId: 'b', text: 'Played by Ann' }],
  [`${who('Ann')} redirects 3 damage to ${card(1, 'Wall')}`, { what: 'prevent', n: 3, text: 'Redirected' }],
  [`${who('Ann')} skips Draw step`, { what: 'skip', text: 'Draw step' }],
  ['The current turn ends', { what: 'skip', text: 'The turn ends' }],
])('reads %s', (line, want) => expect(read(line)).toMatchObject(want))

it('leaves other lines alone', () => {
  for (const line of [`${who('Ann')} casts ${card(1, 'Bear')}`, `${card(1, 'Bear')} deals 3 damage to ${who('Ann')}`]) expect(read(line)).toBeNull()
})

it('joins the creatures tapped for one spell, and adds up what was prevented', () => {
  const convoke = [1, 2].map((n) => read(`Convoke: ${who('Ann')} taps ${card(n, 'Elf')} to pay {G}`)!)
  const fog = [2, 3].map((n) => read(`${card(1, 'Fog')}: Prevented ${n} damage from ${card(n, 'Bear')} to ${who('Ann')}`)!)
  expect(mergeSigns([...convoke, ...fog])).toMatchObject([{ what: 'convoke', ids: [id(1), id(2)] }, { what: 'prevent', n: 5 }])
  // two marks with different words stay two
  const mark = (n: number, text: string): SignEvent => ({ kind: 'sign', what: 'mark', ids: [id(n)], text })
  expect(mergeSigns([mark(1, 'Exerted'), mark(2, 'Suspected'), mark(3, 'Exerted')])).toMatchObject([{ ids: [id(1), id(3)], text: 'Exerted' }, { ids: [id(2)], text: 'Suspected' }])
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

describe('cards that change places, one move at a time', () => {
  const a = some({ id: 'a', name: 'Alpha', types: ['Sorcery'] })
  const there = change((g) => ((g.turn = 5), me(g).exile.push(a)))
  const held = change((g) => ((g.turn = 5), g.hand.push(a), me(g).handCount++))
  const buried = change((g) => ((g.turn = 5), (me(g).graveyard = [a])))
  const none = change((g) => (g.turn = 5))
  it.each([
    ['off the library into exile', none, change((g) => (me(g).exile.push(a), me(g).libraryCount--), none), ['impulse']],
    ['from the hand into exile', held, change((g) => (g.hand.pop(), me(g).handCount--, me(g).exile.push(a)), held), ['handExile']],
    ['from the hand into the library', held, change((g) => (g.hand.pop(), me(g).handCount--, me(g).libraryCount++), held), ['handLibrary']],
    ['from the graveyard into the library', buried, change((g) => ((me(g).graveyard = []), me(g).libraryCount++), buried), ['graveLibrary']],
    ['from the graveyard into the library, by a spell that goes there itself', buried, change((g) => ((me(g).graveyard = [some({ id: 'rc', name: 'Reclaim' })]), me(g).libraryCount++), buried), ['graveLibrary']],
    ['a draw', none, change((g) => (g.hand.push(a), me(g).handCount++, me(g).libraryCount--), none), []],
  ])('%s', (_, from, to, want) => expect(seen(from, to)).toEqual(want))
  it('a cast out of exile comes from there', () => {
    const cast = change((g) => ((me(g).exile = me(g).exile.filter((c) => c.id !== 'a')), g.stack.push({ ...a, id: 'cast' })), there)
    expect(diffGame(there, cast)).toContainEqual(expect.objectContaining({ kind: 'cast', id: 'cast', exile: me(base).id }))
  })
  it('a mulligan told late, in the first turn, is none either, but a spell then is', () => {
    const start = change((g) => (g.turn = 1), held)
    const to = change((g) => (g.hand.pop(), me(g).handCount--, me(g).libraryCount++), start)
    const line = `${me(base).name} puts a card from hand to the bottom of their library`
    expect(signs(diffGame(start, to, [line, 'Ann keeps hand']))).toEqual([])
    expect(signs(diffGame(start, to, ['Ann keeps hand', `${line} (source: Brainstorm)`]))).toMatchObject([{ what: 'handLibrary' }])
    // also right after a mulligan, my own or the opponent's
    expect(signs(diffGame(start, to, [line, `${line} (source: Brainstorm)`]))).toMatchObject([{ what: 'handLibrary' }])
    expect(signs(diffGame(start, to, [line.replace(me(base).name, foe(base).name)]))).toMatchObject([{ what: 'handLibrary' }])
  })
  it('a mulligan is not a card put back', () => {
    const start = change((g) => (g.turn = 0), held)
    expect(seen(start, change((g) => (g.hand.pop(), me(g).handCount--, me(g).libraryCount++), start))).toEqual([])
  })
})

it('sees a permanent come alive, turn into another, lose its bearer, and arrive face down', () => {
  const land = me(base).battlefield.findIndex((c) => c.types.includes('Land'))
  expect(seen(base, change((g) => me(g).battlefield[land].types.push('Creature')))).toEqual(['animate'])
  expect(signs(diffGame(base, change((g) => (me(g).battlefield[land].name = 'Copycat'))))).toMatchObject([{ what: 'become', card: { name: me(base).battlefield[land].name } }])
  const worn = change((g) => (me(g).battlefield[land].permanent!.attachedTo = 'someone'))
  expect(seen(worn, change((g) => (me(g).battlefield[land].permanent!.attachedTo = ''), worn))).toEqual(['falloff'])
  expect(seen(base, change((g) => me(g).battlefield.push(some({ id: 'fd', name: '', faceDown: true, permanent: structuredClone(me(g).battlefield[0].permanent) }))))).toEqual(['cloak'])
})

it('sees cards revealed once, and a library run low once', () => {
  const shown = change((g) => (g.revealed = [{ name: 'Ann', cards: [some({ id: 'r', name: 'Shown' })] }]))
  expect(seen(base, shown)).toEqual(['reveal'])
  expect(seen(shown, shown)).toEqual([])
  const left = (n: number) => change((g) => (me(g).libraryCount = n))
  expect(seen(left(6), left(5))).toEqual(['thin'])
  expect(seen(left(5), left(4))).toEqual([])
})

it('the log tells an exiled card of the hand from one of the library, and one that shares a name with the board', () => {
  const land = me(base).battlefield.find((c) => c.types.includes('Land'))!
  const them = (g: Game) => g.players.find((p) => !p.you)!
  const c = { ...structuredClone(land), id: '0000-aaaa', permanent: null as never }
  const line = (from: string) => `<font>Bob</font> moves <font object_id='0000-aaaa'>${land.name}</font> from ${from} to the exile zone (source: X)`
  // seven new cards in hand and one exiled out of it
  const to = change((g) => (them(g).exile.push(c), (them(g).libraryCount -= 7), (them(g).handCount += 6)))
  expect(signs(diffGame(base, to, [line('hand')])).map((e) => e.what)).toEqual(['handExile'])
  expect(signs(diffGame(base, to, [line('library')])).map((e) => e.what)).toEqual(['impulse'])
  expect(signs(diffGame(base, to, [line('battlefield')]))).toEqual([])
})

it('the first draw step nobody gets is no news', () => {
  const line = `${who('Ann')} skips Draw step`
  expect(signLine(line, PLAYERS, 1)).toBeNull()
  expect(signLine(line, PLAYERS, 4)).toMatchObject({ what: 'skip' })
})

it('sees what was chosen for a permanent, once, and who guards a battle', () => {
  const chosen = change((g) => me(g).battlefield[0].rules.push("<font color = 'blue'>Chosen color: Red</font>"))
  expect(signs(diffGame(base, chosen))).toMatchObject([{ what: 'mark', ids: [me(base).battlefield[0].id], text: 'Red' }])
  expect(seen(chosen, structuredClone(chosen))).toEqual([])
  expect(signLine(`${who('Ann')} has been chosen to protect ${card(1, 'Invasion')}`, PLAYERS)).toMatchObject({ what: 'mark', text: 'Guarded by Ann' })
})

it('a look at the top cards that is no scry', () => {
  const line = `${who('Ann')} puts a card from library to the bottom of their library (source: ${card(1, 'Impulse')})`
  expect(digLine(line, PLAYERS, null)).toMatchObject({ kind: 'scry', dig: true })
  expect(digLine(line, PLAYERS, line.replace(/<[^>]*>/g, '').match(/\(source.*/)![0])).toBeNull()
  expect(digLine(`${who('Ann')} puts a card from hand to the bottom of their library`, PLAYERS, null)).toBeNull()
})
