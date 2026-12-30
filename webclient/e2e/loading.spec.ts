import { type Page, type WebSocketRoute } from '@playwright/test'
import { expect, test } from './test'
import { concede, login, newDuel, uniqueName } from './helpers'

/**
 * Sits between the page and the server: requests of the held types wait until let go, and while `refuse` is on a new
 * connection is closed at once, as when the server cannot be reached.
 */
async function gate(page: Page) {
  const held = new Set<string>()
  const waiting: { server: WebSocketRoute; message: string | Buffer }[] = []
  const sockets: { page: WebSocketRoute; server: WebSocketRoute }[] = []
  const g = {
    refuse: false,
    sockets,
    hold: (...types: string[]) => types.forEach((t) => held.add(t)),
    release(...types: string[]) {
      types.forEach((t) => held.delete(t))
      for (const w of waiting.splice(0)) {
        if (held.has(JSON.parse(String(w.message)).type)) waiting.push(w)
        else w.server.send(w.message)
      }
    },
    /** drops the message instead of sending it later */
    drop: () => void waiting.splice(0),
    async cut() {
      const last = sockets.at(-1)!
      await last.server.close()
      await last.page.close()
    },
  }
  await page.routeWebSocket(/\/ws$/, (ws) => {
    if (g.refuse) return void ws.close()
    const server = ws.connectToServer()
    sockets.push({ page: ws, server })
    ws.onMessage((message) => {
      if (held.has(JSON.parse(String(message)).type)) waiting.push({ server, message })
      else server.send(message)
    })
  })
  return g
}

test('signing in names its steps, and the lobby lists shimmer until their first answer', async ({ page }) => {
  const g = await gate(page)
  g.hold('lobby', 'roomUsers', 'finishedMatches')
  const me = uniqueName('load')
  await page.goto('/')
  await page.getByPlaceholder('Pick any name').fill(me)
  await page.getByRole('button', { name: 'Enter the lobby' }).click()

  // the tables are on their way: the veil says which step it is on, the earlier ones ticked off
  const veil = page.getByTestId('loading')
  await expect(veil).toContainText('Signing in')
  const steps = veil.locator('.loading-steps li')
  await expect(steps).toHaveText(['Connecting to the server', `Signing in as ${me}`, 'Getting tables and players'])
  await expect(steps.nth(2)).toHaveClass(/now/)
  await expect(steps.nth(0)).toHaveClass(/done/)
  await expect(steps.nth(1)).toHaveClass(/done/)
  // the lobby under it (the veil fades in late) shimmers, it never says there are no tables before the first answer
  await expect(page.locator('table.tables tr.skel-row').first()).toBeAttached()
  await expect(page.getByTestId('tables-none')).toHaveCount(0)

  g.release('lobby')
  await expect(veil).toHaveCount(0, { timeout: 15_000 })
  await expect(page.getByText(`Signed in as ${me}`)).toBeAttached()

  // players and finished matches still on their way: grey rows, no count, not an empty list
  const players = page.getByTestId('room-users')
  const finished = page.getByTestId('finished-matches')
  await expect(players.locator('tr.skel-row')).toHaveCount(3)
  await expect(finished.locator('.replay-row.skel')).toHaveCount(3)
  await expect(players.locator('h2')).toHaveText('Players online')

  g.release('roomUsers', 'finishedMatches')
  await expect(players.locator('tr.skel-row')).toHaveCount(0, { timeout: 15_000 })
  await expect(finished.locator('.replay-row.skel')).toHaveCount(0)
  // the count comes with the list, and this player is in it
  await expect(players.locator('h2')).toHaveText(/Players online \(\d+\)/)
  // the list is polled every 10 s and the server's own copy lags a little
  await expect(players).toContainText(me, { timeout: 15_000 })
})

test('a request the server never answers gives up with a message, and the button works again', async ({ page }) => {
  test.setTimeout(120_000)
  const g = await gate(page)
  const me = uniqueName('slow')
  await login(page, me)
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  await page.getByLabel('Play against the computer').uncheck()
  await page.getByTestId('create-table').click()
  const card = page.getByTestId('waiting-card')
  await expect(card).toContainText(me, { timeout: 15_000 })

  // the server never hears the removal
  g.hold('removeTable')
  const remove = card.getByRole('button', { name: 'Remove the table' })
  await remove.click()
  await page.getByTestId('confirm-yes').click()
  await expect(remove).toBeDisabled()
  const started = Date.now()
  await expect(page.locator('.toast')).toContainText('The server did not answer in 20 s', { timeout: 30_000 })
  expect(Date.now() - started).toBeGreaterThan(15_000)
  await expect(remove).toBeEnabled()
  await expect(card).toBeVisible()

  // the message never went: try again with the server listening
  g.drop()
  g.release('removeTable')
  await remove.click()
  await page.getByTestId('confirm-yes').click()
  await expect(card).toHaveCount(0, { timeout: 15_000 })
})

test('a lost connection counts its tries with Try now, and says so when it gives up', async ({ page }) => {
  test.setTimeout(150_000)
  const g = await gate(page)
  await login(page, uniqueName('gone'))

  // the server goes away for good
  g.refuse = true
  await g.cut()
  const banner = page.getByTestId('reconnect-banner')
  await expect(banner).toBeVisible({ timeout: 10_000 })
  await expect(banner).toHaveAttribute('role', 'status')
  await expect(banner).toContainText('Connection lost, reconnecting')
  await expect(banner).toContainText(/[Aa]ttempt \d of 8/)
  // the lobby is veiled so no click is lost
  await expect(page.locator('.offline-lock')).toBeVisible()

  // Try now skips each wait; every try moves the count on, until the last
  const seen = new Set<number>()
  const tryNow = banner.getByRole('button', { name: 'Try now' })
  await expect(async () => {
    const text = (await banner.textContent().catch(() => '')) ?? ''
    const n = text.match(/ttempt (\d) of 8/)?.[1]
    if (n) seen.add(+n)
    if (await tryNow.isVisible().catch(() => false)) await tryNow.click({ timeout: 1000 }).catch(() => undefined)
    await expect(banner).toHaveCount(0, { timeout: 500 })
  }).toPass({ timeout: 120_000, intervals: [200] })
  expect(seen.size).toBeGreaterThan(3)
  expect(Math.max(...seen)).toBe(8)

  // giving up stays on screen until read
  const toast = page.locator('.toast', { hasText: 'Could not reconnect to the server' })
  await expect(toast).toBeVisible()
  await page.waitForTimeout(9000)
  await expect(toast).toBeVisible()
  await toast.getByRole('button', { name: 'Close' }).click()
  await expect(toast).toHaveCount(0)
})

test('Enter the lobby pressed before the human check is ready waits for it and signs in with that one press', async ({ page }) => {
  // Cloudflare's always-pass test key: a server without the secret does not check the token
  await page.route('**/config.json', async (route) => {
    const res = await route.fetch()
    await new Promise((ok) => setTimeout(ok, 2000))
    await route.fulfill({ response: res, json: { ...(await res.json()), turnstileSiteKey: '1x00000000000000000000AA' } })
  })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const name = uniqueName('early')
  await page.getByPlaceholder('Pick any name').fill(name)
  await page.getByRole('button', { name: 'Enter the lobby' }).click()
  await expect(page.getByRole('button', { name: /Checking…/ })).toBeVisible()
  await expect(page.getByText(`Signed in as ${name}`)).toBeAttached({ timeout: 30_000 })
})

test('a tip stays long enough to read, no key reaches the hidden table, and a button goes on at once', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { animations: false } })))
  await login(page, uniqueName('tip'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  const start = async () => {
    await newDuel(page)
    await page.getByTestId('create-table').click()
    await expect(page.getByTestId('load-tip')).toBeVisible({ timeout: 60_000 })
  }
  await start()
  const shown = Date.now()
  const first = await page.getByTestId('load-tip').textContent()
  expect(first).not.toMatch(/[{}]/)
  await expect(page.locator('.seat.mine')).toBeVisible({ timeout: 60_000 })
  // the poll that saw the tip may have been a moment late
  expect(Date.now() - shown).toBeGreaterThan(4000)
  await expect(page.getByTestId('load-tip')).toHaveCount(0)

  await concede(page, true)
  await page.getByTestId('back-to-lobby').click()
  await start()
  expect(await page.getByTestId('load-tip').textContent()).not.toBe(first)
  const go = page.getByTestId('load-go')
  await go.blur()
  await page.keyboard.press('?')
  await go.click()
  await expect(page.locator('.seat.mine')).toBeVisible({ timeout: 2000 })
  await expect(page.getByTestId('shortcuts')).toHaveCount(0)
})

for (const size of [{ width: 1360, height: 860 }, { width: 674, height: 512 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
  test(`the deck's art waits above the words of the tip, not over them, at ${size.width} by ${size.height}`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { animations: true } })))
    await login(page, uniqueName('lift'))
    await page.getByRole('button', { name: /Load: Mono red/ }).click()
    await newDuel(page)
    await expect(page.locator('.ps-deck .ps-art')).toBeAttached({ timeout: 30_000 })
    await page.setViewportSize(size)
    await page.getByTestId('create-table').click()
    await expect(page.getByTestId('load-tip')).toBeVisible({ timeout: 60_000 })
    const art = page.locator('.deck-lift')
    const gap = async () => (await page.locator('.loading-label').boundingBox())!.y - (await art.boundingBox().then((b) => b!.y + b!.height))
    await expect.poll(gap, { timeout: 3000 }).toBeGreaterThanOrEqual(0)
    await expect(page.locator('.deal-shuffle')).toBeHidden()
    // and it still flies on once the table opens
    await page.getByTestId('load-go').click()
    await expect(art).toHaveCount(0, { timeout: 15_000 })
  })
}

test('leaving while the table loads takes the spinning portrait away too', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { animations: true } })))
  await login(page, uniqueName('off'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  await expect(page.locator('.ps-deck .ps-art')).toBeAttached({ timeout: 30_000 })
  await page.getByTestId('create-table').click()
  const art = page.locator('.deck-lift')
  await expect(art).toBeVisible({ timeout: 30_000 })
  await page.getByTestId('leave-loading').click({ timeout: 60_000 })
  await expect(page.getByTestId('confirm-yes')).toBeVisible()
  await expect(art).toBeHidden()
  await page.getByTestId('confirm-yes').click()
  await expect(page.getByTestId('new-game')).toBeVisible()
  await expect(page.locator('.deck-lift, .deck-veil')).toHaveCount(0, { timeout: 2500 })
})
