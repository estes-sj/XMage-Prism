import type { Card, Game, Player } from '../../protocol/messages'
import type { FxEvent } from './diff'

/** Moments the board alone does not name: some are read from the game log, some from how the piles and permanents changed. */
export type Sign =
  | 'phaseOut' | 'phaseIn' | 'goad' | 'blessing' | 'speed' | 'door' | 'explore' | 'prevent' | 'combat' | 'skip' | 'rewind'
  | 'level' | 'suspend' | 'ninja' | 'cycle' | 'convoke' | 'regrow' | 'graveExiled' | 'target'

/** `ids` the permanents it is about, `playerId` the player, `n` a count or a number to show, `card` the card to draw */
export interface SignEvent {
  kind: 'sign'
  what: Sign
  ids: string[]
  playerId?: string
  n?: number
  card?: Card
}

type Named = Pick<Player, 'id' | 'name'>
const plain = (s: string) => s.replace(/<[^>]*>/g, '')
/** the player a text starts with; the longest name, as "Ann" also starts "Ann Bee" */
const playerIn = (text: string, players: Named[]) => players.filter((p) => new RegExp(`^${p.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\w)`).test(text)).sort((a, b) => b.name.length - a.name.length)[0]?.id

/** a game log line that is one of these moments, else null */
export function signLine(line: string, players: Named[]): SignEvent | null {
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
    const key = `${s.what} ${s.playerId ?? ''}`
    const had = out.get(key)
    const n = s.what === 'prevent' ? (had?.n ?? 0) + (s.n ?? 0) : s.n
    out.set(key, { ...s, ids: [...new Set([...(had?.ids ?? []), ...s.ids])], ...(n !== undefined && { n }) })
  }
  return [...out.values()]
}

const says = (c: Card, what: RegExp) => [c.abilityRule ?? '', ...c.rules].some((r) => what.test(plain(r)))
const time = (c: Card) => c.counters.find((x) => x.name.toLowerCase() === 'time')?.count ?? 0

/** the moments seen in the change from one state to the next; `graves` what left each graveyard and was not cast or put on the battlefield */
export function signEvents(prev: Game, next: Game, out: FxEvent[], graves: { id: string; cards: Map<string, string[]> }[], stopped: Set<string>): SignEvent[] {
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

  for (const p of next.players) {
    const before = prev.players.find((o) => o.id === p.id)
    if (!before) continue
    const had = new Map(before.exile.map((c) => [c.id, c]))
    for (const c of p.exile) {
      const [a, b] = [had.has(c.id) ? time(had.get(c.id)!) : null, time(c)]
      if (a === null ? b > 0 : b < a) signs.push({ kind: 'sign', what: 'suspend', ids: [], playerId: p.id, n: b, card: c })
    }
    const left = graves.find((g) => g.id === p.id)?.cards
    if (!left) continue
    const use = (name: string) => !!left.get(name)?.length && !!left.get(name)!.pop()
    const exiled = p.exile.filter((c) => !had.has(c.id) && use(c.name))
    if (exiled.length) signs.push({ kind: 'sign', what: 'graveExiled', ids: [], playerId: p.id, n: exiled.length })
    const held = new Set(prev.hand.map((c) => c.id))
    // an opponent's hand is only a count: what it grew by without the library shrinking came from the graveyard
    const grew = p.handCount - before.handCount - Math.max(0, before.libraryCount - p.libraryCount)
    const names = [...left].flatMap(([name, ids]) => ids.map(() => name))
    const taken = p.you ? next.hand.filter((c) => !held.has(c.id) && use(c.name)) : names.slice(0, Math.max(0, grew)).flatMap((name) => before.graveyard.find((c) => c.name === name) ?? [])
    for (const card of taken.slice(0, 3)) signs.push({ kind: 'sign', what: 'regrow', ids: [], playerId: p.id, card })
  }
  return signs
}
