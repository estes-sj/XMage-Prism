import { useEffect } from 'react'
import { create } from 'zustand'
import type { Card, ManaPool, Prompt } from '../protocol/messages'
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

const POOL = [['W', 'white'], ['U', 'blue'], ['B', 'black'], ['R', 'red'], ['G', 'green'], ['C', 'colorless']] as const

/**
 * The floating mana to spend next on the cost still to pay, as the engine's name for it, or null when none helps. A
 * coloured symbol first, then generic mana with the colour there is most of.
 */
export function nextFloating(message: string, pool: ManaPool, refused: Set<string>): string | null {
  const symbols = [...(/Pay\s+((?:\{[^}]+\})+)/.exec(plain(message))?.[1].matchAll(/\{([^}]+)\}/g) ?? [])].map((m) => m[1])
  if (symbols.includes('X')) return null
  const have = POOL.filter(([, name]) => pool[name] > 0 && !refused.has(name.toUpperCase())).sort((a, b) => pool[b[1]] - pool[a[1]])
  const asked = (c: string) => symbols.some((s) => s.split('/').includes(c))
  const pick = have.find(([c]) => asked(c)) ?? (symbols.some((s) => /^[1-9]\d*$/.test(s)) ? have[0] : undefined)
  return pick?.[1].toUpperCase() ?? null
}

/** The lands that pay all of a cost, in the order they are tapped; fewer when lands alone cannot pay it. */
export function planLands(message: string, lands: Card[]): Card[] {
  let owed = [.../Pay\s+((?:\{[^}]+\})+)/.exec(plain(message))?.[1].matchAll(/\{([^}]+)\}/g) ?? []].map((m) => m[1])
  let free = lands
  const out: Card[] = []
  while (owed.some((s) => s !== '0')) {
    const land = nextLand(`Pay ${owed.map((s) => `{${s}}`).join('')}`, free)
    if (!land) break
    out.push(land)
    free = free.filter((l) => l !== land)
    const makes = landColors(land)
    // the symbol this land was picked for: the scarcest colour it can pay, else one generic
    const at = owed.map((s, i) => ({ i, pays: s.split('/').some((c) => makes.has(c)), left: free.filter((l) => s.split('/').some((c) => landColors(l).has(c))).length })).filter((x) => x.pays).sort((a, b) => a.left - b.left)[0]?.i
    if (at !== undefined) owed = owed.filter((_, i) => i !== at)
    else {
      const n = owed.findIndex((s) => /^\d+$/.test(s) && s !== '0')
      if (n < 0) break
      owed = owed.map((s, i) => (i === n ? String(Number(s) - 1) : s))
    }
  }
  return out
}

interface Paying {
  /** what was tapped when the payment began: the board keeps its places until it is paid, instead of moving at every tap */
  held: Set<string> | null
  /** the lands being tapped automatically, in order, and for what; null while you pay by hand */
  lands: string[] | null
  name: string
}
export const usePaying = create<Paying>(() => ({ held: null, lands: null, name: '' }))

/** The cards as the layout places them: during a payment, what it taps stays where it was. */
export function placedAs(cards: Card[], held: Set<string> | null): Card[] {
  if (!held) return cards
  return cards.map((c) => (c.permanent?.tapped && !held.has(c.id) ? { ...c, permanent: { ...c.permanent, tapped: false } } : c))
}

/** the board settles this long after the last question about mana, as the next one may still be on its way */
const SETTLE_MS = 600

/** Holds the board still while mana is being paid. */
export function useHoldBoard() {
  const paying = useStore((s) => s.game?.prompt?.type === 'GAME_PLAY_MANA' && !s.game.watching && !s.game.replay)
  useEffect(() => {
    if (paying) {
      if (!usePaying.getState().held) {
        const cards = useStore.getState().game?.state?.players.flatMap((p) => p.battlefield) ?? []
        usePaying.setState({ held: new Set(cards.filter((c) => c.permanent?.tapped).map((c) => c.id)) })
      }
      return
    }
    const timer = setTimeout(() => usePaying.setState({ held: null, lands: null }), SETTLE_MS)
    return () => clearTimeout(timer)
  }, [paying])
}

/** lands go down one after another at least this far apart, so they can be followed */
const TAP_GAP_MS = 90

let running = false
let stopped = false
/** ends the automatic tapping; the engine's question is then yours again */
export const stopAutoTap = () => void (stopped = true)

/** resolves once the engine asks something else, or after `ms`: nothing more is asked when the cost is paid */
const answered = (prompt: Prompt, ms: number) =>
  new Promise<void>((done) => {
    const end = () => (clearTimeout(timer), off(), done())
    const timer = setTimeout(end, ms)
    const off = useStore.subscribe((s) => s.game?.prompt && s.game.prompt !== prompt && end())
    if (useStore.getState().game?.prompt && useStore.getState().game?.prompt !== prompt) end()
  })

/** Spends floating mana, then taps lands, one at a time while the engine asks for mana, waiting for its next question between them. */
export async function autoTap() {
  if (running) return
  running = true
  stopped = false
  let planned = 0
  let tapped = 0
  // mana the engine did not take for this cost, such as mana for creature spells only
  const refused = new Set<string>()
  try {
    for (let i = 0; i < 60 && !stopped; i++) {
      const game = useStore.getState().game
      const prompt = game?.prompt
      const me = game?.state?.players.find((p) => p.you)
      if (prompt?.type !== 'GAME_PLAY_MANA' || !me) return
      const floating = nextFloating(prompt.event.message ?? '', me.mana, refused)
      if (floating) {
        const next = answered(prompt, 3000)
        await useStore.getState().payMana(floating)
        await next
        const after = useStore.getState().game?.prompt
        // paid in full, nothing more is asked
        if (!after || after === prompt) return
        if (after.event.message === prompt.event.message) refused.add(floating)
        continue
      }
      const lands = me.battlefield.filter((c) => c.types.includes('Land') && c.permanent && !c.permanent.tapped && c.playable !== false)
      const land = nextLand(prompt.event.message ?? '', lands)
      if (!land) return
      // the whole payment is shown at once, then the lands go down in turn
      if (!tapped) {
        const plan = planLands(prompt.event.message ?? '', lands).map((l) => l.id)
        planned = plan.length
        usePaying.setState({ lands: plan, name: game?.state?.stack[0]?.name ?? '' })
      }
      const next = answered(prompt, ++tapped < planned ? 3000 : 400)
      await Promise.all([useStore.getState().answerUuid(land.id), new Promise((r) => setTimeout(r, TAP_GAP_MS))])
      await next
    }
  } finally {
    running = false
    // paid: the line stays until the board settles, rather than blink to another one
    if (!usePaying.getState().held || useStore.getState().game?.prompt) usePaying.setState({ lands: null })
  }
}
