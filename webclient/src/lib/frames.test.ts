import { expect, it } from 'vitest'
import { frameId, frameOf } from './frames'
import { milestones } from './record'

it('has a frame for every milestone, with an id the server accepts', () => {
  for (const m of milestones([])) {
    expect(frameId(m.id)).toMatch(/^[a-z]{1,20}$/)
    expect(frameOf(frameId(m.id)), m.id).toBeDefined()
  }
})
