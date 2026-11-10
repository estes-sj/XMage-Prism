import { expect, test, type WebSocketRoute } from '@playwright/test'
import { login, playStep, uniqueName } from './helpers'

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
  await page.getByRole('button', { name: 'Create table' }).click()
  await page.getByRole('button', { name: 'Start' }).click({ timeout: 30_000 })
  await expect(page.locator('.board')).toBeVisible({ timeout: 30_000 })
  await expect(page.locator('.prompt[data-prompt]')).toBeVisible({ timeout: 30_000 })

  // get past the opening prompts so the game is clearly in progress
  for (let i = 0; i < 6; i++) {
    await playStep(page).catch(() => undefined)
    await page.waitForTimeout(300)
  }
  const handBefore = await page.locator('.hand .card').count()
  expect(handBefore).toBeGreaterThan(0)

  // the network drops
  const first = sockets[0]
  await first.server.close()
  await first.page.close()

  await expect(page.getByText(/reconnecting/i)).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText(/reconnecting/i)).toBeHidden({ timeout: 60_000 })

  // the engine put this player back into the game and asked its pending question again
  expect(sockets.length).toBeGreaterThan(1)
  await expect(page.locator('.board')).toBeVisible()
  await expect(page.locator('.hand .card').first()).toBeVisible({ timeout: 20_000 })
  await expect(page.locator('.prompt[data-prompt]')).toBeVisible({ timeout: 30_000 })

  await page.getByRole('button', { name: 'Concede' }).click()
  await expect(page.locator('.overlay')).toContainText('You lost', { timeout: 30_000 })
})
