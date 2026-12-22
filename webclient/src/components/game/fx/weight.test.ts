import { expect, test } from 'vitest'
import { counterWords, force } from './weight'

test('counters read as a player says them', () => {
  expect(counterWords('P1P1', 2)).toBe('+2/+2')
  expect(counterWords('P1P1', -1)).toBe('−1/−1')
  expect(counterWords('M1M1', 3)).toBe('−3/−3')
  expect(counterWords('P1P0', 2)).toBe('+2/+0')
  expect(counterWords('+1/+1', 1)).toBe('+1/+1')
  expect(counterWords('Loyalty', -3)).toBe('−3')
  expect(counterWords('CHARGE', 1)).toBe('+1 charge')
})

test('a hit is as hard as the power behind it, up to a limit', () => {
  expect(force('0')).toBe(0)
  expect(force('2')).toBeLessThan(force('6'))
  expect(force('20')).toBe(1)
  expect(force(null)).toBe(0)
})
