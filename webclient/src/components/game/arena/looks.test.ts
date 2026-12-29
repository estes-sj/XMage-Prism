import { expect, test } from 'vitest'
import { KINDS, markShader } from './looks'

test('a room loads only the looks of its own marks, each under its own number', () => {
  const text = markShader([{ kind: 'flame' }, { kind: 'hand' }, { kind: 'sway' }])
  const numbers = [...text.matchAll(/if \(k == (\d+)\) \{/g)].map((m) => KINDS[+m[1]])
  // a flame in a bowl is a fire; what sways is no mark of its own
  expect(numbers).toEqual(['flame', 'fire', 'hand'])
  expect(text).toContain('vec4 hand(')
  expect(markShader([{ kind: 'fire' }])).not.toContain('vec4 hand(')
})

test('the stag is a body in a room you can walk round, and a flat picture behind the flat board', () => {
  expect(markShader([{ kind: 'stag' }], true)).toContain('stagBody(')
  expect(markShader([{ kind: 'stag' }])).not.toContain('stagBody(')
})
