import { expect, test } from 'vitest'
import { creaturesOf, middleOf } from './creature'
import { FIGURES } from './figures'
import { HAUNTS } from './haunts'

const ROOMS = [...new Set([...Object.keys(HAUNTS), ...Object.keys(FIGURES)])]

test('seventeen rooms have a companion', () => expect(ROOMS).toHaveLength(17))

test.each(ROOMS)('everything in %s moves without a jump, and answers a click', (room) => {
  const all = creaturesOf(room)
  for (const one of all) {
    const out = new Float32Array(one.joints * 3)
    const run = (seconds: number, each: (foot: number[], hidden: boolean) => void) => { for (let i = 0; i < seconds * 60; i++) { all.forEach((c) => c.life.tell(1 / 60)); each(one.life.joints(out).foot, one.life.away()) } }
    let was: number[] | null = null
    const smooth = (foot: number[], hidden: boolean) => {
      expect(out.every(Number.isFinite), one.kind).toBe(true)
      // out of sight it may be anywhere
      if (was && !hidden) expect(Math.hypot(...foot.map((v, i) => v - was![i])), one.kind).toBeLessThan(0.3)
      was = hidden ? null : foot
    }
    run(70, smooth)
    // most hide now and then, and the coin is only there while the mouse is
    for (let i = 0; i < 90 && one.life.away(); i++) run(1, smooth)
    if (one.kind === 'coin') continue
    let answered = false
    for (let tries = 0; tries < 40 && !answered; tries++) {
      const before = one.life.doing()
      one.life.touch()
      run(0.5, (foot, hidden) => { smooth(foot, hidden); answered ||= one.life.flees() || one.life.doing() !== before || one.kind === 'cat' })
      if (!answered) run(3, smooth)
    }
    expect(answered, one.kind).toBe(true)
    run(20, smooth)
  }
})

test('a click on the ship’s bell means the bell, not the foot of its post', () => {
  const bell = creaturesOf('galleon').find((c) => c.kind === 'bell')!
  const out = new Float32Array(bell.joints * 3)
  const { foot } = bell.life.joints(out)
  // its fourth joint is where the bell hangs
  const hangs = [0, 1, 2].map((i) => foot[i] + out[9 + i] * bell.size)
  expect(Math.hypot(...middleOf(bell, foot).map((v, i) => v - hangs[i]))).toBeLessThan(0.3)
})

test('a click on the coin in its mouth startles the mouse', () => {
  const all = creaturesOf('hoard')
  const [mouse, coin] = ['mouse', 'coin'].map((kind) => all.find((c) => c.kind === kind)!)
  for (let i = 0; i < 20000 && mouse.life.away(); i++) all.forEach((c) => c.life.tell(1 / 60))
  coin.life.touch()
  for (let i = 0; i < 30; i++) all.forEach((c) => c.life.tell(1 / 60))
  expect(mouse.life.flees()).toBe(true)
})
