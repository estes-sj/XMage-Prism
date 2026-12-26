import { describe, expect, it } from 'vitest'
import { GAME_SOUNDS, scoreOf } from '../fx/effectSounds'
import { EFFECT_SOUNDS, RATE, renderEffect } from './effects'

describe('effect sounds', () => {
  it.each(EFFECT_SOUNDS)('%s is audible, within range and ends in silence', (key) => {
    const [l, r] = renderEffect(key)
    let peak = 0
    for (const v of [...l, ...r]) peak = Math.max(peak, Number.isFinite(v) ? Math.abs(v) : 99)
    // the sounds hold random noise: chatLine once peaked at 0.0986
    expect(peak).toBeGreaterThan(0.08)
    expect(peak).toBeLessThanOrEqual(0.91)
    expect(Math.abs(l[l.length - 1])).toBeLessThan(0.05)
    expect(l.length / RATE).toBeLessThan(6)
  }, 20_000)

  it('has a sound for each effect that brings one, and makes them all ahead', () => {
    expect(scoreOf('wipe 12 flood')?.key).toBe('wipeFlood')
    expect(scoreOf('charge 8')?.key).toBe('charge')
    expect(scoreOf('attack 3')).toBeUndefined()
    expect(scoreOf('wipe 4')).toBeUndefined()
    expect([...GAME_SOUNDS, 'start', 'booster'].sort()).toEqual([...EFFECT_SOUNDS].sort())
  })
})
