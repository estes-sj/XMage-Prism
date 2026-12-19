// node --test links.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { staysInApp } from './links.ts'

const base = 'https://xmageprism.com'

test('the game site stays in the app', () => {
  assert.equal(staysInApp('https://xmageprism.com/#/demo/board', base, true), true)
})

test('other sites open in the browser', () => {
  assert.equal(staysInApp('https://estes-sj.github.io/xmage-prism/', base, true), false)
  assert.equal(staysInApp('https://xmageprism.com.evil.example/', base, true), false)
  assert.equal(staysInApp('not a url', base, true), false)
})

test('frames always stay', () => {
  assert.equal(staysInApp('https://challenges.cloudflare.com/x', base, false), true)
})
