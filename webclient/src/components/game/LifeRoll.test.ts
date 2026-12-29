import { expect, test } from 'vitest'
import { lifeText } from './LifeRoll'

test('a life total too long for the shield is shortened, never cut and never rounded up', () => {
  expect([-3, 40, 9999, 10_000, 12_999, 1_048_576, 1_999_999].map(lifeText)).toEqual(['-3', '40', '9999', '10K', '12K', '1M', '1M'])
})
