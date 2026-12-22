import { describe, expect, it } from 'vitest'
import { DemoEngine } from './engine'
import { LESSONS } from './lessons'

/** each lesson played as it says, and that it is not done before */
const PLAY: ((e: DemoEngine) => void)[] = [
  (e) => click(e, 'Forest'),
  (e) => (click(e, 'Grizzly Bears'), pass(e)),
  (e) => (pass(e), click(e, 'Grizzly Bears'), pass(e), pass(e)),
  (e) => (click(e, 'Grizzly Bears'), pass(e)),
  (e) => (click(e, 'Giant Growth'), click(e, 'Grizzly Bears'), pass(e), pass(e)),
]
const pass = (e: DemoEngine) => void e.dispatch('playerBoolean', { value: true })
function click(e: DemoEngine, name: string) {
  const g = e.snapshot().state
  const c = [...g.hand, ...g.players.find((p) => p.you)!.battlefield].find((x) => x.name === name)
  e.dispatch('playerUUID', { value: c!.id })
}

describe('the lessons', () => {
  it.each(LESSONS.map((l, i) => [l.title, i] as const))('%s can be done by following it', (_, i) => {
    const { game, script } = LESSONS[i].build()
    const engine = new DemoEngine(game, null, script)
    expect(LESSONS[i].done(engine.snapshot().state)).toBe(false)
    PLAY[i](engine)
    const { state } = engine.snapshot()
    expect(LESSONS[i].done(state)).toBe(true)
  })
  it('the blocked Giant deals no damage to you, and the grown Bears live through the Bolt', () => {
    const at = (i: number) => {
      const { game, script } = LESSONS[i].build()
      const e = new DemoEngine(game, null, script)
      PLAY[i](e)
      return e.snapshot().state
    }
    expect(at(3).players[0].life).toBe(20)
    const g = at(4)
    expect(g.players[0].battlefield.some((c) => c.name === 'Grizzly Bears' && c.power === '5')).toBe(true)
    expect([g.players[0].graveyard.map((c) => c.name), g.players[1].graveyard.map((c) => c.name)]).toEqual([['Giant Growth'], ['Lightning Bolt']])
  })
})
