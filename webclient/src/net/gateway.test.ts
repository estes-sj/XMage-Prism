import { afterEach, expect, test, vi } from 'vitest'
import { GatewayClient } from './gateway'

class FakeSocket {
  static OPEN = 1
  static last: FakeSocket
  readyState = 1
  sent: string[] = []
  onopen?: () => void
  onmessage?: (e: { data: string }) => void
  onclose?: () => void
  onerror?: () => void
  constructor() {
    FakeSocket.last = this
    setTimeout(() => this.onopen?.())
  }
  send(text: string) {
    this.sent.push(text)
  }
  close() {}
}

afterEach(() => vi.useRealTimers())

test('a request with no answer gives up after its timeout, and a late answer is ignored', async () => {
  vi.stubGlobal('WebSocket', FakeSocket)
  vi.useFakeTimers()
  const client = new GatewayClient(() => {}, () => {})
  const open = client.connect('ws://x')
  await vi.runOnlyPendingTimersAsync()
  await open
  const answer = client.call('lobby', {}, 1000)
  const caught = answer.catch((e: Error) => e.message)
  await vi.advanceTimersByTimeAsync(1001)
  expect(await caught).toMatch(/did not answer in 1 s/)
  const { id } = JSON.parse(FakeSocket.last.sent[0]) as { id: string }
  expect(() => FakeSocket.last.onmessage?.({ data: JSON.stringify({ type: 'reply', id, payload: {} }) })).not.toThrow()
})

test('an answer in time clears the timer', async () => {
  vi.stubGlobal('WebSocket', FakeSocket)
  vi.useFakeTimers()
  const client = new GatewayClient(() => {}, () => {})
  const open = client.connect('ws://x')
  await vi.runOnlyPendingTimersAsync()
  await open
  const answer = client.call<{ ok: boolean }>('lobby')
  const { id } = JSON.parse(FakeSocket.last.sent[0]) as { id: string }
  FakeSocket.last.onmessage?.({ data: JSON.stringify({ type: 'reply', id, payload: { ok: true } }) })
  expect(await answer).toEqual({ ok: true })
  expect(vi.getTimerCount()).toBe(0)
})
