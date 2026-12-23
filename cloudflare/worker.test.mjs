// node --test cloudflare/worker.test.mjs
import assert from 'node:assert/strict'
import { test } from 'node:test'
import worker from './worker.js'

const env = { ASSETS: { fetch: async (url) => new Response(`asset ${url.pathname}`) } }
const load = (origin) => {
  globalThis.fetch = origin
  return worker.fetch(new Request('https://example.com/join/1'), env)
}

test('a server that answers is passed through, its own errors too', async () => {
  for (const status of [200, 404, 500]) {
    const res = await load(async () => new Response('server', { status }))
    assert.equal(res.status, status)
    assert.equal(await res.text(), 'server')
  }
})

test('a server that is down gives the down page', async () => {
  const dead = [502, 504, 521, 522, 530].map((status) => async () => new Response('', { status }))
  for (const origin of [...dead, async () => { throw new Error('timeout') }]) {
    const res = await load(origin)
    assert.equal(res.status, 503)
    assert.equal(res.headers.get('cache-control'), 'no-store')
    assert.equal(await res.text(), 'asset /down/')
  }
})
