import { expect, it } from 'vitest'
import { toneOf } from './glow'

it('gives a beat the light that fits its name, and magic to one it does not know', () => {
  expect(['cast R', 'cast U', 'hit big', 'arrives goblin', 'death blade', 'proliferate', 'something new'].map(toneOf)).toEqual(['fire', 'ice', 'metal', 'fire', 'dark', 'wild', 'magic'])
})
