import { describe, expect, it, vi } from 'vitest'

describe('play', () => {
  it('plays the classic pack\'s spoken lines one after the other and effects right away', async () => {
    const started: string[] = []
    const playing: { src: string; onended: (() => void) | null }[] = []
    vi.stubGlobal('Audio', class {
      currentTime = 0
      onended: (() => void) | null = null
      src: string
      constructor(src: string) {
        this.src = src
      }
      play() {
        started.push(this.src.replace(/.*\/|\.wav/g, ''))
        playing.push(this)
        return Promise.resolve()
      }
    })
    const { useSettings } = await import('./useSettings')
    useSettings.getState().setUi({ soundPack: 'classic' })
    const { play } = await import('./sounds')
    const tick = () => new Promise((r) => setTimeout(r, 0))
    play('OnPlayerJoined')
    play('OnGameStart')
    play('OnDraw')
    await tick()
    expect(started).toEqual(['OnDraw', 'OnPlayerJoined'])
    playing.find((a) => a.src.includes('OnPlayerJoined'))!.onended!()
    await tick()
    expect(started).toEqual(['OnDraw', 'OnPlayerJoined', 'OnGameStart'])
  })
})

describe('vary', () => {
  it('plays no two table sounds alike, climbs with repeats, and leaves tunes and buttons as they are', async () => {
    const { vary } = await import('./sounds')
    expect(vary('combat_hit', 0, () => 0).semis).not.toBe(vary('combat_hit', 0, () => 1).semis)
    expect([0, 1, 2, 9].map((run) => vary('counter', run).semis)).toEqual([0, 2, 4, 12])
    expect(vary('victory', 3)).toEqual({ semis: 0, gain: 1 })
    expect(vary('ui_click', 3)).toEqual({ semis: 0, gain: 1 })
  })
})
