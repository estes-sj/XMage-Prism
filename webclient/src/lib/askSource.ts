import type { Card, Game, GameEvent, Prompt } from '../protocol/messages'
import { promptText } from './plainWords'
import { parseAmountLabel, type AmountLimits } from './amounts'

/** What a question is about and what each answer would do, read from the engine's words and the table. */

const UUID = /object_id=['"]([0-9a-f-]{36})['"]/g
const bare = (html: string) => html.replace(/<[^>]*>/g, '')

/** The card that asks: the one the message names last, else what is on top of the stack. */
export function askSource(prompt: Prompt, game: Game | null | undefined): Card | null {
  if (!game) return null
  const e = prompt.event
  const words = [e.message, e.choice?.message, e.choice?.subMessage, e.options?.header, e.options?.secondMessage].join(' ')
  const pool = [...game.stack, ...game.players.flatMap((p) => [...p.battlefield, ...p.command, ...p.graveyard, ...p.exile]), ...game.hand]
  for (const [, id] of [...words.matchAll(UUID)].reverse()) {
    const card = pool.find((c) => c.id === id)
    if (card) return card
  }
  return game.stack[0] ?? null
}

/** The question without the name of the card that asks it, which stands above it. */
export function askQuestion(event: GameEvent): string {
  const text = event.choice?.message || event.message || event.options?.header || event.options?.title || ''
  return promptText(
    text
      .replace(/(?:<div[^>]*>|<br\s*\/?>|\s)*<font[^>]*object_id=[^>]*>[^<]*<\/font>(?:\s*\[[0-9a-f]{3}\])?\s*(?:<\/div>)?\s*$/i, '')
      .replace(/\s*\(source: .*\)\s*$/i, ''),
  )
    .replace(/^Announce the value for \{X\}.*/, 'Choose X.')
    .trim()
}

/** The answers of a choice as they show: without the engine's short ids, and without a source that is the card that asks. Two answers that would read the same keep theirs. */
export function choiceLabels(options: Record<string, string>, asker = ''): [key: string, label: string][] {
  const short = Object.entries(options).map(([key, label]): [string, string] => [
    key,
    label
      .replace(/\s*\(source: (.*?)(?:\s*\[[0-9a-f]{3}\])?\)\s*$/i, (_, name: string) => (bare(name) === asker ? '' : ` (${name})`))
      .replace(/\s*\[[0-9a-f]{3}\]/g, ''),
  ])
  const often = (label: string) => short.filter(([, other]) => bare(other) === bare(label)).length > 1
  return short.map(([key, label]) => [key, often(label) ? options[key] : label])
}

const lower = (s: string) => s.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())

/** A question as one line for the action bar: the engine puts the card's name on a second line, here it comes first. */
export function askLine(event: GameEvent): string {
  const text = event.message || event.choice?.message || ''
  const name = /<font[^>]*object_id=[^>]*>[^<]*<\/font>(?=(?:\s*\[[0-9a-f]{3}\])?\s*(?:<\/div>|\))?\s*$)/i.exec(text)
  const before = name && text.slice(0, name.index).match(/(?:<div[^>]*>|<br\s*\/?>|\(source:)\s*$/i)
  if (name && before) return `${name[0]}: ${lower(askQuestion(event)).replace(/\.$/, '')}`
  return promptText(text.replace(/<br\s*\/?>|<\/?div[^>]*>/gi, ' ').trim())
}

/** What yes and no do, where the question's own words say it; null leaves the plain word. */
export function yesNo(text: string, rules: string[]): { yes: string | null; no: string | null; or: string | null } {
  const yes = /^((?:Pay|Sacrifice|Discard|Exile|Reveal|Cast|Draw|Search|Shuffle|Return|Untap|Tap|Create|Mill) [^?(]{1,26})\?/.exec(text)?.[1] ?? null
  const tapped = !!yes && (/\(otherwise .* will be tapped\)/.test(text) || rules.some((r) => /if you don['’]t, (?:it|{this}|this land|~) enters (?:the battlefield )?tapped/i.test(bare(r))))
  return { yes, no: tapped ? 'Enter tapped' : yes?.startsWith('Pay ') ? 'Don’t pay' : null, or: tapped ? 'Or it enters tapped' : null }
}

/** How many modes the engine wants, when it asks for more than one and one press each would hide what was picked first. */
export function modeCount(message: string): { least: number; most: number } | null {
  const m = /\bChoose mode \(selected (\d+) of (\d+), min (\d+)\)/.exec(message)
  if (!m || Number(m[2]) < 2) return null
  return { least: Math.max(0, Number(m[3]) - Number(m[1])), most: Number(m[2]) - Number(m[1]) }
}

/** The largest X the mana pays for, from a cost such as "{X}{X}{R}". */
export function mostX(cost: string, mana: number): number {
  let xs = 0
  let fixed = 0
  for (const [, s] of cost.matchAll(/\{([^}]+)\}/g)) {
    if (s === 'X') xs++
    else fixed += /^\d+$/.test(s) ? Number(s) : 1
  }
  return Math.max(0, Math.floor((mana - fixed) / Math.max(1, xs)))
}

/** The part of a card that holds its X: the mana cost of a spell, or the cost before the colon of an ability. */
export const xCost = (card: Card | null) => (card?.manaCost?.includes('{X}') ? card.manaCost : (card?.rules.map((r) => bare(r).split(':')[0]).find((r) => r.includes('{X}')) ?? '{X}'))

export interface Mark {
  id: string
  text: string
  /** the card dies or the player loses */
  kill?: boolean
}

const left = (c: Card) => (/^-?\d+$/.test(c.toughness) ? Number(c.toughness) - (c.permanent?.damage ?? 0) : Infinity)

/** What a mode does to the table, for the sentences this can read: damage to everyone or every creature, and a boost of your creatures. */
export function preview(text: string, game: Game): Mark[] {
  const t = bare(text)
  const me = game.players.find((p) => p.you)
  const marks: Mark[] = []
  const n = Number(/deals (\d+) damage/i.exec(t)?.[1] ?? 0)
  const creatures = game.players.flatMap((p) => p.battlefield).filter((c) => c.types.includes('Creature'))
  if (n && /damage to each (?:opponent|player)\b/i.test(t))
    for (const p of game.players) if (!p.left && (!p.you || /each player/i.test(t))) marks.push({ id: p.id, text: `−${n}`, kill: p.life <= n })
  if (n && /damage to each creature\b(?! (?:with|without|you|your|an opp|that|target))/i.test(t)) for (const c of creatures) marks.push({ id: c.id, text: `−${n}`, kill: left(c) <= n })
  const boost = /creatures you control get ([+-]\d+)\/([+-]\d+)/i.exec(t)
  if (boost)
    for (const c of me?.battlefield ?? [])
      if (c.types.includes('Creature') && /^-?\d+$/.test(c.power + c.toughness)) marks.push({ id: c.id, text: `${Number(c.power) + Number(boost[1])}/${Number(c.toughness) + Number(boost[2])}` })
  return marks
}

/** The opponents' creatures an X that deals damage would kill if aimed at them. */
export function xKills(card: Card | null, x: number, game: Game): Mark[] {
  if (!x || !card || !card.rules.some((r) => /deals X damage/i.test(bare(r)))) return []
  return game.players
    .filter((p) => !p.you)
    .flatMap((p) => p.battlefield)
    .filter((c) => c.types.includes('Creature') && left(c) <= x)
    .map((c) => ({ id: c.id, text: 'Dies if hit', kill: true }))
}

export interface AmountRow extends AmountLimits {
  name: string
  /** the card or player that gets it, null when the engine only gives words */
  id: string | null
  /** the amount that kills it */
  lethal: number
}

/** The rows of a "share this out" question: "Name [id], P/T: 2/7 - from 0 to 4 - default 4", "Bob, life: 20 - from …". */
export function amountRows(labels: string[], game: Game | null | undefined): AmountRow[] {
  return labels.map((label) => {
    const name = promptText(bare(label))
      .replace(/ - from .*$/, '')
      .replace(/,? \(?(?:P\/T|life): .*$/, '')
      .trim()
    const id = [...label.matchAll(UUID)][0]?.[1]
    const card = id ? game?.players.flatMap((p) => p.battlefield).find((c) => c.id === id) : undefined
    const player = id ? undefined : game?.players.find((p) => p.name === name)
    return { ...parseAmountLabel(label), name, id: card?.id ?? player?.id ?? null, lethal: card ? left(card) : (player?.life ?? Infinity) }
  })
}
