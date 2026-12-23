import { expect, test } from './test'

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
  return { ws, next, inbox }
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

test.describe('deck API', () => {
  /** A connected socket with a call helper that waits for the reply to its own id. */
  async function connected(baseURL: string | undefined) {
    const { ws, next, inbox } = open(wsUrl(baseURL))
    await next('hello')
    let n = 0
    const call = async (type: string, payload: Record<string, unknown>) => {
      const id = `d${++n}`
      ws.send(JSON.stringify({ id, type, payload }))
      for (let i = 0; i < 400; i++) {
        const at = inbox.findIndex((m) => m.id === id)
        if (at >= 0) return inbox.splice(at, 1)[0]
        await new Promise((r) => setTimeout(r, 50))
      }
      throw new Error(`no reply to ${type}`)
    }
    const name = 'deck' + (Date.now() % 100000)
    const hello = await call('connect', { username: name, protocol: 1 })
    expect(hello.payload.connected).toBe(true)
    return { ws, call }
  }

  test('the server\'s messages arrive', async ({ baseURL }) => {
    const { ws, call } = await connected(baseURL)
    // the last one is always the server's own line about itself
    expect(((await call('serverMessages', {})).payload.messages as string[]).at(-1)).toContain('Server uptime')
    ws.close()
  })

  test('a generated deck has the asked size, only the asked colours and no more than four copies', async ({ baseURL }) => {
    const { ws, call } = await connected(baseURL)
    const reply = await call('deckGenerate', { options: { colors: 'RG', format: 'modern', size: 60, singleton: false, artifacts: false, nonBasicLands: true, colorless: false, commander: false, customDistribution: false, creaturePercent: 38, nonCreaturePercent: 21, landPercent: 41, curve: 'default' } })
    const deck = reply.payload.deck as { main: { name: string; count: number; card: { colors: string; types: string[] } }[]; sideboard: unknown[] }
    expect(deck.main.reduce((n, e) => n + e.count, 0)).toBe(60)
    for (const e of deck.main) {
      expect(e.card.colors.replace(/[RG]/g, ''), e.name).toBe('')
      if (!e.card.types.includes('Land')) expect(e.count, e.name).toBeLessThanOrEqual(4)
    }
    ws.close()
  })

  test('a commander deck is a hundred cards, singleton, with the commander on the side', async ({ baseURL }) => {
    const { ws, call } = await connected(baseURL)
    const reply = await call('deckGenerate', { options: { colors: 'B', format: 'all', size: 100, singleton: true, artifacts: false, nonBasicLands: false, colorless: false, commander: true, customDistribution: false, creaturePercent: 38, nonCreaturePercent: 21, landPercent: 41, curve: 'default' } })
    const deck = reply.payload.deck as { main: { name: string; count: number; card: { types: string[] } }[]; sideboard: { count: number }[] }
    expect(deck.sideboard).toHaveLength(1)
    expect(deck.main.reduce((n, e) => n + e.count, 0)).toBe(99)
    for (const e of deck.main) if (!e.card.types.includes('Land')) expect(e.count, e.name).toBe(1)
    ws.close()
  })

  test('formats are recognised, exported and read back', async ({ baseURL }) => {
    const { ws, call } = await connected(baseURL)
    const text = '4 Lightning Bolt\n20 Mountain\n\n2 Smash to Smithereens'
    const preview = (await call('deckPreview', { text, deckType: 'Constructed - Freeform' })).payload.deck as { main: { name: string; count: number; card: { manaCost: string } | null }[]; sideboard: { name: string }[] }
    expect(preview.main.map((e) => e.name)).toEqual(['Lightning Bolt', 'Mountain'])
    expect(preview.main[0].card?.manaCost).toBe('{R}')
    expect(preview.sideboard.map((e) => e.name)).toEqual(['Smash to Smithereens'])
    for (const format of ['xmage', 'mtgo', 'arena']) {
      const out = (await call('deckExport', { main: preview.main, sideboard: preview.sideboard, format })).payload.text as string
      expect(out, format).toContain('Lightning Bolt')
      const back = (await call('deckPreview', { text: out, deckType: '' })).payload.deck as { main: { name: string; count: number }[] }
      expect(back.main.find((e) => e.name === 'Mountain')?.count, format).toBe(20)
    }
    ws.close()
  })

  test('lists from Arena, Moxfield, Archidekt, MTGO and XMage files read with their sideboard, and unknown names are named', async ({ baseURL }) => {
    const { ws, call } = await connected(baseURL)
    const read = async (text: string) => (await call('deckPreview', { text, deckType: '' })).payload.deck as { main: { name: string; count: number }[]; sideboard: { name: string; count: number }[]; errors: string[] }
    const total = (list: { count: number }[]) => list.reduce((n, e) => n + e.count, 0)
    const cases: Record<string, string> = {
      arena: 'Deck\n4 Lightning Bolt (M11) 149\n20 Mountain\n\nSideboard\n2 Shock\n',
      'arena with companion and commander': 'Deck\n4 Lightning Bolt\n20 Mountain\n\nCommander\n1 Shock\n\nCompanion\n1 Kinnan, Bonder Prodigy\n',
      moxfield: '4 Lightning Bolt (M11) 149 *F*\n20 Mountain (M21) 271\n\nSideboard\n2 Shock (M21) 159\n',
      archidekt: '4x Lightning Bolt (m11) 149 [Burn]\n20x Mountain (m21) 271 [Land] ^Have,#37d67a^\n\nSideboard\n2x Shock\n',
      mtgo: '4 Lightning Bolt\n20 Mountain\nSB: 2 Shock\n',
      xmage: '4 [M11:149] Lightning Bolt\n20 [M21:271] Mountain\nSB: 2 [M21:159] Shock\n',
      'mtgo dek': '<?xml version="1.0" encoding="utf-8"?>\n<Deck>\n<Cards CatID="1" Quantity="4" Sideboard="false" Name="Lightning Bolt" />\n<Cards CatID="2" Quantity="20" Sideboard="false" Name="Mountain" />\n<Cards CatID="3" Quantity="2" Sideboard="true" Name="Shock" />\n</Deck>\n',
    }
    for (const [format, text] of Object.entries(cases)) {
      const deck = await read(text)
      expect(deck.main.find((e) => e.name === 'Lightning Bolt')?.count, `${format}: bolts`).toBe(4)
      expect(total(deck.main), `${format}: deck size`).toBeGreaterThanOrEqual(24)
      expect(deck.sideboard.length, `${format}: a sideboard`).toBeGreaterThan(0)
      expect(deck.errors.filter((e) => !/outdated card number|replaced to/.test(e)), `${format}: errors`).toEqual([])
    }
    const unknown = await read('4 Lightning Bolt\n3 Not A Real Card\n')
    expect(unknown.errors.join(' ')).toContain("'Not A Real Card'")
    ws.close()
  })

  test('a DOCTYPE is refused and an unknown format name is ignored', async ({ baseURL }) => {
    const { ws, call } = await connected(baseURL)
    const bad = await call('deckPreview', { text: '<!DOCTYPE x [<!ENTITY e SYSTEM "file:///etc/passwd">]><deck/>', format: 'cod' })
    expect(bad.type).toBe('error')
    const odd = await call('deckPreview', { text: '4 Lightning Bolt', format: '../../etc/x' })
    expect((odd.payload.deck as { main: unknown[] }).main).toHaveLength(1)
    ws.close()
  })

  test('card search filters by text, colour and type, and lists the sets', async ({ baseURL }) => {
    const { ws, call } = await connected(baseURL)
    const q = { text: 'lightning', inNames: true, inTypes: false, inRules: false, colors: 'R', types: ['INSTANT'], rarities: [], sets: [], unique: true, offset: 0, limit: 50 }
    const result = (await call('cardSearch', { query: q })).payload.result as { cards: { name: string; colors: string; types: string[] }[] }
    expect(result.cards.map((c) => c.name)).toContain('Lightning Bolt')
    for (const c of result.cards) {
      expect(c.colors).toContain('R')
      expect(c.types).toContain('Instant')
    }
    const sets = (await call('cardSets', {})).payload.sets as { code: string }[]
    expect(sets.length).toBeGreaterThan(100)
    ws.close()
  })
})
