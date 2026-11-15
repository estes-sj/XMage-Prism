import { expect, test } from '@playwright/test'

function wsUrl(baseURL: string | undefined): string {
  return (baseURL ?? 'http://localhost:8080').replace(/^http/, 'ws') + '/ws'
}

interface Message {
  type: string
  id?: string
  payload: Record<string, unknown>
}

/** Opens a socket and returns a function that waits for the next message matching `type`. */
function open(url: string) {
  const ws = new WebSocket(url)
  const inbox: Message[] = []
  ws.onmessage = (e) => inbox.push(JSON.parse(e.data as string) as Message)
  const next = async (type: string): Promise<Message> => {
    for (let i = 0; i < 100; i++) {
      const at = inbox.findIndex((m) => m.type === type)
      if (at >= 0) return inbox.splice(at, 1)[0]
      await new Promise((r) => setTimeout(r, 50))
    }
    throw new Error(`no ${type} message`)
  }
  return { ws, next }
}

test('the server announces its protocol version', async ({ baseURL }) => {
  const { ws, next } = open(wsUrl(baseURL))
  const hello = await next('hello')
  expect(hello.payload.protocolVersion).toBe(1)
  ws.close()
})

test('a client that speaks another protocol version is refused', async ({ baseURL }) => {
  const { ws, next } = open(wsUrl(baseURL))
  await next('hello')
  ws.send(JSON.stringify({ id: 'p1', type: 'connect', payload: { username: 'proto' + Date.now() % 100000, protocol: 99 } }))
  const error = await next('error')
  expect(error.id).toBe('p1')
  expect(String(error.payload.message)).toContain('Unsupported protocol version 99')
  ws.close()
})

test.describe('image proxy', () => {
  test('refuses addresses that are not Scryfall', async ({ request }) => {
    for (const address of ['https://example.com/a.png', 'http://api.scryfall.com/cards/x', 'file:///etc/passwd', 'https://api.scryfall.com.evil.test/x', 'https://user@api.scryfall.com/x']) {
      const response = await request.get(`/img?u=${encodeURIComponent(address)}`)
      expect(response.status(), address).toBe(400)
    }
    expect((await request.get('/img')).status()).toBe(400)
  })
})
