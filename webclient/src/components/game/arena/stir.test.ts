import { expect, test } from 'vitest'
import { stirNow, stirred, washed } from './stir'

test('a big effect flares the fires for a moment, and a small one after it does not cut it short', () => {
  stirred('wipe 5 fire', 1000)
  const top = stirNow(1200).flare
  expect(top).toBeGreaterThan(0.7)
  stirred('death burn', 1210)
  expect(stirNow(1220).flare).toBeGreaterThan(0.7)
  expect(stirNow(5000).flare).toBe(0)
})

test('a spell strikes an arc, other beats do not', () => {
  stirred('shuffle', 9000)
  expect(stirNow(9010).zap).toBe(0)
  stirred('cast fire', 9100)
  expect(stirNow(9110).zap).toBeGreaterThan(0.9)
  expect(stirNow(9600).zap).toBe(0)
})

test('a commander colors the room and lets go of it again', () => {
  washed([1, 0.2, 0], 20000, 4000)
  expect(stirNow(22000).wash).toEqual([1, 0.2, 0])
  expect(stirNow(24001).wash).toEqual([0, 0, 0])
  expect(stirNow(19990).wash).toEqual([0, 0, 0])
})

test('a great hit wakes what sleeps, a small one does not, and deaths together count once', () => {
  stirred('hit medium', 40000)
  expect(stirNow(41000).omen[0]).toBe(0)
  stirred('slam 3', 50000)
  expect(stirNow(52000).omen[0]).toBe(1)
  expect(stirNow(57000).omen[0]).toBe(0)
  stirred('death burn', 60000)
  stirred('death burn', 60200)
  expect(stirNow(62000).omen.slice(1)).toEqual([2, stirNow(59000).omen[2]])
  stirred('death burn', 70000)
  expect(stirNow(70000).omen[2]).toBe(stirNow(62000).omen[2])
})

test('a spell lights the crystals of its colors only', () => {
  stirred('cast UR', 80000)
  const [w, u, , r] = stirNow(80400).spell
  expect(w).toBe(0)
  expect(u).toBeGreaterThan(0.8)
  expect(r).toBe(u)
  expect(stirNow(83000).spell).toEqual([0, 0, 0, 0, 0])
})

test('life gained warms the room for a moment, but not over the color of a commander', () => {
  stirred('life up', 90000)
  expect(stirNow(91000).wash[0]).toBeGreaterThan(0.3)
  expect(stirNow(92000).wash).toEqual([0, 0, 0])
  washed([0, 0, 1], 95000, 4000)
  stirred('life up', 96000)
  expect(stirNow(97000).wash).toEqual([0, 0, 1])
})
