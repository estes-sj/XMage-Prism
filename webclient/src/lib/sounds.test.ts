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
