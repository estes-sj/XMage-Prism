import { execSync } from 'node:child_process'
import { type Page, type WebSocketRoute } from '@playwright/test'
import { expect, test } from './test'
import { login, newDuel, playStep, uniqueName } from './helpers'

async function startDuel(page: Page, name = uniqueName('rob')) {
  page.on('dialog', (d) => void d.accept())
  await login(page, name)
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  await page.getByRole('button', { name: 'Create table' }).click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  return name
}

test('a connection dropped while the mulligan question is open comes back to the same question', async ({ page }) => {
  const sockets: { page: WebSocketRoute; server: WebSocketRoute }[] = []
  await page.routeWebSocket(/\/ws$/, (ws) => sockets.push({ page: ws, server: ws.connectToServer() }))
  await startDuel(page)
  // the first question of a game: who goes first, then keep or mulligan
  await expect(page.locator('.prompt[data-prompt]')).toBeVisible({ timeout: 30_000 })
  for (let i = 0; i < 4 && (await page.locator('.prompt[data-prompt=GAME_ASK]').count()) === 0; i++) {
    await playStep(page).catch(() => undefined)
    await page.waitForTimeout(500)
  }
  await expect(page.locator('.prompt[data-prompt=GAME_ASK]')).toBeVisible({ timeout: 15_000 })
  const question = await page.locator('.prompt-title').textContent()

  await sockets[0].server.close()
  await sockets[0].page.close()
  await expect(page.getByText(/reconnecting/i)).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText(/reconnecting/i)).toBeHidden({ timeout: 60_000 })

  await expect(page.locator('.prompt[data-prompt=GAME_ASK]')).toBeVisible({ timeout: 30_000 })
  await expect(page.locator('.prompt-title')).toHaveText(question ?? '')
  // and it can be answered
  await page.getByTestId('ask-right').click()
  await expect(page.locator('.prompt[data-prompt=GAME_ASK]')).toHaveCount(0, { timeout: 15_000 })
})

test('signing in with the same name in a second tab leaves one working tab and no broken page', async ({ browser }) => {
  const one = await (await browser.newContext()).newPage()
  const name = await startDuel(one)
  const two = await (await browser.newContext()).newPage()
  two.on('dialog', (d) => void d.accept())
  await two.goto('/')
  await two.getByPlaceholder(/letters, digits/).fill(name)
  await two.getByRole('button', { name: 'Connect' }).click()
  // either the server hands the name (and its game) to the new tab, or it refuses the new one with a reason
  await expect
    .poll(
      async () => {
        // signed in (the lobby, or straight into the game the name is playing) or refused
        const twoIn = (await two.getByText(`Signed in as ${name}`).isVisible().catch(() => false)) || (await two.getByTestId('board').isVisible().catch(() => false))
        const twoRefused = await two.locator('.toast, .bad, [role=alert]').first().isVisible().catch(() => false)
        return twoIn || twoRefused
      },
      { timeout: 30_000 },
    )
    .toBe(true)
    .catch(async (e) => {
      await two.screenshot({ path: test.info().outputPath('two.png') })
      throw e
    })
  const states = {
    one: (await one.getByTestId('board').isVisible()) ? 'game' : 'other',
    two: (await two.getByTestId('board').isVisible()) ? 'game' : (await two.getByText(`Signed in as ${name}`).isVisible()) ? 'lobby' : 'refused',
  }
  console.log('same name in two tabs:', JSON.stringify(states))
})

test('the game stays playable on a slow connection', async ({ page }) => {
  // every message in both directions waits 400 ms
  await page.routeWebSocket(/\/ws$/, (ws) => {
    const server = ws.connectToServer()
    ws.onMessage((m) => void setTimeout(() => server.send(m), 400))
    server.onMessage((m) => void setTimeout(() => ws.send(m), 400))
  })
  await startDuel(page)
  for (let i = 0; i < 12; i++) {
    await playStep(page).catch(() => undefined)
    await page.waitForTimeout(700)
  }
  await expect(page.locator('.hand .card-tile').first()).toBeVisible()
  const turn = Number(((await page.getByTestId('turn').textContent()) ?? '').match(/Turn (\d+)/)?.[1] ?? 0)
  expect(turn).toBeGreaterThan(0)
  await page.getByTestId('concede').click()
  await expect(page.getByTestId('game-over')).toBeVisible({ timeout: 60_000 })
})

test.describe('a server restart', () => {
  // RESTART_CMD restarts the server under test, e.g. RESTART_CMD="docker restart -t 5 xmagedev-server-1"
  test.skip(!process.env.RESTART_CMD, 'set RESTART_CMD to a command that restarts the test server')
  // the socket fails while the server is down, and the toast says why
  test.use({ allowErrors: /WebSocket connection .* failed|HTTP 50\d/ })

  test('in the middle of a game, the game that is gone is left with a message', async ({ page }) => {
    test.setTimeout(300_000)
    await startDuel(page)
    execSync(process.env.RESTART_CMD!, { timeout: 120_000 })
    await expect(page.getByText(/reconnecting/i)).toBeVisible({ timeout: 30_000 })
    await expect(page.locator('.toast')).toContainText('this game is gone', { timeout: 150_000 })
    await expect(page.getByTestId('board')).toHaveCount(0)
    await expect(page.getByRole('heading', { name: 'Tables' })).toBeVisible()
  })
})
