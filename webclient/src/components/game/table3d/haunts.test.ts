import { expect, test } from 'vitest'
import { JOINTS, wayOf } from './bones'
import { makeCat } from './catlife'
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
  expect(far).toBeLessThan(HAUNTS[room].leaps ? 0.25 : 0.12)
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

test.each(Object.keys(HAUNTS))('no bend of the round in %s is tighter than the animal can turn', (room) => {
  const { round, stops, size } = HAUNTS[room]
  const way = wayOf(round.map(([x, z]): [number, number] => [x / size, z / size]))
  const hidden = stops.filter((s) => s.out).map((s) => [way.nearest([s.at[0] / size, s.at[1] / size]), way.nearest([s.out![0] / size, s.out![1] / size])])
  for (let s = 0; s < way.long; s += 0.05) {
    if (hidden.some(([a, b]) => (a < b ? s > a && s < b : s > a || s < b))) continue
    const [a, b, c] = [way.at(s - 0.1), way.at(s), way.at(s + 0.1)]
    const turn = Math.atan2(c[2] - b[2], c[0] - b[0]) - Math.atan2(b[2] - a[2], b[0] - a[0])
    expect(Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))), `at ${way.at(s).map((v) => (v * size).toFixed(1))}`).toBeLessThan(0.8)
  }
})
