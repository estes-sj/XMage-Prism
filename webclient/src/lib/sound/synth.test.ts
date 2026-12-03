import { describe, expect, it } from 'vitest'
import { SOUND_KEYS, synthesizeSound } from './synth'

// a stand-in for the browser's AudioContext: only what the synthesizer uses
function fakeContext() {
  return {
    sampleRate: 44100,
    createBuffer: (_channels: number, length: number) => {
      const data = new Float32Array(length)
      return { length, getChannelData: () => data }
    },
  } as unknown as AudioContext
}

describe('synthesizeSound', () => {
  it.each(SOUND_KEYS)('%s is finite, audible and within range', (key) => {
    const data = synthesizeSound(fakeContext(), key).getChannelData(0)
    expect(data.length).toBeGreaterThan(0)
    let peak = 0
    for (const v of data) {
      expect(Number.isFinite(v)).toBe(true)
      peak = Math.max(peak, Math.abs(v))
    }
    expect(peak).toBeGreaterThan(0.05)
    expect(peak).toBeLessThanOrEqual(1.2)
  })
})
