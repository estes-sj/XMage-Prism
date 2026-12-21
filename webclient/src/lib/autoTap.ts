import type { Card } from '../protocol/messages'
import { useStore } from '../state/store'

const COLORS = ['W', 'U', 'B', 'R', 'G']
const plain = (s: string) => s.replace(/<[^>]*>/g, '')

/** The mana a land makes with "{T}: Add …" alone, no other cost; empty when it has no such ability. */
export function landColors(card: Card): Set<string> {
  const out = new Set<string>()
  for (const rule of card.rules) {
    const add = /^\{T\}: Add ([^.]*)/.exec(plain(rule).trim())?.[1]
    if (!add) continue
    if (/any color/i.test(add)) COLORS.forEach((c) => out.add(c))
    for (const m of add.matchAll(/\{([WUBRGC])\}/g)) out.add(m[1])
  }
  return out
}

/**
 * The next land to tap for the cost still to pay ("Pay {1}{G}{G}"), or null when lands cannot help: an X still to
 * choose, or a coloured symbol no land makes. Coloured symbols go first, each to the land that makes the fewest colours,
 * the scarcest colour before the others; generic mana takes the land that makes the fewest colours.
 * shortcut: one land at a time, no full search; a cost lands can pay only in one tricky order may stop short, the rest is clicked by hand.
 */
export function nextLand(message: string, lands: Card[]): Card | null {
  const cost = /Pay\s+((?:\{[^}]+\})+)/.exec(plain(message))?.[1]
  if (!cost || lands.length === 0) return null
  const symbols = [...cost.matchAll(/\{([^}]+)\}/g)].map((m) => m[1])
  if (symbols.some((s) => s === 'X')) return null
  const made = new Map(lands.map((l) => [l, landColors(l)]))
  const usable = lands.filter((l) => made.get(l)!.size > 0)
  const fewest = (pool: Card[]) => pool.sort((a, b) => made.get(a)!.size - made.get(b)!.size)[0] ?? null
  // each coloured (or hybrid, or Phyrexian) symbol with the lands that pay it, the scarcest first
  const coloured = symbols
    .filter((s) => !/^\d+$/.test(s))
    .map((s) => s.split('/').filter((c) => c === 'C' || COLORS.includes(c)))
    .filter((options) => options.length > 0)
    .map((options) => usable.filter((l) => options.some((c) => made.get(l)!.has(c))))
    .sort((a, b) => a.length - b.length)
  if (coloured.length) return fewest(coloured[0])
  return symbols.some((s) => /^\d+$/.test(s) && s !== '0') ? fewest(usable) : null
}

let running = false

/** Taps lands one at a time while the engine asks for mana, waiting for its next question between them. */
export async function autoTap() {
  if (running) return
  running = true
  try {
    for (let i = 0; i < 30; i++) {
      const game = useStore.getState().game
      const prompt = game?.prompt
      const me = game?.state?.players.find((p) => p.you)
      if (prompt?.type !== 'GAME_PLAY_MANA' || !me) return
      const lands = me.battlefield.filter((c) => c.types.includes('Land') && c.permanent && !c.permanent.tapped && c.playable !== false)
      const land = nextLand(prompt.event.message ?? '', lands)
      if (!land) return
      await useStore.getState().answerUuid(land.id)
      for (let w = 0; w < 100 && useStore.getState().game?.prompt === prompt; w++) await new Promise((r) => setTimeout(r, 30))
    }
  } finally {
    running = false
  }
}
