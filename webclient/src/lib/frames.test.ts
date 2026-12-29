import { expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { frameId, frameUrl } from './frames'
import { milestones } from './record'

it('has a frame for every milestone, with an id the server accepts', () => {
  for (const m of milestones([])) {
    expect(frameId(m.id)).toMatch(/^[a-z]{1,20}$/)
    expect(frameUrl(frameId(m.id)), m.id).toBeDefined()
    expect(existsSync(`public/frames/${frameId(m.id)}.webp`), m.id).toBe(true)
  }
})
