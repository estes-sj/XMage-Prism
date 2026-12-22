import type { Card, Game } from '../protocol/messages'

export interface Recap {
  text: string
  /** the cards it speaks of, for the window behind it */
  cards: Card[]
}

const names = (cards: Card[]) => {
  const [a, b, ...more] = [...new Set(cards.map((c) => c.name))]
  return more.length ? `${a}, ${b} and ${more.length} more` : [a, b].filter(Boolean).join(' and ')
}

/** What happened between the end of your last turn and the start of this one, or null when nothing worth a line did. */
export function recapOf(before: Game, now: Game): Recap | null {
  const me = now.players.find((p) => p.you)
  const was = before.players.find((p) => p.you)
  if (!me || !was) return null
  const said: string[] = []
  const cards: Card[] = []
  if (me.life !== was.life) said.push(`you went from ${was.life} to ${me.life} life`)
  const still = new Set(now.players.flatMap((p) => p.battlefield.map((c) => c.id)))
  const lost = was.battlefield.filter((c) => !c.token && !still.has(c.id))
  if (lost.length) said.push(`you lost ${names(lost)}`)
  cards.push(...lost)
  const known = new Set(before.players.flatMap((p) => p.battlefield.map((c) => c.id)))
  for (const p of now.players) {
    if (p.you) continue
    if (p.left && !before.players.find((o) => o.id === p.id)?.left) {
      said.push(`${p.name} is out`)
      continue
    }
    const fresh = p.battlefield.filter((c) => !known.has(c.id) && !c.token && !c.types.includes('Land'))
    if (fresh.length) said.push(`${p.name} added ${names(fresh)}`)
    cards.push(...fresh)
  }
  return said.length ? { text: `${said.join('. ').replace(/(^|\. )([a-z])/g, (_, dot: string, c: string) => dot + c.toUpperCase())}.`, cards } : null
}
