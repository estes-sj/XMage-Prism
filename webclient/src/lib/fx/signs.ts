import type { Card, Game, Player } from '../../protocol/messages'
import type { FxEvent } from './diff'

/** Moments the board alone does not name: some are read from the game log, some from how the piles and permanents changed. */
export type Sign =
  | 'phaseOut' | 'phaseIn' | 'goad' | 'blessing' | 'speed' | 'door' | 'explore' | 'prevent' | 'combat' | 'skip' | 'rewind'
  | 'level' | 'suspend' | 'ninja' | 'cycle' | 'convoke' | 'regrow' | 'graveExiled' | 'target'
  | 'impulse' | 'handLibrary' | 'handExile' | 'graveLibrary' | 'blink' | 'animate' | 'become' | 'cloak' | 'falloff' | 'regen' | 'mark' | 'reveal' | 'vote' | 'thin' | 'away' | 'back' | 'solved' | 'puppet'

/** `ids` the permanents it is about, `playerId` the player, `n` a count or a number to show, `card` the card to draw */
export interface SignEvent {
  kind: 'sign'
  what: Sign
  ids: string[]
  playerId?: string
  n?: number
  card?: Card
  /** words to show */
  text?: string
}

type Named = Pick<Player, 'id' | 'name'>
const plain = (s: string) => s.replace(/<[^>]*>/g, '')
/** the player a text starts with; the longest name, as "Ann" also starts "Ann Bee" */
const playerIn = (text: string, players: Named[]) => players.filter((p) => new RegExp(`^${p.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\w)`).test(text)).sort((a, b) => b.name.length - a.name.length)[0]?.id

/** a game log line that is one of these moments, else null */
export function signLine(line: string, players: Named[], turn = 2): SignEvent | null {
  const text = plain(line)
  const ids = [...line.matchAll(/object_id=['"]([0-9a-f-]{36})['"]/g)].map((m) => m[1])
  const playerId = playerIn(text, players)
  const sign = (what: Sign, more: Partial<SignEvent> = {}): SignEvent => ({ kind: 'sign', what, ids: [], ...(playerId && { playerId }), ...more })
  let m: RegExpExecArray | null
  if (/ is goading /.test(text) && ids.length) return sign('goad', { ids: ids.slice(-1) })
  if (/ gets the city's blessing for /.test(text) && playerId) return sign('blessing')
  if ((m = /'s speed (?:has increased to|is now) (\d+)/.exec(text)) && playerId) return sign('speed', { n: Number(m[1]) })
  if (/ unlocked the (left|right) door of /.test(text) && ids.length) return sign('door', { ids: ids.slice(0, 1) })
  if ((m = / levelled up from \d+ to (\d+)/.exec(text)) && ids.length) return sign('level', { ids: ids.slice(0, 1), n: Number(m[1]) })
  if (/ starts an additional combat phase/i.test(text)) return sign('combat')
  if (/ skips their turn/.test(text) && playerId) return sign('skip')
  // whoever begins skips the first draw step of every game, which is no news
  if ((m = / skips (?:their )?([\w ]+?) (phase|step)\b/i.exec(text)) && playerId && turn > 1) return sign('skip', { text: `${m[1]} ${m[2].toLowerCase()}` })
  if (/^The current turn ends/.test(text)) return sign('skip', { text: 'The turn ends' })
  // there and back within one update, so the board never shows it gone
  if (/ puts .+ from exile zone onto the battlefield/i.test(text) && ids.length) return sign('blink', { ids: ids.slice(0, 1) })
  if (/ regenerates$/.test(text) && ids.length) return sign('regen', { ids: ids.slice(0, 1) })
  if ((m = / (?:is now (renowned|suspected)$|(exerted|solved|soulbonds) )/.exec(text)) && ids.length) {
    const word = m[1] ?? m[2]
    return sign('mark', { ids: m[2] === 'soulbonds' ? ids.slice(0, 2) : ids.slice(0, 1), text: word === 'soulbonds' ? 'Paired' : word[0].toUpperCase() + word.slice(1) })
  }
  if ((m = /^(.+?) has been chosen to protect /.exec(text)) && ids.length) return sign('mark', { ids: ids.slice(-1), text: `Guarded by ${m[1]}` })
  if (/^Vote results:/.test(text)) {
    // the engine writes one line for each choice, " -win- Grace: 2", most often parted by <br>
    const rows = line.split(/<br\s*\/?>/i).slice(1).map((r) => plain(r).trim().replace(/^-win- /, '*').replace(/^-lose- /, '')).filter((r) => /: [1-9]\d*$/.test(r))
    return rows.length ? sign('vote', { text: rows.sort((a) => (a[0] === '*' ? -1 : 1)).join('\n') }) : null
  }
  if ((m = / taken turn control of (.+)$/.exec(text)) && playerId) {
    const victim = playerIn(m[1], players)
    return victim ? { kind: 'sign', what: 'puppet', ids: [], playerId: victim, text: `Played by ${players.find((p) => p.id === playerId)!.name}` } : null
  }
  if ((m = / redirects (\d+) damage to /.exec(text)) && playerId) return sign('prevent', { n: Number(m[1]), text: 'Redirected' })
  if ((m = /Rolling back to start of turn (\d+)/.exec(text))) return sign('rewind', { n: Number(m[1]) })
  if (/^(Convoke|Improvise): .* taps .* to pay /.test(text) && ids.length) return sign('convoke', { ids: ids.slice(0, 1) })
  if ((m = /(?:: Prevented )?(\d+) damage from .* to (.+)$/.exec(text)) && /prevented/i.test(text)) {
    const hurt = playerIn(m[2], players)
    if (hurt || ids.length) return { kind: 'sign', what: 'prevent', ids: hurt ? [] : ids.slice(-1), n: Number(m[1]), ...(hurt && { playerId: hurt }) }
  }
  return null
}

/** signs told line by line that are one moment: the creatures tapped for one spell, every attacker of a fog */
export function mergeSigns(signs: SignEvent[]): SignEvent[] {
  const out = new Map<string, SignEvent>()
  for (const s of signs) {
    const key = `${s.what} ${s.playerId ?? ''} ${s.text ?? ''}`
    const had = out.get(key)
    const n = s.what === 'prevent' ? (had?.n ?? 0) + (s.n ?? 0) : s.n
    out.set(key, { ...s, ids: [...new Set([...(had?.ids ?? []), ...s.ids])], ...(n !== undefined && { n }) })
  }
  return [...out.values()]
}

const says = (c: Card, what: RegExp) => [c.abilityRule ?? '', ...c.rules].some((r) => what.test(plain(r)))
const time = (c: Card) => c.counters.find((x) => x.name.toLowerCase() === 'time')?.count ?? 0

/** the moments seen in the change from one state to the next; `graves` what left each graveyard and was not cast or put on the battlefield */
export function signEvents(prev: Game, next: Game, out: FxEvent[], graves: { id: string; cards: Map<string, string[]> }[], stopped: Set<string>, log: string[] = []): SignEvent[] {
  const signs: SignEvent[] = []
  const was = new Map(prev.players.flatMap((p) => p.battlefield.map((c) => [c.id, c] as const)))
  const now = new Map(next.players.flatMap((p) => p.battlefield.map((c) => [c.id, c] as const)))
  const phased = (back: boolean) => [...now].filter(([id, c]) => was.has(id) && c.permanent && c.permanent.phasedIn === back && was.get(id)!.permanent?.phasedIn === !back).map(([id]) => id)
  const gone = phased(false)
  const back = phased(true)
  if (gone.length) signs.push({ kind: 'sign', what: 'phaseOut', ids: gone })
  if (back.length) signs.push({ kind: 'sign', what: 'phaseIn', ids: back })

  const attackers = new Set(next.combat.flatMap((g) => g.attackers))
  for (const e of out) {
    if (e.kind === 'enter' && attackers.has(e.id) && says(e.card, /\b(ninjutsu|sneak)\b/i) && out.some((o) => o.kind === 'leave' && o.to === 'hand' && o.playerId === e.playerId)) signs.push({ kind: 'sign', what: 'ninja', ids: [e.id] })
  }

  const onStack = new Set(next.stack.map((c) => c.id))
  for (const c of prev.stack) {
    if (onStack.has(c.id) || stopped.has(c.id)) continue
    const id = c.source?.id
    // whose it was: the spell lies in their graveyard, or its source with them
    const by = next.players.find((p) => [...p.battlefield, ...p.graveyard, ...p.exile].some((o) => o.id === id || o.id === c.id || (!id && o.name === c.name)))?.id
    if (id && by && says(c, /^(\w+ )?\w*cycling\b/i)) signs.push({ kind: 'sign', what: 'cycle', ids: [], playerId: by, card: c.source! })
    // a whole board is goaded without a line in the log
    if (by && says(c, /\bgoad (all|each) (?!.*\btarget\b)/i)) {
      const ids = next.players.filter((p) => p.id !== by).flatMap((p) => p.battlefield.filter((o) => o.types.includes('Creature')).map((o) => o.id))
      if (ids.length) signs.push({ kind: 'sign', what: 'goad', ids, playerId: by })
    }
    if (!id || !now.has(id) || !says(c, /\bexplores?\b/i)) continue
    signs.push({ kind: 'sign', what: 'explore', ids: [id], playerId: next.players.find((p) => p.battlefield.some((o) => o.id === id))?.id })
  }

  signs.push(...changed(prev, next, out, was, now))

  for (const p of next.players) {
    const before = prev.players.find((o) => o.id === p.id)
    if (!before) continue
    const had = new Map(before.exile.map((c) => [c.id, c]))
    for (const c of p.exile) {
      const [a, b] = [had.has(c.id) ? time(had.get(c.id)!) : null, time(c)]
      if (a === null ? b > 0 : b < a) signs.push({ kind: 'sign', what: 'suspend', ids: [], playerId: p.id, n: b, card: c })
    }
    const left = graves.find((g) => g.id === p.id)?.cards ?? new Map<string, string[]>()
    const use = (name: string) => !!left.get(name)?.length && !!left.get(name)!.pop()
    const fresh = p.exile.filter((c) => !had.has(c.id))
    const exiled = fresh.filter((c) => use(c.name))
    if (exiled.length) signs.push({ kind: 'sign', what: 'graveExiled', ids: [], playerId: p.id, n: exiled.length })
    const held = new Set(prev.hand.map((c) => c.id))
    // an opponent's hand is only a count: what it grew by without the library shrinking came from the graveyard
    const grew = p.handCount - before.handCount - Math.max(0, before.libraryCount - p.libraryCount)
    const names = [...left].flatMap(([name, ids]) => ids.map(() => name))
    const taken = p.you ? next.hand.filter((c) => !held.has(c.id) && use(c.name)) : names.slice(0, Math.max(0, grew)).flatMap((name) => before.graveyard.find((c) => c.name === name) ?? [])
    for (const card of taken.slice(0, 3)) signs.push({ kind: 'sign', what: 'regrow', ids: [], playerId: p.id, card })

    // the rest of what is new in exile came from the table, the stack, a hand or the library
    const elsewhere = new Set([...was.values(), ...prev.stack].map((c) => c.name))
    // the log says where from, by the card's number; without a line the counts have to tell
    const from = new Map(fresh.map((c) => [c.id, log.slice(-80).findLast((l) => l.includes(c.id) && l.indexOf(c.id) < l.search(/ from \w+ to the exile zone/))?.match(/ from (\w+) to the exile zone/)?.[1]]))
    const other = fresh.filter((c) => !exiled.includes(c) && !time(c) && (from.get(c.id) ? /hand|library/.test(from.get(c.id)!) : !elsewhere.has(c.name)))
    const lost = p.you ? prev.hand.filter((c) => !next.hand.some((o) => o.id === c.id)) : []
    let hidden = p.you ? 0 : before.handCount - p.handCount
    const fromHand = other.filter((c) => (from.get(c.id) ? from.get(c.id) === 'hand' : p.you ? lost.some((o) => o.id === c.id || o.name === c.name) : p.libraryCount >= before.libraryCount && hidden-- > 0))
    if (fromHand.length) signs.push({ kind: 'sign', what: 'handExile', ids: [], playerId: p.id, n: fromHand.length, card: fromHand[0] })
    const top = other.filter((c) => !fromHand.includes(c))
    // cascade shows its own cards
    if (top.length && p.libraryCount < before.libraryCount && !out.some((e) => e.kind === 'cascade'))
      signs.push({ kind: 'sign', what: 'impulse', ids: [], playerId: p.id, card: top[0], n: prev.stack.some((c) => !onStack.has(c.id) && says(c, /\bmay (play|cast)\b/i)) ? 1 : 0 })

    // into the library: from the graveyard first, then from the hand; before the first turn that is a mulligan
    let grown = p.libraryCount - before.libraryCount - out.filter((e) => e.kind === 'leave' && e.to === 'library' && e.playerId === p.id).length
    if (grown <= 0 || !prev.turn) continue
    const buried = Math.min(grown, [...left.values()].flat().length)
    if (buried > 0) signs.push({ kind: 'sign', what: 'graveLibrary', ids: [], playerId: p.id, n: buried })
    grown -= Math.max(0, buried)
    const put = Math.min(grown, before.handCount - p.handCount)
    // a mulligan puts cards back too: this player's last such line then names no source
    const putBack = log.slice(-12).map((l) => l.replace(/<[^>]*>/g, '')).findLast((l) => l.startsWith(`${p.name} puts `) && / from hand to the \w+ of their library/.test(l))
    const kept = next.turn <= 1 && !!putBack && !putBack.includes('(source:')
    if (put > 0 && !kept) signs.push({ kind: 'sign', what: 'handLibrary', ids: [], playerId: p.id, n: put, ...(p.you && lost[0] && { card: lost[0] }) })
  }
  const me = next.players.find((p) => p.you)
  const mine = prev.players.find((p) => p.id === me?.id)
  if (me && mine && mine.libraryCount > LOW && me.libraryCount <= LOW && me.libraryCount > 0) signs.push({ kind: 'sign', what: 'thin', ids: [], playerId: me.id, n: me.libraryCount })
  return signs
}

/** a library this small is worth a warning */
const LOW = 5

/** permanents that turned into something else, and cards shown to everybody */
function changed(prev: Game, next: Game, out: FxEvent[], was: Map<string, Card>, now: Map<string, Card>): SignEvent[] {
  const signs: SignEvent[] = []
  const add = (what: Sign, ids: string[], more: Partial<SignEvent> = {}) => ids.length && signs.push({ kind: 'sign', what, ids, ...more })
  // these have a look of their own
  const known = new Set(out.flatMap((e) => (e.kind === 'crew' || e.kind === 'transform' || e.kind === 'station' ? [e.id] : [])))
  const kept = [...now].flatMap(([id, c]) => (was.has(id) && !known.has(id) ? [{ id, c, old: was.get(id)! }] : []))
  const is = (c: Card) => c.types.includes('Creature')
  const woke = kept.filter(({ c, old }) => is(c) && !is(old) && c.name === old.name)
  add('animate', woke.map((k) => k.id), woke.length === 1 ? { text: `${woke[0].c.power}/${woke[0].c.toughness}` } : {})
  for (const { id, c, old } of kept) if (c.name !== old.name && !c.faceDown && !old.faceDown) add('become', [id], { card: old })
  add('falloff', kept.filter(({ c, old }) => old.permanent?.attachedTo && c.permanent && !c.permanent.attachedTo).map((k) => k.id))

  for (const e of out) {
    if (e.kind === 'enter' && e.card.faceDown) add('cloak', [e.id])
    // a shield counter that is gone while its permanent stayed did its work
    if (e.kind === 'counter' && /^shield$/i.test(e.name) && e.delta < 0 && now.has(e.target)) add('prevent', [e.target])
  }

  // what a player chose for a permanent, which it shows as a rule line: "Chosen color: Red"
  const picks = (c: Card) => c.rules.flatMap((r) => /^Chosen [\w ]+?: ?(.+)$/i.exec(r.replace(/<[^>]*>/g, '').trim())?.[1] ?? [])
  for (const [id, c] of now) {
    const old = was.get(id)
    const pick = c.rules.length > (old?.rules.length ?? 0) ? picks(c).find((x) => !old || !picks(old).includes(x)) : undefined
    if (pick) add('mark', [id], { text: pick.length > 26 ? `${pick.slice(0, 25)}…` : pick })
  }

  const key = (g: { name: string; cards: Card[] }) => `${g.name}|${g.cards.map((c) => c.id).join()}`
  const seen = new Set(prev.revealed.map(key))
  const group = next.revealed.find((g) => g.cards.length && !seen.has(key(g)))
  if (group && !out.some((e) => e.kind === 'cascade')) signs.push({ kind: 'sign', what: 'reveal', ids: [], card: group.cards[0], n: group.cards.length })
  return signs
}
