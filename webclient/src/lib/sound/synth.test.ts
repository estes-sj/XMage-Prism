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
    expect(peak).toBeGreaterThan(0.03) // a pile that opens is the quietest, on purpose: 0.040 to 0.055, by chance
    expect(peak).toBeLessThanOrEqual(1.2)
  })
})

describe('exile', () => {
  const stereoContext = (sampleRate: number) =>
    ({
      sampleRate,
      createBuffer: (channels: number, length: number) => {
        const data = Array.from({ length: channels }, () => new Float32Array(length))
        return { length, numberOfChannels: channels, getChannelData: (i: number) => data[i] }
      },
    }) as unknown as AudioContext

  it.each([44100, 48000])('is a stereo rise of about a second at %i Hz, spread across both sides', (rate) => {
    const b = synthesizeSound(stereoContext(rate), 'exile')
    expect(b.numberOfChannels).toBe(2)
    expect(b.length / rate).toBeGreaterThan(0.9)
    expect(b.length / rate).toBeLessThan(1.3)
    const [l, r] = [b.getChannelData(0), b.getChannelData(1)]
    const peak = (d: Float32Array) => d.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
    expect(peak(l)).toBeGreaterThan(0.05)
    expect(Math.max(peak(l), peak(r))).toBeLessThan(1)
    // the first layer leans left, the last right
    const energy = (d: Float32Array, from: number, to: number) => d.slice(Math.round(from * rate), Math.round(to * rate)).reduce((e, v) => e + v * v, 0)
    expect(energy(l, 0, 0.02)).toBeGreaterThan(energy(r, 0, 0.02))
  })
})
