import { type WebSocketRoute } from '@playwright/test'
import { expect, test } from './test'
import { login, newDuel, playStep, uniqueName, concede } from './helpers'

test('a dropped connection comes back into the same game', async ({ page }) => {
  // sit between the page and the server so the test can cut the connection on both sides
  const sockets: { page: WebSocketRoute; server: WebSocketRoute }[] = []
  await page.routeWebSocket(/\/ws$/, (ws) => {
    const server = ws.connectToServer()
    sockets.push({ page: ws, server })
  })

  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('recon'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByTestId('prompt')).toBeVisible({ timeout: 30_000 })

  // get past the opening prompts so the game is clearly in progress
  for (let i = 0; i < 6; i++) {
    await playStep(page).catch(() => undefined)
    await page.waitForTimeout(300)
  }
  const handBefore = await page.locator('.hand .card-tile').count()
  expect(handBefore).toBeGreaterThan(0)

  // the network drops
  const first = sockets[0]
  await first.server.close()
  await first.page.close()

  await expect(page.getByText(/reconnecting/i)).toBeVisible({ timeout: 10_000 })
  // while it is down the board is veiled so no click is lost, and the question stays on screen
  await expect(page.locator('.offline-lock')).toBeVisible()
  await expect(page.getByTestId('prompt').or(page.locator('.ask-panel')).filter({ visible: true }).first()).toBeVisible()
  await expect(page.getByText(/reconnecting/i)).toBeHidden({ timeout: 60_000 })
  await expect(page.locator('.offline-lock')).toHaveCount(0)

  // the engine put this player back into the game and asked its pending question again
  expect(sockets.length).toBeGreaterThan(1)
  await expect(page.getByTestId('board')).toBeVisible()
  await expect(page.locator('.hand .card-tile').first()).toBeVisible({ timeout: 20_000 })
  await expect(page.getByTestId('prompt').or(page.locator('.ask-panel')).filter({ visible: true }).first()).toBeVisible({ timeout: 30_000 })

  await concede(page)
  await expect(page.getByTestId('game-over')).toContainText('You lost', { timeout: 30_000 })
})

test('a page whose tries ran out connects again when the phone wakes up', async ({ page }) => {
  let down = false
  const sockets: { page: WebSocketRoute; server: WebSocketRoute }[] = []
  await page.routeWebSocket(/\/ws$/, (ws) => {
    if (down) return void ws.close()
    sockets.push({ page: ws, server: ws.connectToServer() })
  })
  // only the waits between the tries are shortened
  await page.addInitScript(() => {
    const later = window.setTimeout
    const waits = [1000, 2000, 4000, 8000, 15000]
    window.setTimeout = ((f: TimerHandler, ms?: number, ...a: unknown[]) => later(f, waits.includes(ms ?? 0) ? 20 : ms, ...a)) as typeof window.setTimeout
  })
  await login(page, uniqueName('wake'))
  down = true
  await sockets[0].server.close()
  await sockets[0].page.close()
  const gaveUp = page.getByText('Could not reconnect to the server')
  await expect(gaveUp).toBeVisible({ timeout: 15_000 })
  down = false
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(gaveUp).toBeHidden({ timeout: 15_000 })
  expect(sockets.length).toBe(2)
  await expect(page.locator('.lobby')).toBeVisible()
})
