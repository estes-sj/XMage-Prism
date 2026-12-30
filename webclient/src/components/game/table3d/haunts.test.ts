import { expect, test } from 'vitest'
import { JOINTS, makeCat } from './catlife'
import { HAUNTS } from './haunts'
import { KIN, type Kin } from './kin'

const animal = (room: string) => makeCat(HAUNTS[room], HAUNTS[room].size, () => 0.5, KIN[HAUNTS[room].kin] as Kin)

test.each(Object.keys(HAUNTS))('the animal of %s goes its whole round without a jump', (room) => {
  const it = animal(room)
  const [now, was] = [new Float32Array(JOINTS * 3), new Float32Array(JOINTS * 3)]
  const seen = new Set<string>()
  let far = 0
  let last = it.joints(was).foot
  let hidden = it.away()
  for (let i = 0; i < 400 * 30; i++) {
    it.tell(1 / 30)
    const { foot } = it.joints(now)
    seen.add(it.doing())
    // out of sight it may come out elsewhere
    if (!it.away() && !hidden) far = Math.max(far, Math.hypot(foot[0] - last[0], foot[2] - last[2]), ...now.map((v, k) => Math.abs(v - was[k])))
    hidden = it.away()
    last = foot
    was.set(now)
  }
  expect(far).toBeLessThan(0.12)
  for (const { does } of HAUNTS[room].stops) for (const [deed] of does) expect(seen).toContain(deed)
})

test.each(Object.keys(HAUNTS).filter((r) => (KIN[HAUNTS[r].kin] as Kin).shy))('the animal of %s runs and hides when clicked, and comes back', (room) => {
  const it = animal(room)
  const until = (done: () => boolean, seconds: number) => {
    for (let i = 0; i < seconds * 30; i++) {
      if (done()) return i / 30
      it.tell(1 / 30)
    }
    return Infinity
  }
  until(() => it.doing() === 'sit' || it.doing() === 'stand', 120)
  it.touch()
  expect(until(() => it.away(), 15)).toBeLessThan(12)
  expect(until(() => !it.away(), 60)).toBeLessThan(60)
})
