import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { login, newDuel, uniqueName } from './helpers'

// Table options that change what a game looks like: the time limit clock and a rated table.

async function duel(page: Page, options: (page: Page) => Promise<void>) {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('opt'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  await page.getByTestId('table-options').locator('summary').click()
  await options(page)
  await page.getByRole('button', { name: 'Create table' }).click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
}

const timeLimit = (page: Page) => page.getByTestId('table-options').locator('label', { hasText: 'Time limit' }).locator('select').selectOption('MIN___5')

const clocks = (page: Page) => page.locator('.player-panel .pp-timer')

test('time limit: both players get a clock, and it runs for the one who holds priority', async ({ page }) => {
  await duel(page, timeLimit)
  await expect(clocks(page)).toHaveCount(2)
  // hours, minutes, seconds: five minutes is 00:05:00 and falls from there
  for (const text of await clocks(page).allTextContents()) expect(text.trim()).toMatch(/^00:0[0-5]:\d{2}$/)
  // my prompt is open, so the clock of my panel runs and the computer's does not
  await expect(page.locator('.seat.mine .pp-timer.running')).toHaveCount(1, { timeout: 60_000 })
  await expect(page.locator('.seat.theirs .pp-timer.running')).toHaveCount(0)
  // it counts down while I think, not only when the next game update comes
  const before = await page.locator('.seat.mine .pp-timer.running').textContent()
  await expect(page.locator('.seat.mine .pp-timer.running')).not.toHaveText(before ?? '', { timeout: 3_000 })
})

test('time limit: a player who lets the clock run out loses the game', async ({ page }) => {
  test.setTimeout(480_000)
  await duel(page, timeLimit)
  // answering nothing: the five minutes run down on my side only
  await expect(page.getByTestId('game-over')).toBeVisible({ timeout: 420_000 })
  await expect(page.getByTestId('game-over')).toContainText(/lost|time/i)
})

test('a rated table against the computer starts and ends like any other', async ({ page }) => {
  await duel(page, async (p) => {
    await p.getByTestId('table-options').getByLabel('Rated').check()
  })
  await page.getByTestId('concede').click()
  await expect(page.getByTestId('game-over')).toContainText('You lost', { timeout: 30_000 })
})

test('computer skill: the chosen level goes to the server and the game plays', async ({ page }) => {
  const sent: string[] = []
  page.on('websocket', (ws) => ws.on('framesent', (f) => typeof f.payload === 'string' && f.payload.includes('createTable') && sent.push(f.payload)))
  await duel(page, (p) => p.getByTestId('seats').getByLabel('Computer skill').selectOption('5'))
  expect(sent.join()).toContain('"skill":5')
  await page.getByTestId('concede').click()
  await expect(page.getByTestId('game-over')).toContainText('You lost', { timeout: 30_000 })
})
