import type { Card } from '../protocol/messages'

/** The colors a permanent's mana abilities offer, 'any' among them; null when it makes no mana. */
export function manaOf(c: Pick<Card, 'rules'>): string[] | null {
  const out: string[] = []
  for (const rule of c.rules) {
    const text = rule.replace(/<[^>]*>/g, '')
    if (!/\{T\}[^:]*:\s*Add/i.test(text) && !/^\s*Add /i.test(text)) continue
    const add = /Add\s+([^.]*)/i.exec(text)?.[1] ?? ''
    if (/any (one )?(color|type)|combination of colors|chosen color/i.test(add)) out.push('any')
    else out.push(...new Set([...add.matchAll(/\{([WUBRGC])\}/g)].map((m) => m[1])))
  }
  return out.length ? out : null
}

/** Whether it could be tapped for mana now. */
const ready = (c: Card) => !c.permanent?.tapped && !!c.permanent?.phasedIn && !(c.types.includes('Creature') && c.permanent.summoningSick)

/**
 * What the player's untapped permanents could produce right now, read from their mana abilities. It is a guide, not a
 * promise: it counts each permanent once per colour it offers and does not know about costs.
 */
export function availableMana(battlefield: Card[]): { lands: number; untappedLands: number; colors: Record<string, number>; any: number } {
  const colors: Record<string, number> = { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0, any: 0 }
  const lands = battlefield.filter((c) => c.types.includes('Land'))
  for (const c of battlefield) if (ready(c)) manaOf(c)?.forEach((sym) => (colors[sym] += 1))
  return { lands: lands.length, untappedLands: lands.filter((c) => !c.permanent?.tapped).length, colors, any: colors.any }
}
